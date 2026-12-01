# ShuyoNote 同步机制详解

> 桌面（Rust）与 Web 版共用同一套同步协议，均对接 self-hosted `sync-server`。
> ⚠️ **本产品不提供同步服务** ✗ —— 服务端**由你自己部署**（私有仓库 `shuyonote-sync-server` 的 `docs/deploy.md`）。
> **服务器地址由你在「同步」面板里填**（客户端**不内置默认地址**）。
> ⚠️ `https://sync.shuyo.cn`（老写法 `https://shuyo.cn/sync`）**只是内部/演示实例** ✓ ——
> **不作为对外服务**、**不承诺可用性**，别把它当产品依赖 ✗（2026-09-30 口径变更 ✓）。
> 请指向**你自己部署**的实例 —— 部署 / 配置 / 排错见 `docs/deploy.md`。
> ⚠️ 客户端**不会**替你补 `/sync` 后缀（只去掉末尾斜杠），**填什么就请求什么** ⇒ 见 `docs/deploy.md` §5。
>
> ⭐ **没绑服务器、只靠「设备直连」（同一网络里互相同步）时连不上** ⇒ 看
> [`troubleshooting-nearby-devices.md`](troubleshooting-nearby-devices.md) ✓
> （AP 隔离／跨网段／企业网禁广播／防火墙入站 —— 那三种是**同一网络内**的问题，**不是**这份文档讲的服务端问题 ✓）。
>
> ⚠️ **订正（2026-09-18）**：这里原先写「默认 `http://121.199.8.24/sync`」，两个地方都不对 ——
> ① **没有"默认"**：客户端代码里 `server_url` 是逐层传参、初始为空，由用户填写；
> ② **那个地址已失效**：`http://121.199.8.24/sync/health` 实测 **404**（该 IP 的 http 端不服务 `/sync`），
> 而 `https://shuyo.cn/sync/health` 返回 **200**。**请一律使用域名形式**（2026-09-22 起推荐 `https://sync.shuyo.cn`，
> 它有一条独立的 A 记录与证书，主域换主机/上 CDN 时不受影响）。

## 一、整体架构

```
设备A(桌面/Web)  ──push──▶  sync-server ──pull──▶  设备B(桌面/Web)
  (本地库 SQLite)                (云端"变更日志")        (本地库)
```

- **本地优先**：每台设备都有自己的本地库（桌面 rusqlite / Web sql.js）。编辑先写本地，秒开。
- **sync-server**：只作为"中继 / 合并"中心，存**账号 + 空间 + 增量变更日志（changes）**，不存最终数据库快照。

## 二、增量：本地 `changes` 表（核心）

每次写入（新建页 / 改页 / 改属性 / 打标签…）都在本地追加一条 change：

```
{ device_id, device_seq, entity, entity_id, op, payload, updated_at, seq }
```

| 字段 | 含义 |
|---|---|
| `entity` | `page` / `attr` / `prop` / `page_tag` / `attachment`（改了哪类） |
| `op` | `upsert`（写入/覆盖）或 `delete` |
| `payload` | 该实体的**完整内容**（服务端与另一设备据此还原） |
| `device_seq` / `seq` | `device_seq`=每台设备独立递增；`seq`=**服务端单调分配**（changes AUTOINCREMENT），作为 LWW 权威序 |

> **附件（文件）同步 = 行元数据（changes）+ 字节（附件接口）两部分：**
> - `attachment` 实体只带文件**元数据**（`id / page_id / name / hash / mime / size`），随 push/pull 走 `changes` 表，让文件在另一设备的「文件管理器 / 目录树」里出现。
> - 文件**字节**按内容哈希（SHA-256）走 `sync-server` 的
>   `PUT /spaces/{space_id}/attachments/{hash}`（上传）与 `GET /spaces/{space_id}/attachments/{hash}`（下载）。
>   `sync_attachments` 在每次 push+pull 后做一次"远端/本地哈希差集"：本地有而远端没有的就上传，远端有而本地没有的就下载到本地字节库。上传按内容寻址幂等（同哈希不重复写）。

## 三、推送（push：本地 → 服务器）

```
读 changes WHERE seq > last_pushed_seq，取前 500 条
→ POST {server}/push  { device_id, space_id, changes:[...] }   (Bearer Token)
→ 成功后：last_pushed_seq 推进到本次最大 seq
```

