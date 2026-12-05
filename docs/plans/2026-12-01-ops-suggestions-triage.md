# 运营建议（2026-12-01）产品侧核对与处置

> 状态：归档（2026-12-05 自动归档：没有任何文档引用本文；若仍在做，把这一行改回即可）

上位：运营原文在 `C:\Users\cnzen\shuyo运营\运营-个人版功能优化建议-2026-12-01.md`（⛔ 不入库，只在这里引用结论）｜
[2.1.17 运营发布清单](2026-12-01-2.1.17-ops-publish.md) ｜ [个人版进展复核](2026-12-01-personal-edition-status-review.md)

## 1. 运营点名的三条 MCP「粗糙边」——逐条实测（真机 MCP，不是读代码猜）

```text
① `pages_create` 不回 pageId
   事实：响应里只有 `draftId`（新建类写**落库之后**才有 pageId，同步响应给不出）。
        但 `drafts_status(draftId)` **确实回 `resultId`** —— 实测拿到 `0bed567a-…`（就是新页面 id）。
   处置：✅ 已修 —— 写面响应统一加 `drafts_status_hint`：
        「落库后用 drafts_status(draftId) 取 state 与 resultId —— resultId 就是新页面/文件夹的 id」
        （不是"补一个 pageId 字段"：异步落库之前那个 id 还不存在，给假值比不给更糟）

② 整空间导出撞 10MB、确认 UI 未接
   事实：**确认 UI 其实已实现**（`src/lib/mcpFrontendTools.ts` 的 `oversizeConfirm`：弹 `confirmDialog`
        「允许一次」＋一次性额度、5 分钟 TTL、只对同一请求有效）；但**报错文案**还写着
        「本批未接用户确认 UI，不能静默导出」⇒ 读者会以为没做。
   处置：✅ 已修文案 —— 改成「不会静默导出：应用内会弹一次确认，点「允许一次」后重试同一请求即可」

③ 数据库行 id 读写不一致
   事实：**不是数据不一致，是字段名不对称** —— 读面 `db_rows` 每行给 `{id}`，写面 `db_rows_write`
        要 `{rowId}`；两者是**同一个值**（行就是 `pages` 里 parent=数据库页 的那个节点）。
   处置：✅ 已修 —— 读面每行**同时给** `id` 与 `rowId`（同值），Agent 不用再改名/猜
```

> ⚠️ 更正一处：运营说 MCP 默认「免确认＋全部空间」——**那是本机（owner 自己改过的）档位**；
> 新装默认是 **off（通道关）**（`mcp_channel.rs` 的 `MCP_CHANNEL_ENABLED = false`，判据 `default_is_off_and_only_env_on_opens_it`）。
> 所以 R-P2 的"默认值"问题不是"默认太宽"，而是"开通道时默认选哪一档"。

## 2. 三条主张的处置

| 运营主张 | 我的判断 | 处置 |
|---|---|---|
| **A 本地数据体检页**（R-P1） | ✅ 接受，方向对（显影 > 新增） | 估 **1 天**：DB 路径/大小、最近备份、覆盖率（复用 `coverage_report` 口径）、同步三行；「最近一次导出」需要新增一条记录点（现在没有） |
| **B 默认值收口** | ⚠️ 一半接受、一半要 owner 拍 | S2 默认开：读数够（换网 17s 恢复）但**改默认值属行为变更**，要 owner 拍；F3 保持关（只有 2 台，读数不支持收益）；MCP 新装默认档：见上，建议**新装默认「只读（当前空间）」**，老用户保持现状 |
| **C v1.6 半步（选中块 → 内容草稿）** | ✅ 方向接受，但**先做模板式** | 不引入本地模型/不承诺剪片：标题＋三条要点＋`b:<块id>` 回链＋导出 .md；估 **1.5 天**；视频/配音留在 MCP 外部（用户自己的工具调） |
| **不做清单**（企业能力下放 / 托管 SaaS / 堆视图 / 聊天式 AI 助手 / 为发版而发版） | ✅ **完全同意** | 已按此口径；本轮 2.1.17 就是"有用户能感知的一条（A1 + 冲突裁决）"才发 |

## 3. 需 owner 拍的四项（我不擅自改默认值）

```text
① MCP 新装默认档：off → 建议 **只读（当前空间）**；老用户保持现状（不动已存的 config.json）
② S2（换网感知）是否默认开：`SHUYONOTE_LAN_NETWATCH` 从"默认关"改"默认开"（回滚＝设 0）
③ F3（扇出节流/带宽自适应）是否默认开：我建议**仍关**（我们只有 2 台，读数证明不了收益）
④ 北极星埋点：首次导出成功率 / 裁决完成率 —— 涉及**匿名计数**，需明确"采什么、不采什么"再动
```

## 4. 本轮已落的代码改动（可复跑判据）

```text
· `src-tauri/src/plugins.rs`：`db_rows` 每行加 `rowId`（与 `id` 同值）
· `src-tauri/src/mcp_host.rs`：写面响应加 `drafts_status_hint`
· `src/lib/mcpFrontendTools.ts`：超限文案改为"会弹确认、允许一次后重试"
读数：MCP 组 44 条通过｜db 组 50 条通过｜tsc 干净
```

## 5. owner 拍板结果与落地（2026-12-01 22:0x）

| 决策 | owner 选择 | 落地 |
|---|---|---|
| MCP 新装默认档 | **只读（当前空间）** | `mcp_channel::seed_into`：**只在"从没配置过"时**播种 read 档（`enabled=true`、`allow_write=false`、`granted=default_read_scopes()`）＋ 写令牌（已有令牌不重写）；`lib.rs` 启动时调用，失败只打一行不挡启动。判据：`first_run_seeds_read_level_and_never_touches_existing_config` |
| S2 换网感知 | **默认开** | `netwatch_enabled_from`：不设＝开；显式 `0/false/off` 才关（kill switch）。判据改为 `env_gate_is_default_on_and_only_explicit_off_closes_it` |
| F3 扇出节流 | **默认开** | 同上（`fanout_throttle_enabled_from`） |
| F3 带宽自适应 | **默认开**（同属 F3） | `bw_adapt_enabled_from` 同口径；三处测试同步改 |
| 北极星埋点 | **只做本机统计、不出网** | 新增 `src/lib/localMetrics.ts`（localStorage）：成功导出 +1、冲突裁决 +1；在「连接体检」底部显示一行「本机统计（不出网）」。判据：4 条（初始 0／+1／未知键不记／坏数据兜底） |

读数：`pnpm verify` 67 条门禁全绿 ｜ tsc 干净 ｜ 相关测试（lan_bw 9／lan_netwatch 9／lan_fanout 5／localMetrics 4／面板 4）全过