- **只推增量**（按 seq），并非全量。
- `401` = 会话失效，需重新登录。

## 四、拉取（pull：服务器 → 本地）

```
GET {server}/pull?since={last_pulled_seq}&limit=500&space_id=..&exclude_device={device_id}
→ 对每条 change 按 op 应用（upsert 覆盖 / delete 删除）
→ last_pulled_seq 推进到返回的最大 seq
```

- `exclude_device`：跳过自己推上去的那批（不重复应用自己的变更）。
- 应用后的实体写回本地库。

## 五、"实时"程度

**三条通道并存**（同一条 push/pull 语义，三种"什么时候去拉"）：

| 通道 | 何时触发 | 现状 |
|---|---|---|
| **手动** | 点同步按钮 | 立即 push + pull |
| **定时轮询** | 应用内每隔一段时间（秒～分钟级，用户可配） | 桌面与 Web 都有；**它是兜底，不会被下面那条取代** |
| **SSE 变更流**（P1.5） | 服务端 `GET {server}/spaces/{space_id}/changes-stream` 推来一帧 ⇒ 立刻拉一次 | ✅ **桌面与 Web 都有**（2026-09-23 第 48–49 轮补齐桌面侧）：Web 走 `fetch` ＋ `ReadableStream`（`src/hooks/useSyncStream.ts`）；桌面走 **Rust `reqwest` 订流 ＋ `app.emit("sync-stream-change")` ⇒ 前端 `listen` 后照旧调 `api.syncWorkspace`**（`src-tauri/src/sync_stream.rs`）——「Rust 订流、**拉取仍由前端发起**」是刻意选的形态：这样它自动经过 **C2 Wi-Fi 闸门 / 防重入 / 状态行配对**，不会绕出第三条路。判据 1–6 有本机读数，**判据 7 的"真行为"与真机双设备仍未验**，见 [设计稿](plans/2026-09-23-desktop-near-realtime-stream-design.md) §5 |

- SSE 端点是 axum `Sse` ＋ `KeepAlive`（约 15s 注释帧），服务端只发"**有变更**"这个信号，
  **不解析 payload**（仍"哑且盲"）；收到帧的客户端仍走上面那条 pull。
- 订阅按**当前工作空间**那条绑定（与 claim 共用 `crdt/claimScope.ts` 的唯一解析）——
  旧实现挑"第一个绑定过的档案"，多工作空间下会订到别的空间（2026-09-23 已修）。

> 结论：**近实时**，不是毫秒级；延迟＝"这一次拉取什么时候发生"。**两侧都由推送决定**（Web 浏览器订阅、
> 桌面由 Rust 订流后发事件），推送不可用/被代理掐掉时退回**轮询间隔**（所以轮询那条通道不许撤）。
> ⚠️ 对 **CRDT 协同**来说这条延迟更重要了：CRDT 是**最终一致**，"对端的编辑多久能看到"就等于这个延迟。

## 六、冲突合并（服务端 seq 基准 + dirty 优先本地，v1.84.3）

同时改动同一实体（如同一页面），不再用客户端时钟 `updated_at` 做 last-write-wins（时钟漂移会整页覆盖丢改动），而是用**服务端单调 `seq` 作为权威序** + **dirty 优先本地**（见 `docs/plans/2026-09-09-sync-seq-lww.md`）：

- **LWW 键 = 服务端 `changes.seq`**（服务器接收顺序，全局唯一单调）。每页记录 `sync_seq`（该页最后**接受**的远端变更 seq）。
- **本地未同步改动优先**：本地 `dirty=1`（有未 push 改动）时，远端变更**不覆盖本地**——保护用户最近的修改不被服务端稍晚 seq 覆盖。
- **无未同步改动时正常 LWW**：`dirty=0` 且远端 `seq > sync_seq` → 接受远端并更新 `sync_seq`；否则保留本地。
- **不丢不发**：`do_pull` 在某条变更**解密/应用失败时报错并停止、游标不推进**，避免静默丢变更。

> 不做字段级合并。极端并发同改：**谁先 push 且未被覆盖，保留谁**；未同步的本地改动（dirty）优先保留。个人笔记足够；团队重要同改场景后续可加字段级合并/冲突提示。

### 6.1 块级自动合并（A1，实验：**新空间默认开、老空间默认关**）

> ⚠️ 这是**实验能力**。2026-11-30 owner 拍板：**新建的空间默认开启**；**已存在的旧空间保持关**
> （行为与 2.1.16 一致，除非你手动打开）。不开时按上面第六节的页级规则走。

- **开关分两层**：
  - **设备级 = kill switch**（`shuyonote:crdt.autoMerge`）：**不设置＝开**；显式写 `0/false/off`
    ⇒ **全部空间一律不合并**（这条是出问题时的"一处全关"，行为回到 2.1.16，已合并的内容不会丢）。
  - **空间级**（`shuyonote:crdt.autoMerge.<workspace_id>`）：新建空间创建时自动写 `1`；
    旧空间没有这个键 ⇒ 不合并。
- **怎么开/关**：设置 → 空间 → 某个空间卡片右侧「⋯」→「A1 自动合并：开/关（实验）」。
  打开会同时写设备级 `1` 与该空间 `1`；关掉只删该空间的键。
- **合什么**：只对**同一条编辑历史**、且本机/远端都有 CRDT 状态的普通笔记页做块级合并；
  两条互不相关的历史仍拒绝合并（保留本机）。
- **安全闸**：本机状态投影与正文列不一致（状态陈旧）⇒ 拒绝合并、保留本机并提示；
  合并过程抛错 ⇒ 保留本机，不清远端待并项；**正文列待重建时拒绝裁决**（防止把较新内容写回旧值）。
- **不覆盖**：加密空间、附件/属性/数据库页；同一块同一位置冲突仍走人工裁决
  （界面弹「这一页有 1 处冲突」＋ 本地/远端片段，选完立即生效）。
- **回滚**：设备级写 `0`（一处全关）或空间卡片里关掉该空间；不迁数据、不删版本历史。

细节与判据见 [A1 G0 设计](plans/2026-11-22-a1-g0-design.md)、
[A1 G1 灰度预案](plans/2026-11-24-a1-g1-grayscale-plan.md) 与
[U4 缺口（两处真缺陷的修复）](plans/2026-11-28-u4-crdt-path-conflict-gap.md)。

## 七、加密与隔离

- **空间隔离**：每个空间（`space_id`）绑定自己的变更集；`/push` `/pull` 均带 `space_id`，不会串空间。
- **认证**：注册/登录返回 `Bearer Token`，请求带 `Authorization`。
- **设备**：`device_id` 区分每台设备，避免"自己推的自己再拉回"。

## 八、典型跨设备流程

1. 设备A 改页面 → 本地 `changes` 加一条 → 定时/手动 push → 服务器记下。
2. 设备B 定时 pull `since=last_pulled` → 拿到 A 的 change → `upsert` 到 B 本地 → B 看到更新。
3. 反向同理。两端最终**趋向一致**（最终一致模型）。

---

**一句话**：本地优先 + **增量 changes 日志**（push/pull by seq）+ **近实时轮询** + **LWW 冲突** + **空间隔离/token 认证**。桌面 / Web 同一协议互通，鸿蒙版将来复用同一套。

## 相关文档
- 客户端实现（桌面）：`src-tauri/src/sync.rs`
- 客户端实现（Web）：`src/lib/platform/web.ts`（同步引擎）
- 服务端：`shuyonote-sync-server`（`/auth/*` `/spaces` `/push` `/pull`）

---

# 自托管（sync-server）

多设备 / 团队同步依赖**独立的商业授权组件** `shuyonote-sync-server`（私有仓库，不随本客户端 AGPL-3.0 开源部分提供）。其**部署、配置、注册邀请码、`/health` 自检与日常排错**见该仓库的 [`docs/deploy.md`](https://gitcode.com/shuyo-cn/shuyonote-sync-server/blob/main/docs/deploy.md)（仅对授权者可见）。

## 客户端侧排错

| 现象 | 处理 |
|---|---|
| **401** | 会话失效 / 未登录 → 重新登录 |
| **403** | `device_id` 被其它用户占用 → 换设备标识，或联系服务端管理员 |
| **404** | 空间不存在或附件未上传 → 确认 `space_id`；附件先上传再下载 |
| 同步不动 | 先确认客户端为最新版本（旧版 `.part` 误上传 / `/attachment` 单数 URL 等已修 bug）；再与服务端管理员核对服务健康 |

> 客户端侧实现：桌面 `src-tauri/src/sync.rs`、Web `src/lib/platform/web.ts`。服务端接口约定见上文「同步机制」。
