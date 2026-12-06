# ShuyoNote 文档体系

> 本地优先 · 类 Notion 的知识管理桌面应用（Tauri 2 + Lexical + SQLite）。
> 本目录是项目文档的**统一入口**，按主题组织全部设计、方案、规划与对比文档。

## 快速导航

| 我想了解… | 从这里开始 |
|---|---|
| **当前做到哪一步了、新会话从这里续** | [个人版规划与进展复核](plans/2026-12-01-personal-edition-status-review.md)（现状与卡点）→ 再看 [项目现状·SHUYONOTE_STATE](SHUYONOTE_STATE.md)（**架构与取舍的长期种子**；其"进度"部分对齐 2026-09-23，已过期） |
| 产品是什么、定位与目标用户 | [产品定位](positioning.md) |
| 功能怎么用、有哪些能力 | [README](../README.md) 功能清单 |
| **系统怎么搭起来的、分层与存储模型** | [系统架构](architecture.md) |
| **身份 / 鉴权 / 加密模型（密钥 vs 账户、多空间、本地私密）** | [身份与隐私模型](identity-privacy-model.md) |
| **身份 / 隐私落地节奏** | [身份与隐私子路线图](identity-privacy-roadmap.md) |
| **Web 版为什么不能多设备同步** | [Web 同步能力边界](web-sync-boundary.md) |
| **同步服务端能看到我的什么** | [同步服务端数据可见边界](sync-server-data-boundary.md) |
| **移动端怎么适配（安卓/iOS/鸿蒙壳）** | [移动端适配](MOBILE.md) |
| **移动屏怎么回首页（谁靠什么路）** | [移动屏回家的路](mobile-exit-routes.md)（判据 `scripts/check-mobile-exit-routes.mjs`） |
| 下一步做什么 | [路线图](roadmap.md) |
| 免费客户出口怎么做 | [免费客户出口·网站/帮助站指南](free-site-export-guide.md) |
| 某功能的技术方案 | [方案与规划](#方案与规划-plans) |
| 与竞品相比如何 | [竞品对比](#竞品对比) |
| UI/UX 设计交付 | [设计交付](#设计交付-design) |
| 怎么构建 / 测试 / 提版 | [开发指南](development.md) |
| 回归门禁有哪些 / 结果在哪看 | [回归测试体系](TESTING.md) |
| 体检怎么做 / 债务预算怎么管 | [体检与索引（一页说明）](health-and-index.md) |
| **国密 × 全库 AI 覆盖 × 块级 CRDT 三条线怎么一起验收** | [三平面联合验收](JOINT-ACCEPTANCE.md) |
| 版本演进 | [变更记录](#变更记录-changelog) |

> ⛔ **2026-10-29（owner 拍）：`shuyonote-sync-server` 已归档** —— 它**不再作为在售服务端**
> （被独立闭源企业版 `shuyonote-enterprise-server` 取代）；**团队 / 企业能力归企业版**。
> 本客户端（个人版，AGPL-3.0）**团队 UI 与 `team_*` 前端契约已删除**（2026-10-29 第二阶段）：
> 新建 / 绑定团队空间、登录团队账号、组织管理**这些入口全部不再存在** ✓；
> **Rust 团队实现也已删除**（2026-10-29 第三阶段：31 个 `team_*` 函数、9 个 `Team*` 类型、配套 helper 全部移除）；
> 仅 `sync_profiles`／工作区同步机制保留（个人同步与历史团队空间数据要用）——不是产品能力。
> ⚠️ **`shuyonote-sync-server` 无用户**（owner 2026-10-29）⇒ 历史口径只作**历史/开发参考**，**不是产品承诺**。
> 历史规格 / 方案（含 09-29 企业版、10-01 企业 IM）**一份不删** —— 它们是**契约与历史出处**（企业版仍引用），⛔ 不当作客户端能力 ✗。

## 目录结构

> 下面是**按用途分组**的一张地图（不是文件清单的完整枚举）。要"有没有漏登记"这个问题的答案，
> 看 [约定](#约定) 里那条**可执行**的判据（`node scripts/check-doc-links.mjs`）。

```
docs/
├── README.md                    # 本文档：统一入口 / 导航 / 索引（含方案登记表）
│
│   ── 现状与规划（先读这两份）──
├── SHUYONOTE_STATE.md           # 项目现状种子（新会话从这里续）
├── roadmap.md                   # 演进路线图（M1–M27 ＋ 2026-09 在飞战役）
│
│   ── 工程与验证 ──
├── development.md               # 开发指南：运行 / 测试 / 验证循环 / 提版规则 / 工具坑
├── TESTING.md                   # 回归测试体系：门禁清单（单一事实来源）/ 基线 / 覆盖边界
├── health-and-index.md          # 体检（pnpm health）与 INDEX/债务预算：一页说明
├── architecture.md              # 系统架构与存储模型
├── multi-platform-ci.md         # 多平台自动构建发布（CI）
├── RELEASING.md                 # 发布 runbook（桌面 + Android + 国密单一口味）
├── macos-updater.md             # macOS 签名 / 公证 / 自动更新
├── SM-CRYPTO-DELIVERY.md        # 国密交付说明（按平台分列，含边界声明）
├── JOINT-ACCEPTANCE.md          # 三平面联合验收（国密 × AI 覆盖 × CRDT：准入 / 格子 / 责任方）
│
│   ── 同步 / 身份 / 安全 ──
├── SYNC.md                      # 同步机制详解（增量 changes / LWW / 空间隔离）
├── web-sync-boundary.md         # Web 版为什么不做多设备同步
├── sync-server-data-boundary.md # 同步服务端数据可见边界与威胁模型
├── identity-privacy-model.md    # 身份/鉴权/加密模型
├── identity-privacy-roadmap.md  # 身份/隐私落地子路线图
├── SECURITY.md                  # 安全模型与审计结论
├── sync-multidevice-test.md     # 跨机器多端同步会合测试（Windows ⇄ Mac）
├── troubleshooting-nearby-devices.md  # 排障：附近的设备连不上/拉不动（AP 隔离 / 跨网段 / 禁广播 / 防火墙）
├── free-edition-field-test.md   # 免费版上门实测清单（两台真机：零账号局域网直连 / 拔外网仍同步）
├── realtime-collab-analysis.md   # 实时协同利弊分析（近实时 vs 块级 CRDT）
│
│   ── 平台 ──
├── MOBILE.md                    # 移动端适配（Tauri 原生壳 + 适配层）
├── harmony-web-ceiling.md       # 鸿蒙 ArkWeb 壳的能力天花板
├── 鸿蒙桌面版计划.md              # 鸿蒙桌面版计划（中文文件名，注意路径转义）
│
│   ── 产品与设计 ──
├── positioning.md               # 产品定位
├── design-philosophy.md         # 设计哲学
├── compare-*.md                 # 竞品对比
├── free-site-export-guide.md    # 免费客户出口·网站/帮助站指南
│
│   ── 插件与社区 ──
├── plugin-api.md                # 插件 API（作者向，生成物）
├── plugin-recipes.md            # 可发布插件清单
├── plugin-policy.md             # 插件开发者政策
├── plugin-first-plugin.md       # 20 行写第一个插件
├── plugin-index-spec.md         # plugin-index.json 公开规范
├── plugin-hosting.md            # 第一方插件索引的托管运维
├── community-integration-status.md  # 社区接入验收记录与现状
│
└── plans/                       # 各功能技术方案 / 施工单 / 取证（按日期，**全部登记在上面的表里**）
design/                          # UI/UX 设计交付（设计系统 / UX 流程 / 实现计划）
CHANGELOG.md                     # 版本变更日志
```


## 产品与定位

| 文档 | 内容 |
|---|---|
| [guide/README.md](guide/README.md) | ⭐ **用户文档（3 篇）**：快速上手 / 数据在哪怎么带走 / 同步排障 —— 站外链接指这里，功能事实源仍是应用内「使用指南」 |
| [guide/01-快速上手.md](guide/01-快速上手.md) | **新用户 3 步到第一页**（打开 → 写 → 两台设备同步） |
| [guide/02-数据在哪与怎么带走.md](guide/02-数据在哪与怎么带走.md) | **数据在哪 / 自动备份 / 导出 / 换电脑 / 网页版差异**（＋数据体检自检 30 秒） |
| [guide/03-同步排障.md](guide/03-同步排障.md) | **连接体检怎么读 / 三种连不上 / 冲突裁决 / A1 开关 / 版本更新** |
| [architecture.md](architecture.md) | **系统架构**：前端 / 平台 driver（桌面 Tauri + 浏览器 Web）/ Rust 后端 / SQLite & 存储布局 / 同步服务端分层；数据模型、一致性边界与 ADR |
| [web-sync-boundary.md](web-sync-boundary.md) | **Web 同步能力边界**：Web 版为何不支持多设备同步的四层原因（服务端不挂 CORS / 同步引擎在 Rust / 存储模型不匹配 / 凭证信任边界）、用户可见表现与代码出处、桌面 vs Web 能力对照、若要开启的前置条件与 W1–W4 分阶段路线 |
| [mcp-external-ai.md](mcp-external-ai.md) | **外部 AI 接入（MCP）配置指南**：五档权限、客户端配置、验证与排错、安全与数据边界、推荐配置 |
| [design-philosophy.md](design-philosophy.md) | **设计哲学**：page 本源 / 属性语义 / 数据库=透镜 / 文件夹=容器；从需求、定位、竞品对比、各功能方案与设计系统提炼的完整信条、取舍与边界 |
| [realtime-collab-analysis.md](realtime-collab-analysis.md) | **实时协同（多人同页协作编辑）利弊分析**：区分「近实时」vs「块级 CRDT」两档成本；好处（对齐竞品 / 不丢内容 / 实时感知）与代价（富块难合并 / 服务端 WebSocket / 离线×实时并存 / E2E 冲突 / 非购买点核心）；分阶段建议（近期近实时、长期最小 CRDT、个人空间保留 E2E）与决策记录 |
| [free-edition-field-test.md](free-edition-field-test.md) | **免费版上门实测清单（两台真机）**：逐条步骤 ＋ 每条的"通过的样子"与"失败取什么证据"；⭐⭐ 第 7 步是**硬证据**（**拔掉外网仍能同步** ⇒ 证明不经服务器）；含加密空间再走一遍、四种**已知会失败但不是缺陷**的情形（跨网段/AP 隔离/防火墙/虚拟网段）、回读数的固定格式 ｜ ⚠️ 这是**人手验收**，⛔ 不许当"已通过" |
| [troubleshooting-nearby-devices.md](troubleshooting-nearby-devices.md) | **排障：附近的设备连不上／拉不动**（面向用户）：先读面板那一行 → `附近发现 0 台` 的三种原因（不在同一网络／**AP 隔离**／企业网禁广播）→ 看得见却拉不动的三种（**防火墙入站**／口令对不上／对端服务的不是这个空间）→ **虚拟网段**（Tailscale 等，`100.64/10` 已放行）→ ⛔ **不做跨网段／NAT 穿透／中继** ＋ 一分钟自查清单 ｜ 底层事实：UDP 广播 `255.255.255.255:47821`、每 30 秒一轮、HTTP 窗口默认 `:8788` |
| [SYNC.md](SYNC.md) | **同步机制详解**：本地优先 + 增量 changes（push/pull by seq）+ 近实时轮询 + LWW + 空间隔离/认证 + 客户端侧排错（错误码）。服务端自托管部署 / 配置 / 排错见私有仓库 `docs/deploy.md` |
| [sync-server-data-boundary.md](sync-server-data-boundary.md) | **同步服务端数据可见边界与威胁模型**：把"服务端到底能看到什么"逐项列表。★ **§0.5 是隐私口径的唯一权威**（owner 2026-09-23 口述：**个人空间端到端加密（服务端只落密文）；团队空间放弃零知识，换取协同/检索/AI**）＋一条"设计面 × 个人/团队"的后果表（同步存什么／合并在哪层／检索与 AI 在哪层／插件数据／附件／迁移）＋落地前置三条（开关要从应用级改按空间、钥匙怎么到第二台设备、口令丢了＝数据没了）。其余章节：每张表与附件目录存什么、逐项看得见/看不见对照、凭据（口令/设备密钥/会话 token）如何存、**防什么与明确不防什么**、可现场验证的机制（审计哈希链校验等）、**已知未闭合清单**与部署前提。客户端侧结论以 [SECURITY.md](SECURITY.md) 为准 |
| [multi-platform-ci.md](multi-platform-ci.md) | **多平台自动构建发布（CI）**：`v*` tag 自动打 Win/mac/Linux 安装包。GitCode 流水线只有 Linux runner；GitHub Actions 有全平台。给出 `.github/workflows/release.yml`（三平台 + secrets）与 `.gitcode/workflows/build-linux.yml`（Linux），及方案 A/B/C 取舍 |
| [macos-updater.md](macos-updater.md) | **macOS 构建 · 签名 · 公证 · 自动更新**：mac 机器一次性准备（Xcode/rust/node）、Apple Developer ID 证书 + notarization 凭据、`tauri.conf.json` updater/endpoints/pubkey 配置、mac 上打签名+公证 dmg、`release.mjs` 发布与 mac `latest.json`、CI secrets、边界（未签名无法自动更新）、Mac 到手当天清单 |
| [RELEASING.md](RELEASING.md) | **发布流程（桌面 + Android，runbook）**：① CHANGELOG → ② 多处版本同步 → ③ 校验/构建 → ④ 提交 + tag（**tag 必须同时推 `origin`/gitcode 与 `github`**，否则 `release.yml` 不触发或镜像缺 tag）→ ⑤ GitHub Actions 多平台构建（`shuyonote://` 注册依赖 Windows 保持 `nsis`）→ ⑥ GitCode 更新通道（`release.mjs`）→ ⑦ Web 版两入口 → ⑧ CHANGELOG 连续性；含 **§9 Android 发版与验证**（自检包≠发版件、正式密钥签名 + 指纹硬比对、dry-run 约定、已知边界）与 §9.6 发版检查清单 |
| [free-site-export-guide.md](free-site-export-guide.md) | **免费客户出口 · 网站/帮助站导出与发布指南**：免费/开源社区的**被动出口**——三层出口（就地提示/内置指南/外部静态站）、导出三种方式（M21 静态 wiki 导出建帮助站 / 仓库 Pages 建主页 / 应用内「关于」对话框）、干净链接策略（无 utm/埋点）、发布路径、与付费侧对照、发布核对清单与红线。**付费客户沟通/商务运营材料见私有 shuyonote-sync-server 仓库** |
| [positioning.md](positioning.md) | **产品定位**：一句话定位、目标用户、差异化 |
| [plugin-api.md](plugin-api.md) | **插件 API（面向作者，生成物）**：只读这一份就能写出可安装可运行的插件——最小插件、能力表、权限与写中介、命令参数、事件钩子、更新时新增权限要用户重新确认、触发面、设置、零代码插件（声明式视图 / 视图参数化 / 主题）、导入导出、执行预算与错误码。由 `capabilities/capabilities.json` 生成（跑 `node scripts/gen-capabilities.mjs`） |
| [plugin-recipes.md](plugin-recipes.md) | **插件配方（第一批可发布清单）**：可直接贴到社区的插件清单——每个插件的一句话定位、要哪些权限、怎么装，以及打包 / sha256 / minisign 签名 / 发布索引的完整流程 |
| [plugin-policy.md](plugin-policy.md) | **插件开发者政策**：发布前该读的底线（不许做什么、必须写什么、撤回与换密钥的规矩），以及应用会替用户摆出哪些**事实**、又刻意不给什么结论 |
| [plugin-first-plugin.md](plugin-first-plugin.md) | **20 行写第一个插件**：从 `pnpm plugin:new` 生成起点 → 看懂 manifest 与权限三种写法 → 写第一个命令 → 装进应用跑一遍 → 出问题看哪里 → 发布给别人。目标是"只看文档不读源码" |
| [plugin-index-spec.md](plugin-index-spec.md) | **`plugin-index.json` 公开规范（一页纸）**：最小可用索引、字段表与限制、应用会强制的规则、两级签名（索引 / 发布者）、两级撤回（版本 / 密钥）、发布三步。照着写就能托管一份索引 |
| [plugin-hosting.md](plugin-hosting.md) | **第一方插件索引的托管运维**：社区索引的实际落地点与 URL、**为什么单开 `/plugins/` 而不复用 `/static/`**（后者统一长缓存、索引被长缓存 = 新插件永远看不到）、nginx 配置与那次 BOM 事故、发布新版本的完整命令与**上传顺序**、以及每次发布后的验收命令 |
| [roadmap.md](roadmap.md) | **演进路线图**：现状盘点、下一阶段优先级、**M1–M27 里程碑规划**（M24 批注/M25 帮助/M26 公式/M27 团队版部分已落地；M6 移动端执行中；M11.10 UI 插件 / M11.11 市场带启动闸门未做）、**§3.5「2026-09 在飞战役」**（国密 / PDFium / 全库 AI 覆盖 / 块级 CRDT 阶段 1 / 社区与分发 / 近实时），以及竞品差距跟踪 |
| [harmony-web-ceiling.md](harmony-web-ceiling.md) | **基于 Web 版开发鸿蒙桌面应用的能力边界（天花板）分析**：ArkWeb 壳不改变浏览器内核；能力矩阵（DB/文件系统/原生引擎/加密/系统集成/同步/插件）；路线 A（纯套壳≈PWA）vs 路线 B（加 ArkTS 原生桥）；对 ShuyoNote 的建议与取舍 |

## 演进路线（里程碑总览）

> 详细逐里程碑实现要点与版本号见 [docs/roadmap.md](roadmap.md)。状态：**[x] 已实现**；**[ ] 部分/规划**；**未做** = 已评估延后。括号内为对应方案文档。

| 里程碑 | 主题 | 状态 | 方案文档 |
|--------|------|------|----------|
| **M1** | Markdown 无损往返 | [x] | [本地优先方案](plans/2026-08-15-local-first-note-app-plan.md) |
| **M2** | 端到端加密 | [x] | [多工作空间方案 §8](plans/2026-08-22-multi-workspace-plan.md) |
| **M3** | 主题 / 外观自定义 + 插件雏形 | [x] | [插件方案](plans/2026-08-22-plugin-plan.md) |
| **M4** | 属性驱动仪表盘聚合 | [x] | [属性 + 数据库方案](plans/2026-08-21-properties-database-plan.md) |
| **M5** | PDF 导出 | [x] | [块引用方案](plans/2026-08-20-block-reference-plan.md) |
| **M6** | 移动端适配 | [执行中]（**Tauri 原生壳**；Android CI 已跑通：`android.yml` 出自检包（**已用正式密钥签名**、带测试钩子、只可自检）+ 未签名包（保留用于量体积）；对外发版件走 `release.yml` 的 `android` job，同为正式密钥签名，实测 56,656,409 B ≈ 54.0 MiB） | **移动端上线计划（Android 优先）**（已移入私有仓库 `shuyonote-sync-server` 的 `docs/android-launch-plan.md`） + [移动端](MOBILE.md)（路线与各平台对照）+ [跨平台方案](plans/2026-08-24-cross-platform-plan.md)（升级为 M16 全平台通吃） |
| **M7** | 数据库视图扩展 | [x] | [属性 + 数据库方案](plans/2026-08-21-properties-database-plan.md) |
| **M8** | 新页面引导层 | [x] | — |
| **M9** | 模板 | [x] | [模板方案](plans/2026-08-22-template-plan.md) |
| **M10** | 多工作空间 | [x] | [多工作空间方案](plans/2026-08-22-multi-workspace-plan.md) + [工作空间 CRUD](plans/2026-08-22-workspace-crud-plan.md) |
| **M11** | 插件 | [x]（L1；**M11.5/M11.6/M11.7 已落地**——时限与资源上限、ABI v1 + 能力注册表 + 权限与写中介、**当时 20 条**能力 + 与 AI 工具层合并（现为 **25 条**，以注册表为准），含**作者工具链**：应用内校验/热重载/`pnpm plugin:validate`/[示例插件](../examples/plugins/README.md)；**M11.8 触发面与事件、M11.9 五档（声明式视图 / 主题 token / 视图参数化 / 导入触发 / 导出）亦已落地**） | [插件方案](plans/2026-08-22-plugin-plan.md)（L1 已落地）+ [插件体系进化方案](plans/2026-09-10-plugin-evolution-plan.md)（M11.5–M11.13，规划；**定位=做第一不做更大：第一个「有权限模型 + 作用在 E2EE 数据上」的可信插件体系**，并给出**分轴预期刻度**（哪几轴对齐/超出、哪几轴低于顶级、哪一条结构性不可达）；原 M11.3 UI 型 → M11.10、原 M11.4 市场 → M11.11，均带启动闸门；新增 M11.13 隔离强度（**已判定必有**；内存炸弹由 M11.5 的"超预算 panic 限流分配器"闭合，进程级隔离为 M11.11 分发硬前置）；**分发形态见[插件分发策略](plans/2026-09-10-plugin-distribution-strategy.md)**（协议而非平台 + 贡献阶梯 + M11.11a/b/c） |
| **M12** | 文件夹 = 网盘 | [x] | [文件夹网盘方案](plans/2026-08-22-folder-netdisk-plan.md) |
| **M13** | 数据库 = 透镜 | [x] | [数据库透镜方案](plans/2026-08-22-database-lens-plan.md) |
| **M14** | 空间清理 / 存储管理 | [x] | [存储清理方案](plans/2026-08-22-storage-cleanup-plan.md) |
| **M15** | 每空间独立存储（物理隔离） | [x] | [每空间独立存储方案](plans/2026-08-22-per-workspace-storage-plan.md) |
| **M16** | 跨平台适配（全平台通吃） | [x]（部分；**平台壳一项已收窄**——只涵盖 Tauri 不可达的平台如鸿蒙 ArkWeb，安卓/iOS 改走 Tauri 原生壳） | [跨平台方案](plans/2026-08-24-cross-platform-plan.md) + [web 补齐清单](plans/2026-08-24-web-polish-backlog-plan.md) + [移动端](MOBILE.md)（路线） |
| **M17** | AI 薄 Agent | [x] | [薄 Agent 方案](plans/2026-08-24-thin-agent-interface-plan.md) + [实现方案](plans/2026-08-24-thin-agent-interface-implementation-plan.md) |
| **M18** | 内联 AI 起草 | [x] | [内联起草方案](plans/2026-08-24-inline-ai-draft-plan.md) |
| **M19** | Wiki 织网增强 | [x] | [织网方案](plans/2026-08-24-wiki-weave-plan.md) |
| **M20** | 模板变量 + 语义检索 | [x] | [模板变量 + 语义检索方案](plans/2026-08-24-template-var-semantic-search-plan.md) |
| **M21** | 静态 wiki 导出 + 关系图探索 | [x] | [静态 wiki 导出方案](plans/2026-08-24-static-wiki-export-graph-plan.md) |
| **M22** | 绘图（Excalidraw / mermaid / AI 文生图） | [x] | [绘图方案](plans/2026-08-24-drawing-solution-design.md) |
| **M23** | Excalidraw 绘图高级功能 | [x]（M23.5 协同/代码生成未做） | [Excalidraw 高级方案](plans/2026-08-24-excalidraw-advanced-plan.md) |
| **M24** | **PDF 批注** | [x]（阶段1/3 + 阅读器 + OCR/AI 增强已落地；阶段2 写回待做） | [PDF 批注方案](plans/2026-08-27-pdf-annotation-plan.md) + [PDF 阅读器/AI 增强](plans/2026-08-30-pdf-reader-ai-plan.md) |
| **M25** | **帮助系统** | [x]（P0/P1） | [帮助系统方案](plans/2026-08-27-help-system-plan.md) |
| **M26** | **公式（数学）** | [x]（块级+行内） | [公式方案](plans/2026-08-30-formula-plan.md) |
| **M27** | **团队版（自建协作）** | 规划 | 方案**已移入私有仓库** `shuyonote-sync-server`（`docs/plans/2026-08-30-team-edition-plan.md`）；本仓库只留 M27 的结论 |

> 另：非里程碑功能——**分栏**（`/分栏`，见 [分栏方案](plans/2026-08-26-columns-plan.md)）、绘图块（归 M22）、内联「+」插入块等。**邮箱聚合（邮件即笔记，v1.83.0 功能版）** 见 [多账号聚合收件流](plans/2026-09-07-email-multi-account-aggregation.md)；**块操作 / 块多选体系（文字选中优先，v1.84.0）** 见 [块选择方案](plans/2026-09-07-block-selection-plan.md)。完整现状与里程碑细节见 [roadmap.md](roadmap.md)。

## 当前契约（specs）

| 文档 | 内容 |
|---|---|
| [specs/2026-09-28-knowledge-and-agent-access-requirements.md](specs/2026-09-28-knowledge-and-agent-access-requirements.md) | **需求（四者合一）**：RAG · LLM Wiki · Ontology · MCP —— 原话 8 条逐字 ＋ 读数 13 条 ＋ 要什么 10 条 ＋ 不要什么 8 条 ＋ 边界 6 条；**个人空间一分内容不出本机，团队空间按已声明口径** ✓ |
| [specs/2026-09-29-crdt-mixed-version-degradation.md](specs/2026-09-29-crdt-mixed-version-degradation.md) | **CRDT 混版本共存与降级策略**（阶段 2 前置③）：权威落盘形态／降级矩阵／两侧分工／`INV-CRDT-*`（含未决两条照实写 ✗） |
| [specs/2026-09-28-knowledge-and-agent-access-spec.md](specs/2026-09-28-knowledge-and-agent-access-spec.md) | **规格**：`INV-KB-*` 十条（本体是生成物／改了就升版本／只读面 0 条写能力／工具描述不泄内部／按空间分档／审计分主体／同一套语义／皆派生物／回链与标脏／锁定大声失败）；⚠️ **今天"能跑"的是 0 条**，如实标 `待立` ✓ |
| [specs/2026-10-01-enterprise-im-requirements.md](specs/2026-10-01-enterprise-im-requirements.md) | **需求：企业版 IM（「长在空间与笔记上的讨论」）** —— 原话 3 条 ＋ 现状读数（服务端 9 条协作路由／客户端讨论面 298 行）＋ 要什么 7 条（M1–M7）＋ **不要什么 8 条**（W1–W8）＋ 边界与 `[无依据]` ＋ **明写"合规/定价不进本仓"** ✓ |
| [specs/2026-10-01-enterprise-im-spec.md](specs/2026-10-01-enterprise-im-spec.md) | **规格：讨论的 `INV-IM-*` 十二条**（空间是唯一边界／只在团队空间／不许好友关系／顺序由服务端分配／在线含空间维度／线程恰好两层／未读按线／权限回收彻底／删除留痕／讨论可变成知识／推送不带正文／离线不说谎）；⚠️ **今天"能跑"的是 0 条**，如实标 `待立`，并写明起手三手 ✓ |
| [specs/README.md](specs/README.md) | **规格层是什么 / 不是什么**：收录条件（每条不变式都要挂在**一条会红的判据**上）、四个字段、以及**为什么本仓的门禁只有一部分入层**（其余：缺可跑性 / 平台绑定造不出夹具）。⚠️ **计数别写死，见本表后的命令** |
| [specs/INVARIANTS.md](specs/INVARIANTS.md) | **不变式清单**：每条 `INV-*` 都带判据指针与「看过它红」的证据（证据绑脚本 sha，**判据一改就过期、过期即撤下**）；当前条数见下表后的命令 |
| [specs/2026-09-28-llm-wiki-requirements.md](specs/2026-09-28-llm-wiki-requirements.md) | **需求：LLM wiki（库地图 / 专题页）（待 owner 拍板）**：一句话＝"库能「被回答」，但还不能「被浏览」"；六段（诉求原话 / 现状读数 / 要什么 / 不要什么 / 边界 / ＋成功判据、砍掉条件）；⚠️ **痛点的量级没有读数**（前置测量在 §8，其中"模型成本"是 **go/no-go**） |
| [specs/2026-09-28-llm-wiki-spec.md](specs/2026-09-28-llm-wiki-spec.md) | **规格：LLM wiki 的入口与边界（三条不变式，第四列全 `❌ 无`）**：`INV-WIKI-provenance` / `-coverage-visible` / `-readonly-default`；含每条"怎么弄红"的负例与对照、落地三步（先纯函数断言 → 弄红记账本 → 够条件才进 `INVARIANTS.md`）；**按本层铁律现在还不在 `INVARIANTS.md` 里** |
| [specs/2026-10-08-network-targets-declaration-surface.md](specs/2026-10-08-network-targets-declaration-surface.md) | **设计：网络目标声明面（方案 B，不锁实现）** —— `INV-KB-space-split` 的「个人侧网络目标清单必须为空」这句**今天没有着力点**（那份"清单"在代码里**不存在** ✗）⇒ 先定「谁声明／声明在哪（仓内 `network-targets.json` 一处、两侧同一个字节）／怎么核（`check-network-targets.mjs` 的三条形状）」，并把与 **2026-10-05「未加密空间可用云端」冲突**的**方案 A（锁死 AI 端点）** 单列待拍 ✓ |
| [specs/2026-10-09-file-associations.md](specs/2026-10-09-file-associations.md) | **设计：文件关联（双击 `.docx` 能唤起，但⛔不抢默认）** —— 走 `bundle.windows.nsis.installerHooks` ＋ 自写 `.nsh`（只写 `OpenWithProgids`）；**贴上游 `APP_ASSOCIATE` 宏原文说明为什么不用 `fileAssociations`**（那一行会把我们写成 `.docx` 的默认值 ✗）；两条红线 ＋ 判据 a/b/c/d 进既有 `check-nsis-template.mjs`；⚠️ **未做安装验证**（无 `makensis`，安装归 Lead） |
| [specs/2026-10-11-local-voice-ai-feasibility-requirements.md](specs/2026-10-11-local-voice-ai-feasibility-requirements.md) | **需求（可行性版）：本地语音 AI 助手（待拍板）** —— ⭐ 每条指标**可判**：延迟拆六段（唤醒／尾音／STT 首字／检索／LLM 首 token／TTS 首音）＋ 绑定**模型档 × 语料 × 上下文长度**，硬件分**最低／推荐**两档；⭐ 架构只用仓里**真实存在的机制**（内部控制面走 `invoke`，⛔ **不**把 MCP 当内部总线 —— 实测它是「桥 → App」那一向、且默认关／只绑回环；会议跨网先**复用 iroh ＋ 自建中继**，⛔ 本期不引 LiveKit）；⭐ 唤醒词与视频**不进 MVP**（按键触发就够）；含**许可表**（⛔ ffmpeg 禁令，仓规不许 AGPL／GPL）、**磁盘预算**（≈6.5GB）、**六条探针**（⭐ 平台假设先验 —— 今天刚实测过"文档说会回调、实际从不回调"）、**退路阶梯**；⭐ 并**点名四项「待实测」**（Vosk 中文准确率等，⛔ 不许当已达标） |
| [specs/2026-10-27-lan-sync-auto-config-m2.md](specs/2026-10-27-lan-sync-auto-config-m2.md) | **设计：局域网同步「进页面即自动备好」（M2，owner 2026-10-27 拍）** —— 解决**新装/清过数据的桌面用户没有入口**（`mesh_bind` 空 ＋ 10-14 删了设置卡 ⇒ 状态条只能"未读到"）；口径五条（⛔ 不在启动时自动开／只补不覆盖／本机只自动跑一次／可逆开关／组名采用只对自动组名）、实现落点（`mesh_ensure_defaults` 命令 ＋ 面板首进 ＋ `maybe_adopt_peer_room` 放开到桌面）、四条判据、**未做真机端到端**如实标 |


> ⚠️ 与上面那张 `plans` 表的区别：**`plans/` 记过程（怎么想、施工单），`specs/` 只放「现在仍然必须成立」的东西**。
> 两边的登记判据也不同：`plans` 由 `check-doc-links` 逐篇对应，`specs` 的准入靠**判据能不能被证明会红**。

> ⚠️ **两个计数一律以命令为准**（2026-09-28 实测并订正：上一格原先写死「45 条门禁里只有 11 条入层」、下一格写死「11 条 `INV-*`」；当天复量是 **62** 个 `scripts/check-*.mjs`、**51** 条注册表门禁、**27** 条 `INV-*` —— 与 [`specs/README.md`](specs/README.md) §现状 自己记过的那次「17 条已过期」同形：**写死的计数会过期**）。

```bash
node -e "console.log((require('fs').readFileSync('docs/specs/INVARIANTS.md','utf8').match(/^\| \*\*INV-/gm)||[]).length)"  # 本层实际条目
node -e "console.log(require('fs').readdirSync('scripts').filter(f=>/^check-.*\.mjs$/.test(f)).length)"                     # 判据脚本总量
node scripts/test-report.mjs --list                                                                                        # 注册表门禁（CI 同款路径）
```

## 方案与规划（plans）

| 文档 | 内容 |
|---|---|
| [plans/2026-08-15-local-first-note-app-plan.md](plans/2026-08-15-local-first-note-app-plan.md) | **本地优先笔记应用开发方案**：需求分析、数据模型、ADR、同步协议与路线图 |
| [plans/2026-08-20-block-reference-plan.md](plans/2026-08-20-block-reference-plan.md) | **块级引用 + 反链升级 + 关系图方案**（M1–M5 已实现） |
| [plans/2026-08-21-properties-database-plan.md](plans/2026-08-21-properties-database-plan.md) | **属性系统 + 数据库视图统一方案**（合并思源数据库 + Obsidian Properties） |
| [plans/2026-08-22-multi-workspace-plan.md](plans/2026-08-22-multi-workspace-plan.md) | **多工作空间方案**：隔离语义 + 查询 scope 修正 + 切换 UX（M10 已实现：隔离/切换/生命周期/每空间过滤；并演进为 M15 物理隔离） |
| [plans/2026-08-22-template-plan.md](plans/2026-08-22-template-plan.md) | **模板功能方案**：模板 = 结构预设，一键建带内容的页面/数据库 + 保存为模板（M9 已实现：建页填内容/保存为模板/共享打磨/数据库模板） |
| [plans/2026-08-22-plugin-plan.md](plans/2026-08-22-plugin-plan.md) | **插件功能方案**：磁盘加载的命令插件 + 受限白名单 API + 沙盒运行时 + 启停持久化（M11 已实现：插件底座/管理生命周期/可插入内容；L2 UI 型与 L3 市场已评估延后） |
| [plans/2026-08-22-folder-netdisk-plan.md](plans/2026-08-22-folder-netdisk-plan.md) | **「文件夹 = 网盘」方案**：文件夹同时承载页面与文件，拖拽上传 / 在线预览 / 搜索 / 下载 / 统计（M12 已实现：核心网盘 UX/拖拽移动/文件引用/文件版本，本地优先+去重+可加密） |
| [plans/2026-08-22-database-lens-plan.md](plans/2026-08-22-database-lens-plan.md) | **「数据库 = 透镜」贯通方案**：查询型数据库 / 多视图保存 / ref 关联属性 / 公式（M13 已实现：保存视图/查询型/ref 关联/公式列/跨库 rollup） |
| [plans/2026-08-22-storage-cleanup-plan.md](plans/2026-08-22-storage-cleanup-plan.md) | **空间清理 / 存储管理方案**：空间可归因统计 + 安全可控清理（M14 已实现：存储面板/清空回收站/清理孤立附件/版本/临时/软删空间） |
| [plans/2026-08-22-workspace-crud-plan.md](plans/2026-08-22-workspace-crud-plan.md) | **工作空间增删改补全方案**：种子默认首页 / 按 id 重命名 / 空间级设置（图标·主题·排序）/ 删除前导出提醒（M10.2b 已并入 M10；物理清理归 M14） |
| [plans/2026-08-22-per-workspace-storage-plan.md](plans/2026-08-22-per-workspace-storage-plan.md) | **每工作空间独立存储（物理隔离）方案**：`meta.db` + `spaces/<ws_id>/` 每空间库；单空间可搬移/单独备份/单独加密；安全分阶段拆库迁移（**M15 已达成**：M15.0–M15.5） |
| [plans/2026-08-24-cross-platform-plan.md](plans/2026-08-24-cross-platform-plan.md) | **跨平台适配（全平台通吃）方案**：从「Tauri 桌面绑定」演进为「平台无关核心 + 可插拔平台壳」，同一 bundle 跑浏览器/安卓/iOS/鸿蒙 ArkWeb；分层 `pkg/core` + driver 可插拔 + 渐进迁移（**已落地 M16.0–M16.1b**：浏览器 Web 平台可跑/真实 SQLite/属性数据库/版本/块引用/备份/PWA，见 [M16 里程碑](roadmap.md)） |
| [plans/2026-08-24-web-polish-backlog-plan.md](plans/2026-08-24-web-polish-backlog-plan.md) | **Web 功能补齐与体验优化（建议清单）方案**：web 端空桩命令让桌面/web 不对称——附件移动/批量删除、存储统计精确化、全文搜索（P0），拖拽体验/大媒体内存/测试补强（P1），写库失败回滚（P1）；加密/同步/插件归平台能力边界（**规划，标记 M16.6–M16.8**，未实装） |
| [plans/2026-08-24-thin-agent-interface-plan.md](plans/2026-08-24-thin-agent-interface-plan.md) | **「薄 Agent 接口」AI 能力方案**：不嵌入能跑任意命令的 Agent 运行时（如全量 dsh），而是 ShuyoNote 暴露**语义化工具**（search/read/create/append/get_backlinks）+ **受限 Agent 宿主**（默认关、倾向本地模型、写操作经审核）；对比两条路线、标注利弊与安全红线（**规划，建议**） |
| [plans/2026-08-24-thin-agent-interface-implementation-plan.md](plans/2026-08-24-thin-agent-interface-implementation-plan.md) | **「薄 Agent 接口」实现方案**：复用现有插件宿主(`registry.ts`)+ 语义命令，新增白名单工具/前端 LLM 循环/审核落库；唯一新后端命令为受限的 `append_block`；含文件清单、验收与 M17 里程碑（**规划，可执行**） |
| [plans/2026-08-24-inline-ai-draft-plan.md](plans/2026-08-24-inline-ai-draft-plan.md) | **「内联 AI 起草」方案**：把 AI 从「右侧聊天面板 + 二段确认」扩展为「**内嵌文档流 + 流式写入 + 高亮待定块 + 一组快捷动作**」（完成/新建页/续写/扩写/重新生成/关闭 + R/ESC），对标 wolai / FlowUs / Notion AI；**含「嵌入式 vs 侧边栏」职责划分**（内联＝就地写、侧边栏＝全局问/做），写操作仍先落「预览高亮待定块」、点「完成」才落库，不丢确认红线（**规划，建议**） |
| [plans/2026-08-24-wiki-weave-plan.md](plans/2026-08-24-wiki-weave-plan.md) | **「Wiki 织网增强」方案（M19）**：未链接提及（Unlinked Mentions）/ 双链别名 `[[标题\|别名]]` / 精确块链 `[[页面#块]]` / 链接建议增强（**规划**） |
| [plans/2026-08-24-template-var-semantic-search-plan.md](plans/2026-08-24-template-var-semantic-search-plan.md) | **「模板变量 + 语义检索」方案（M20）**：模板变量 `{{date}}/{{title}}/{{selected}}` 自动填充；embedding 语义检索（保留 FTS 兜底）+ 接入 AI 问答（**规划**） |
| [plans/2026-08-24-static-wiki-export-graph-plan.md](plans/2026-08-24-static-wiki-export-graph-plan.md) | **「静态 wiki 导出 + 关系图探索」方案（M21）**：把当前空间导成可浏览的静态 HTML wiki（双链跳转/反链/标签/索引页）；关系图按标签/属性着色分组、关键词高亮、聚类（**规划**） |
| [plans/2026-08-24-drawing-solution-design.md](plans/2026-08-24-drawing-solution-design.md) | **「绘图方案」设计**：Excalidraw（手绘/自由画图，MIT）+ mermaid（流程图/思维导图，文本→SVG）+ AI 文生图；大字节走内容寻址附件，节点只存引用，双平台无需新增 Rust 命令（**设计，建议**） |
| [plans/2026-08-26-columns-plan.md](plans/2026-08-26-columns-plan.md) | **「分栏」功能方案（飞书式 Columns Block）**：N 列并排/每列独立输入 + 选择栏数（2/3/4）面板；对比两条路线（ElementNode 单编辑器 vs DecoratorNode+嵌套编辑器）。**路线 B（每列独立子编辑器）已落地**：`ColumnsBlockNode`（DecoratorNode，每列一个 EditorState）+ 列内 `/` 插标题/列表/表格/Callout/代码块/分隔线 + 列增删 + 列宽拖拽 + 列内撤销/跨列输入 + `content_text` 并入 + Markdown 导出保留列文本。诚实标注边界：列内块级拖拽/跨列复制、旧 `columns`(ElementNode) → `columnsBlock` 自动迁移**均不做**（风险/成本高、收益低），旧文档保留 `columns`/`column` 注册可读兼容。含数据结构、入口、样式、验收与边界 |
| [plans/2026-08-24-excalidraw-advanced-plan.md](plans/2026-08-24-excalidraw-advanced-plan.md) | **「Excalidraw 绘图高级功能」方案（M23）**：挖掘 Excalidraw 0.17.1 能力（命令式 API/元素编程化/只读/自定义侧栏/命中检测/Frames/导出），规划接入 ShuyoNote——只读嵌入、AI·mermaid 联动、白板导航、检索集成；协同/代码生成诚实标注需后端或 0.18+（**规划，建议**） |
| [plans/2026-08-27-pdf-annotation-plan.md](plans/2026-08-27-pdf-annotation-plan.md) | **「PDF 批注」方案（M24）**：竞品天花板对标（思源=块笔记顶格、MarginNote/LiquidText=思维工作台、Notion=无/Obsidian=靠插件）+ 2026 AI 帮读前沿；差异化定位「批注即块」；按 MVP 切（阶段 1：**双引擎渲染** + 批注 overlay + 内容寻址存储 + 摘录成块进反链/搜索 + 文本层判定/OCR 兜底；阶段 2：写回 PDF/OCR 精确划词；阶段 3：AI 帮读）。**阶段 1（Web v1.59.178 + 桌面 native v1.59.179 + 阅读器重构 v1.59.180）与阶段 3「AI 帮读」（v1.59.181）+「对整篇 PDF 提问」（v1.59.182）已落地**：`pdfRender` + `pdfAnnotation` + `pdf_annotations` 持久化 + `pdfjs-dist@4` 引擎 + `PdfReader`/`PdfAnnotationCanvas`（高亮/画笔/便签/摘录成块含可点击 `pdf://` 回链/文本层精确划词/OCR 兜底）+ 全局批注检索；**桌面 native 引擎（mupdf-sys）已落地（v1.59.179）**；**思源式阅读器（近全屏+左侧目录树+右侧批注侧栏+键盘导航+适配页宽）已落地（v1.59.180）**；**AI 帮读（划选→AI 总结→生成 pdf:// 回链块）已落地（v1.59.181）**；**对整篇 PDF 提问（相关页检索）已落地（v1.59.182）**。阶段 2 待做 |
| [plans/2026-08-28-pdf-render-engine-mupdfjs-vs-pdfjs.md](plans/2026-08-28-pdf-render-engine-mupdfjs-vs-pdfjs.md) | **「Web PDF 渲染引擎：MuPDF.js vs pdf.js」落地文档（M24，方案/待拍板）**：结论=默认保持现状（桌面 native MuPDF + Web pdf.js）；若换只换光栅化，文本层/元数据/注释仍 pdf.js，且**必须先确认 AGPL 合规**（pdf.js=Apache-2.0 宽松 vs MuPDF.js=AGPL-3.0 传染，桌面 `mupdf-sys` 同源也有 AGPL 约束）。结构上 pdf.js 只承担 4 件事且集中于 `pdfjsEngine.ts` 唯一入口（接口已隔离，改一个文件即可）；坐标归一化/文本层/划词/OCR 连带影响 + 性能体积对比 + 回退灰度（三态引擎）+ 迁移步骤（7 步）+ 验收清单（10 项）。**方案，未实装；不触发代码改动** |
| [plans/2026-08-29-pdf-ask-document.md](plans/2026-08-29-pdf-ask-document.md) | **「对整篇 PDF 提问」（M24 阶段 3 延伸）落地文档（已实现，待发布）**：方案 B 相关页检索——提问时段提取整篇文本（`getPageText`，仅字符串）＋ char-bigram Jaccard（`rankRelevantPages`，离线/无向量端点）只挑最相关 ≤5 页喂模型，流式回答＋「依据 N、M 页」，可存成 `pdf://` 回链块。数据流/改动清单/边界（提取缓存、命中近似、长上下文上限、不做跨 PDF/持久 RAG、需 AI 配置）/验收（9 项）。**v1.59.182 已落地** |
| [plans/2026-08-29-pdf-continuous-scroll-plan.md](plans/2026-08-29-pdf-continuous-scroll-plan.md) | **「PDF 连续滚动（虚拟化）」落地文档（方案 B / 已实现，待发布）**：把阅读器从「单页翻页」升级为「整篇纵向连续滚动」——所有页块纵向堆叠，一次可自由滚过整篇；只挂载视口 ± 1 页缓冲的页块（其余页占位不渲染，内存可控）。**批注随页块**（每页仍是自包含 `PdfAnnotationCanvas`，工具条/撤销/选中/批注都在块内）；导航升级（侧栏/目录跳页滚到目标页顶；←/→/↑/↓ 逐页滚动取代「滚动边缘自动翻页」；F 适配页宽）；布局数学抽成纯函数 `pdfLayout.ts`（前缀和 + 视口挂载范围），首屏预取全部页尺寸使滚动轴稳定；修复暗色下透明底 PDF 不可读。**v1.59.187 已落地**；**v1.59.188** 增量：修复缩放迟钝/抖动（页块宽随 `scale` 真实放大 + 缩放后重光栅化）+ 缩放下拉 + 点击 PDF 附件/文件树节点直达阅读器；**v1.59.189** 增量：缩放下拉重构为桌面阅读器式；**v1.59.190** 增量：批注工具栏改为顶部单份固定（工具跨页共享 + 页句柄注册 + 状态条跟当前页） |
| [plans/2026-08-30-pdf-reader-ai-plan.md](plans/2026-08-30-pdf-reader-ai-plan.md) | **「PDF 阅读器 + OCR/AI 增强」落地文档（叠加于 v1.59.190，已落地）**：阅读体验（光标修正/便签钉+内容气泡/按住即拖/双击编辑/控制条陈旧闭包修复）+ 侧栏与定位（标注后右栏刷新/批注定位到视口中央/跳转闪烁框贴合）+ **护眼模式（多档位）** + **OCR 本地识别**（`copy-tesseract-assets.mjs` 本地打包 worker/core；语言包约 30 MB 改为运行时按需下载 + 缓存，**首次使用需联网一次**；修复 `is-url` 相对路径误判走 readCache；`4.0.0_best_int`→完整 `4.0.0`）+ **AI 视觉识别**（`ocrVision.ts`，页图直发多模态模型）+ **AI 一键生成目录（视觉大模型优先）**（`generateOutlineFromVision`）+ **系统朗读**（`speech.ts`，Web Speech）+ 识别结果居中可缩放弹层（朗读/复制/写入便签） |
| [plans/2026-08-30-formula-plan.md](plans/2026-08-30-formula-plan.md) | **「公式」方案（M26）**：正文块级 `$$…$$` + 行内 `$…$` 数学公式，渲染为 KaTeX（懒加载，独立 chunk 不进首屏）。块级 `FormulaNode`（`DecoratorNode`，对齐 Mermaid，`/公式` 插入 + markdown `FORMULA` transformer + 就地编辑）；行内 `InlineFormulaNode`（`TextNode` 子类 + `registerNodeTransform`，保留字面 `$…$` 进 `content_text`）。**阶段 1 块级 + 阶段 2 行内已落地**；边界：`$5`/`$100` 类误判控制、块级/行内 `$$`/`$` 区分、KaTeX `throwOnError:false` 回退源文本 |
| [plans/2026-08-30-formula-recognition-plan.md](plans/2026-08-30-formula-recognition-plan.md) | **「公式图片 / 手写识别」方案（M26 扩展）**：给公式编辑器弹窗加「图片识别」（上传/拖入/粘贴含公式图片 → LaTeX）与「手写识别」（canvas 手写板 → LaTeX）。**复用 `ocrVision.ts` 的 `ocrWithVision`**（视觉大模型，Ollama/OpenAI 兼容，已是独立视觉通道，不新增后端）；识别结果自动回填 textarea、用户可改后再提交（保留人工确认）；付费识别服务（Mathpix/MyScript）不接、不做云端限流；依赖用户已配置视觉模型，未配置/弱模型优雅降级。**已实现**（`formulaVision.ts` + `FormulaHandwritePad`（DPR 跟手手写板）+ `FormulaEditorDialog` (图)/(笔) 入口） |
| [plans/2026-08-27-help-system-plan.md](plans/2026-08-27-help-system-plan.md) | **「帮助系统」方案（M25）**：本地优先/键盘驱动的四层帮助（P0 就地提示+快捷键面板；P1 内置「使用指南」页+新手清单；P2 外部静态站可选）；主张帮助页=可编辑笔记（同源/可搜/可导出）；复用命令面板/斜杠/模板/`shortcuts.ts` 单一来源。**§9 已细化**：`shortcuts.ts` 数据结构 + 权威快捷键清单 + `ShortcutsPanel` 交互细则 + 「使用指南」页块级大纲 + 入口/状态 + 实现顺序（P0→P1）。**P0/P1 已落地（v1.59.177）+ P2「关于」/外链入口已落地**（P1 的**新手清单已于 2026-10-06 由 owner 去掉**，见 [roadmap.md](roadmap.md) 该节；见[项目网站导航方案](plans/2026-08-27-project-website-navigation-plan.md)） |
| [plans/2026-08-27-project-website-navigation-plan.md](plans/2026-08-27-project-website-navigation-plan.md) | **「项目网站导航」方案（M25 P2 细化）**：让用户方便导航到外部项目网站的**利弊权衡 + 决策 + 入口设计**。结论=做成「可发现但克制、绝不阻塞、绝不跟踪」的被动出口；拆分三类外部站点（项目主页/文档站/营销落地页），只承接前两类；落地=「关于」对话框（版本/AGPL-3.0 许可/四干净链接）+「检查更新」+ 帮助页脚注 + **「禁用外部导航」隐私开关**；链接走 `src/lib/links.ts` 单一来源、无 `utm`/埋点；站点自控（仓库 Pages）优先、主页偏透明+文档+下载。**「关于」对话框 + 四链接 + 隐私开关已实装**（外部静态站本身待做） |
| [plans/2026-08-27-auto-update-plan.md](plans/2026-08-27-auto-update-plan.md) | **「自动升级」方案（规划，建议）**：本地优先/离线/自托管/AGPL 下的升级边界——**半自动**（后台 `check()` + 用户点「下载并安装」），**绝不静默强制重启**，离线优雅降级、Web 端禁用。技术走 Tauri 2 官方 `tauri-plugin-updater`（签名 `tauri signer` + 更新清单 `latest.json` + `createUpdaterArtifacts` `.sig` + 稳定 HTTPS 端点）。**真正的成本在签名 + 更新清单的发布管线**（手工，接入现有提版流程）；分阶段：阶段 1 先做「检查更新」检测入口（不依赖完整签名）、阶段 2 完整应用内下载安装、阶段 3 增量/通道/自托管。**规划，未实装** |
| [plans/2026-08-27-pdf-annotation-acceptance.md](plans/2026-08-27-pdf-annotation-acceptance.md) | **PDF 批注 · 手动验收清单（M24 阶段 1）**：入口/渲染/批注（高亮·画笔·便签·选择/删除/编辑/复制引用）/文本层降级/持久化/批注即块（摘录成块→当前页/新页 + 回链跳转）/异常边界 + 自动化门禁（`tsc`/`smoke` 283/`build`/`cargo test` 32）。**真机在浏览器/桌面上逐条勾选** |
| [plans/2026-08-27-update-ocr-acceptance.md](plans/2026-08-27-update-ocr-acceptance.md) | **自动升级 / OCR · 手动验收清单（v1.59.178）**：自动升级（About 检查更新：离线降级/已是最新/有新版本 + 桌面更新器接线 + 发布管线前置）+ OCR 兜底（无文本层扫描件「OCR 识别本页」→ 识别结果面板）+ 精确划词 + 已知边界（签名发布/离线 langPath/OCR 文本未接划词）。**真机逐条勾选** |
| [plans/2026-08-30-md-in-app-open-plan.md](plans/2026-08-30-md-in-app-open-plan.md) | **「文件夹内 MD 文档直接应用内打开」利弊分析**：现状（`.md` 走 text/ 分支提示外部打开）+ 利（闭环/一致/可进知识体系/成本低）+ 弊（看 vs 转的角色歧义/文件页面界限/编辑语义/md 多样性/大文件）+ 建议（**应用内只读渲染 + 明显「转为笔记」按钮**，不默认自动转页面）+ 待拍板 + 结论（**已按建议实现**，见[md 预览实现](plans/2026-08-30-md-preview-plan.md)） |
| [plans/2026-08-30-md-preview-plan.md](plans/2026-08-30-md-preview-plan.md) | **「MD 应用内预览」实现记录（已实现，叠加于 v1.63.0）**：点侧边栏/文件夹内 `.md` 文件名 → 应用内只读预览（铺满主内容区、不遮侧边栏）+「转为笔记」；`mermaid` 代码块渲染为图、随明/暗主题自适应、切换主题即时刷新；弹窗层级提升、打开页面自动关闭预览。含共享 store / App 级弹窗（body portal）/ offscreen md→JSON / mdToHtml mermaid 块 / mermaid 主题响应式 / 请求端接入 / 关键坑（flex 子项、属性转义、源码保留、z-index）与验收 |
| [plans/2026-08-30-team-edition-account-space-plan.md](plans/2026-08-30-team-edition-account-space-plan.md) | **团队版 M27.1 · 客户端（账号 / 空间绑定）实现方案**（[x] 客户端核心已落地 2026-09-01）：`team_*` 命令（register · login · logout · list/create space · list/invite/set-role/remove member）＋ SyncPanel 登录 / 注册 / 空间绑定 / 成员管理 UI；**仅桌面**（Web driver 一律抛「Web 版不支持团队版」）。⚠️ 文内自注两处已过时。姊妹篇《团队版总方案》**暂未公开** |
| [plans/2026-09-01-structural-backlog-plan.md](plans/2026-09-01-structural-backlog-plan.md) | **「安全加固后的结构性改进」立项**（2026-09-01，**三项均达成**）：(1) markdown round-trip 单测（Lexical 无头测试，88 断言全绿）；(2) web.ts 命令契约层（`CommandMap` 类型 + api.ts invoke 编译期校验 + check-web-commands 纳入 build）；(3) 服务端单 Mutex 并发瓶颈（push 单事务 + 读写分离 + 只读连接池，见 shuyonote-sync-server）。 |
| [plans/2026-09-05-desktop-product-polish-plan.md](plans/2026-09-05-desktop-product-polish-plan.md) | **「桌面端产品打磨计划」（规划）**：依据内部产品评价（**已移出公开仓库**，见私有 shuyonote-sync-server），**桌面是主线**。四根柱子——(1) 同步地基（一致性整改 + 跨设备回归脚本 + 自托管 SYNC 文档）、(2) 数据安全（一键备份/恢复 + 回收站兜底 + 整空间导出）、(3) 桌面体验打磨（z-index 统一 + 空/加载/错误态 + 编辑器/数据库打磨）、(4) 交付/产品化（自动升级 + 关于/许可证 + 发布节奏收紧）；含优先级 P0–P3、验收与交付物；**最小可交付三件事 = 同步一致性 + 备份/恢复 + 自动升级** |
| [plans/2026-09-16-sm-crypto-and-pdfium-plan.md](plans/2026-09-16-sm-crypto-and-pdfium-plan.md) | **「国密（SM 系列）支持 + PDFium 替换 MuPDF」方案（待拍板，未实装）**：面向有国密/许可合规要求的政企交付。**两个前置**决定是否开工——① 客户要哪一档国密（档 1 密钥管理 ≈3 人日 / 档 2 外发数据 ≈3–5 人日 / 档 3 全链路含库级密文 ≈2–4 周，因 **SQLCipher 不支持 SM4**）；② 要的是"用国密算法"还是"**通过认证的密码产品**"（后者自研不满足）。**关键发现**：密文格式**没有版本号**（`crypto.rs:28,61` 的裸 `nonce‖ct`）⇒ 换算法前必须先做格式版本化，否则老数据无法双读；**附件内容寻址的 SHA-256 不能换**（`attachments.rs:291`，换了等于全库改名 + 同步标识失效）；Web 版无静置加密（`web.ts:2916`）⇒ 国密只需覆盖桌面 + 导出/同步载荷。PDFium 侧：**只在做闭源商业授权版时才换**（客户端已是 AGPL-3.0，与 MuPDF 同系、本来就兼容），且 native 仅做光栅化 ⇒ **不碰坐标、不碰前端契约**，≈3–5 人日 + 多平台打包。含分工（文件零重叠，`Cargo.toml` 串行）、验收、风险与待拍板 5 项 |
| [plans/2026-09-16-sm-crypto-full-plan.md](plans/2026-09-16-sm-crypto-full-plan.md) | **「国密全链路」落地方案（档 3 ＋ 国密传输，已拍板）**：四层全换（口令派生 / 应用层 AEAD / **库级静置密文** / 传输层）。**库级是核心难点**——已核实 SQLCipher 的 `cipher_hmac_algorithm`、`cipher_kdf_algorithm` 可 PRAGMA 切，但**没有 `cipher_algorithm`**（`libsqlite3-sys-0.38.2/sqlcipher/sqlite3.c` L112162-112364）⇒ **页加密算法由编译期 provider 决定、运行期切不了**，档 3 必须新增 provider；推荐 **SQLCipher ＋ Tongsuo（OpenSSL 分支，原生带 SM2/SM3/SM4）＋ 薄 provider**（与现有 vendored-openssl 构建链同源）。传输层给出三条现实路径（**甲方国密网关 / 应用层端到端国密 / 真做 GM/T 0024**）并说明 Rust 生态基本无成熟国密 TLS。含 P0–P5 任务表（**P0 密文格式版本化 1 人日、与档位无关，建议立刻做**）、验收、风险、3 项待确认 |
| [plans/2026-09-16-pdfium-engine-plan.md](plans/2026-09-16-pdfium-engine-plan.md) | **「PDFium 替换 MuPDF（桌面光栅化）」落地方案（已开工）**：**Spike 已通过**——`pdfium-render v0.9.4` 在 `x86_64-pc-windows-msvc` 编译成功（13.5s），它用**预生成绑定 ＋ `libloading`**、**构建期不跑 bindgen** ⇒ 当年 `mupdf` 高层 crate 的 MSVC `max_align_t` 坑不会重演；crate 把支持的 PDFium 钉在 **build 7881**（`pdfium_7881` feature）。范围**只换光栅化**（`PdfReader.tsx:122` 桌面取页位图；坐标/文本层仍走 pdf.js）⇒ **不碰坐标、不碰前端契约**，`parseNativePageResponse` 零改动。含 P0–P5 任务表（**P0 拿到并固定 `pdfium.dll` 7881 + 校验和**）、实现要点（BGRA→RGBA 本侧转换、缓冲自管⇒stride 问题消失、全局 init+锁 1:1 搬迁、缓冲区生命周期与 MuPDF 同一个坑）、验收、供应链与风险 |
| [plans/2026-09-17-sm-crypto-tradeoff.md](plans/2026-09-17-sm-crypto-tradeoff.md) | **「国密方案 vs 原方案」利弊与跨平台影响（决策补充）**：给「换国密」这笔账一个可引用的对比。**利**=合规准入（等保/密评门槛，**唯一硬收益**）＋叙事差异化＋Tongsuo 与现有 vendored-openssl **同源**（是多一条构建路径 vs 不是，这条削掉一部分弊）；**弊**=① **KDF 降级**（Argon2id 内存硬化 → PBKDF2-HMAC-SM3，**国密无内存硬化对应物**）② **nonce 24B → 12B**、SM4 密钥 **128 位**（管理更严）③ **自维护 provider 是长期责任**（不是一次性成本）④ 若甲方改口要「认证产品」则自研全白做 ⑤ 软件 SM4 无 AES-NI 级加速、热路径需实测。**最该谈的**=**档 2（≈3–5 人日）vs 档 3（≈8–13 人日）**——档 3 的增量只有一句口径、代价却是最贵的 P3。**跨平台**：构建面**四条链各编 Tongsuo**（Windows MSVC 与 Android NDK 的 **Perl** 是硬坑；桌面自己挑加密后端（**macOS 实际编译成 CommonCrypto，而它只有 AES**）、只有 Android 用 vendored，`Cargo.toml:25` vs `:111`）；数据面**不存在「部分设备升级」**（解密端必须会 SM4，而协议里**没有任何算法标识**，`security.rs:473-476`）；**路径 3（TLCP）会额外伤跨平台**（Android `tls_android.rs` 的 `rustls-platform-verifier` 要重做、服务端换 Tongsuo Nginx）⇒ **已定（2026-09-17）：先走路径 2、路径 3 暂缓**。含最小风险四条做法（算法随空间记录 / 老端明确拒绝 / 保留双读 / 默认关按空间开）与归属决定（**已定 2026-09-17：国密代码进开源主干**——CLA 支持双许可、Tongsuo 为 Apache-2.0 故许可面不变；连带**主干要有常开国密 CI job**、Tongsuo 按 `fetch-pdfium.mjs` 套路钉版本＋校验和、**默认算法仍 v1**；**构建门控已定：feature 门控 ＋ 一条常开国密 CI job**） |
| [plans/2026-09-05-sync-consistency-remediation-plan.md](plans/2026-09-05-sync-consistency-remediation-plan.md) | **「同步一致性整改 + 跨设备回归脚本」可执行方案（P0 地基）**：现状盘点（device_seq 全 0 / FNV vs SHA-256 / `.part` / 增量指针 / 幂等）；按文件/接口的具体整改（桌面 sync.rs、web web.ts、服务端 sync.rs）；`scripts/sync-regression.mjs` 两设备互改收敛 + 无 400/413 + 哈希一致 + 幂等 + 增量的回归断言；新增/改动文件清单、验收清单、最小交付物（整改 + 回归脚本 + docs/SYNC.md） |
| [plans/2026-09-06-email-aggregate-plan.md](plans/2026-09-06-email-aggregate-plan.md) | **「聚合邮箱（邮件即笔记）」落地文档（[x] 已实现 v1.83.0；桌面版功能，移动端不提供）**：多账号 IMAP 聚合收件箱 + 一键转笔记/任务（capture-first）；范围界定（做/不做）、技术可行性、P0–P2 里程碑、验收清单、风险与决策点（OAuth 门槛/凭据安全/性能/范围失控）、文件级改动清单。**进展与实装详见 [多账号聚合收件流](plans/2026-09-07-email-multi-account-aggregation.md)；商业化/OAuth 凭据/服务端设想等敏感部分见私有 shuyonote-sync-server 仓库 `docs/email-aggregate-monetization.md`** |
| [plans/2026-09-07-email-multi-account-aggregation.md](plans/2026-09-07-email-multi-account-aggregation.md) | **「多账号聚合收件流」实现与交接（[x] 已落地 v1.83.0，方案 B 后端聚合）**：`email_fetch_all`（多账号合并/时间降序/分页/`date_from`+`date_to` 日期区间/`accounts` 筛选）+ `email_fetch_all_months`（聚合各账号含邮件月份）+ `email_test_connection`（IMAP 登录+选 INBOX+可选 SMTP 认证，不发信）；`smtp.rs` 抽 `connect_and_auth`/`verify`。前端：`EmailPanel` 账号「多选下拉」筛选、独立账号列、三级工具栏收纳、AI 总结弹窗、存为笔记先写属性再跳转、转发收件人聚焦修复、邮件 `Date` 解析兼容 QQ 等格式、按月直达（全量拉取后按邮件自身时区年月后端过滤）。**含第 1–4 步交付 commit、聚合视图按 `meta.account` 的 `accountFor` 账号定位、`emailKey` 防 uid 相撞、未读汇总与聚合月份直达等关键点** |
| [plans/2026-09-07-block-selection-plan.md](plans/2026-09-07-block-selection-plan.md) | **「块操作 / 块多选体系」（[x] 已落地 v1.84.0）**：设计原则=**文字选中优先**，块操作只认独立触发区——**A** 沟槽 `⋮⋮` 手柄（单击弹「块操作」菜单/Shift 连续多选/拖动排序）、**B** 显式多选模式（`Mod+Shift+M` 逐个点块加入/移出）、**C** 页面空白/空块框选；判别标准 `isSafeMarqueeTarget`（文本节点或含文字块→文字选择，否则框选）；记录与文本手势冲突的右键菜单/正文橡皮筋的移除、格式工具条修复、`$deepCloneBlock` 修复块复制；含文件清单与边界 |
| [plans/2026-09-10-plugin-distribution-strategy.md](plans/2026-09-10-plugin-distribution-strategy.md) | **插件分发策略（M11.11 前置细化，规划）**：把「插件市场」从**平台工程**降级为**协议 + 索引**——结论=**市场解决「发现」，我们缺「供给」**，所以**先做供给、市场最后做，空商店比没有商店更伤**。「依托社区」的正确姿势=**社区当索引宿主（托一份 `plugin-index.json` + 开一个讨论分类），不当市场后端**（省得下身份/讨论，省不下代码审查/元数据/文件托管与滥用处置）。含：`plugin-index.json` 字段规范（`apiVersion`/`minAppVersion`/`permissions[].reason`/`sha256`/`size`/`runtime`/`license`/`discussionUrl`）+ **分级信任**（索引签名→publisher 签名→审查评分）+ 多源订阅与**撤回两级（含离线撤回列表）** + **与既有 `latest.json` + minisign 设施对照（复用而非新造，边际成本≈0）**；**贡献阶梯**（模板→主题→**声明式配方**→逻辑插件→UI 插件，前三级是惰性数据、**今天就能安全开放**，把社区贡献与 M11.13 安全闸门解耦）；**一方先行**（官方先写 3–5 个「只有用插件 API 才做得出来」的插件，兼作 API 实测/示例/模板/招募样板，并撬开「≥3 真实第三方插件」闸门）；**与「绝不跟踪」对齐**（允许/禁止清单：禁下载计数、埋点热门、应用内评分、竞价推荐位；评价走社区帖子）；**社区上线当天可执行清单**；M11.11 细分为 **a 索引协议+zip/URL 安装 → b 治理与信任 → c 应用内市场 UI（最后做）**；红线=**官方插件无特权旁路**（同一 manifest/权限/API） |
| [plans/2026-09-10-plugin-host-isolation-plan.md](plans/2026-09-10-plugin-host-isolation-plan.md) | **插件宿主子进程化 + OS 级资源限制（M11.13）方案（规划，待拍板）**：把 Boa 挪进独立子进程，宿主成为**纯解释器**——不碰数据库、不拿解密密钥、没有任何路径（**今天插件的密钥与不可信代码同进程**，这是本文最要紧的发现，它决定了「能力全部 RPC 回父进程」这条边界）；超时与取消从「放弃等待」变成**真的杀进程**（顺带关掉 M11.5 遗留的线程空转）；OS 级内存/CPU 上限（Linux rlimit / Windows Job Object / 三平台统一 RSS 看门狗 + 峰值进审计）；IPC 用同二进制 re-exec（不新增二进制，打包签名不用改）；一次性执行不变式、写中介、权限逐次校验、审计全部保号；含 4 阶段迁移（约 9–10 天）、三条验收的自动化测法、现有 165 个测试怎么重排、6 个待拍板问题 |
| [plans/2026-09-10-plugin-evolution-plan.md](plans/2026-09-10-plugin-evolution-plan.md) | **插件体系进化方案（M11 重基线，规划）**：把 M11 的「磁盘命令插件」从能跑推进到能长生态。**定位=做第一不做更大**——做**第一个「有权限模型 + 作用在端到端加密、可自托管数据上」的可信插件体系**（Figma 有权限但数据在云、VS Code 不在其问题域、**Obsidian 官方承认做不到权限限制**；没人把「插件+权限+E2EE+自托管」凑齐）。含：判据（用户敢装 / 碰不到加密边界之外 / 有人愿意写 / 不返工）与**分轴预期刻度**（权限/沙箱/声明式/加密边界/ABI 对齐或超出；隔离强度分两段闭合；DX 结构性低于顶级；治理与生态规模低于顶级）；**资源与故障隔离矩阵（§3.11，已核实源码）**——Boa 无分配预算 API（0.21.1 与最新 0.22.0 皆无，上游 issue 不涉内存）、`handle_alloc_error` 在 stable Rust 下是 abort 且可定制钩子为 nightly-only → **进程内正解是"超预算就 panic 让它 unwind"**（返回 null 反而确定性弄死应用），段错误/UB/OS 级账目留 M11.13；**权限 × 加密边界**（空间级能力只作用于活动空间、锁定空间返回 `space_locked` 且不隐式解锁、插件数据按 scope 落库——space 级进空间库随 SQLCipher 加密）；**审计与可见性**（权限使用审计轨迹 + 错误码表）；里程碑（M11.5 时限/资源上限/故障可见性 → M11.6 ABI v1 + 能力注册表单一事实源 + 带 `reason` 的权限声明 + **类型包** + **CLI/热重载前移** → M11.7 能力扩容并与 AI 语义工具层合并 → M11.8 触发面/事件 → M11.9 声明式无代码插件 →（闸门）M11.10 沙盒 UI / M11.11 分发治理；**M11.13 隔离强度（宿主子进程化 + OS 级资源限制）已判定必有，为 M11.11 分发硬前置**）；9 项**不可逆决策**与可延后决策清单；**弯路清单**（语言特性黑名单、插件进 renderer、能力广度军备竞赛、插件数据出加密边界、双重能力实现、常驻实例、用"对齐顶级实践"当验收标准、把内存缺口含糊掉等） |
| [plans/2026-09-15-pages-tag-deploy-plan.md](plans/2026-09-15-pages-tag-deploy-plan.md) | **GitHub Pages 改为随 tag 发布 + 两个 Web 入口「构建身份」对齐（规划，未实施）**：起因是 **2026-09-15 发 v1.91.2 时的实测**——线上两个 Web 入口**都在跑 tag 之后 9 个提交的未发布代码**（含未发布的 `feat(sync)` K2），而 `pnpm check:web-deploy` **全绿**。判据全部实测：Pages 最近部署 `f173052d`（#95）、`main` 领先 tag 9 个提交、**两个入口都含 tag 里不存在的 `issue-device-key`**（tag 侧 `git grep` = 0）、两入口 26 个文件逐字节相同（**是巧合不是保证**：主站手动部署戳 16:06:50 晚于 K2 落地 16:01:03）。**根因三层**：① 入口绑 `main` 而非绑发布（`pages.yml:6-9`）；② 产物只带版本号、**无构建身份**（`version.json` 只有 `{"version"}`）⇒ `check:web-deploy` 只能比版本字符串，**跑未发布代码时必然通过**；③ 手动入口构建的是**工作区**而非某个 ref（多会话并发是常态）。**推荐 A+C**：A=Pages 只在打 `v*` tag 时部署（环境策略加 `{name:"v*",type:"tag"}`、最后删 `main` 策略；实测 `build_type:"workflow"` 故支持 tag 策略）；C=给 `version.json` 加 `commit`/`builtAt` 并把 `check:web-deploy` 升级为**身份比对**（含**部署侧全量清单**以覆盖懒加载分块，tag 不存在时**计入失败而非静默跳过**）+ 手动部署前的**一行断言**。含 A-1～A-4 / C-1～C-4 逐步判据、10 条验收、边界（不改 `ci.yml`／不做 main 预览站／不动环境策略其它设置）、**待授权项**（改环境分支策略是安全面变化，按 `RELEASING.md:302-303` 须显式授权）；另记录遗留观察：`pages/builds` API 在 `build_type: workflow` 下**返回 404/空是正常的**，查 Pages 部署史须走 Actions runs |
| [plans/2026-09-15-attachment-sync-scope-plan.md](plans/2026-09-15-attachment-sync-scope-plan.md) | **附件同步「范围与刹车」方案（手机端 × 海量视频空间，规划，未实施）**：起因是一句追问——"手机被设置和**海量视频空间**同步，结果如何？"。**代码级取证结论：当前附件同步的语义 = 把整个空间在设备上做一份完整副本**（`sync.rs:1496` 的双向全集差集：`:1529` 拉远端全部哈希 → `:1572` 全部上传、`:1631-1690` 全部下载），**不是"按需取用"**，且 `docs/SYNC.md:34` 已把它写成文档 ⇒ **有意设计**；而这条语义**默认了桌面环境**（盘大 / 常插电 / 内存宽裕 / 用户坐在机器前），换到手机上**同时缺三样刹车**：**无大小与磁盘余量检查**（`:1631-1690` 循环体只有哈希校验与"本地已有则跳过"）、**无网络闸门**（`useAutoSync.ts:5,37,26` 间隔 5 分钟 + 启动 3 秒 + `App.tsx:618` 无条件调用）、**无"未下载"状态**。三条真正会伤用户的：① 填满设备（**同分区的 SQLite 也受牵连**）② **加密开启时每个文件下完整块读进内存**（`:1670-1676`）⇒ 手机上很可能**先 OOM 而非先满盘**，且 `:1657-1666` 存在**明文落盘窗口** ③ 后台静默拉视频。**外加一个地基问题**：`useSyncStatus` 的 `end()` **只在 Web 侧被调用**（`web.ts:2555,2558`），而 `SyncPanel.tsx:214` 调了 `begin()` 却**全仓无配对 `end()`** ⇒ 桌面/安卓手动同步后永远停在"正在同步…"；且**附件进度只在 Web 上报**（`web.ts:920,962`；`src-tauri/src` 零命中）⇒ 用户完全看不见。**方案分档**：**P0 修文档口径**（三处说"Web 不支持同步"与代码相反——`MOBILE.md:18` / `App.css:1221` / 社区仓核对表 #40，而 `web.ts:2429,2541,896` **确有实现**，`SyncPanel.tsx:502` 那句才准）、**P1 补结束态 + 进度**（**照抄现成范式**：`workspace_io.rs:36-49` 的 `emit(phase,done,total,bytes,message)`、`attachments.rs:539-549` 的进度回调；⚠️ `useSyncStream.ts` 是 **Web 专属 SSE**、不是桌面通道）、**P2 边流边加密**（**须先确认 `security.rs` 的格式**，否则不做"看起来流式"的假优化）、**P3 预算刹车**（余量下限 + 本次总量上限，**优雅停止并报告**，按内容寻址故**幂等可续**；顺带修 `:1660` 与 `:1646` 的错误处理不对称）、**P4 大附件不自动下载 + 「未下载」状态**（第二批；动工前须答清读路径 / 孤儿清理等四个问题）、**P5 网络闸门**（`src-tauri` 全仓**无网络类型能力**，需新依赖，可行性未评估）、**P6 按需取字节 / 每空间开关**（待拍板）。含 10 条验收、边界（**不改"会拉附件"的语义**、**不动服务端 2 TB 默认上限**）、**6 条未验证清单**（首先声明"未在真机跑过大文件同步"）、5 项待拍板；另记两条边界：服务端请求体上限**默认 2 TB**（私有仓 `main.rs:68-70`）、客户端"legacy 全局附件"分支**实际不可达**（`sync.rs:1508-1512` 被 `:1376`/`:1420` 挡住）。**2026-09-15 补**：① **修正「四条路径同病」这个说法**——只有**导出 / 另存为是无条件**的整块读（`attachments.rs:378`，与是否加密无关），导入 / 上传 / 下载**只在用户开了静态加密时**才整块读（§2.6（2）已加"触发条件"列）⇒ **默认配置下的主要风险是"填满设备"，不是 OOM**；② **新增 §4.1 执行批次**：**第一批现在就做**＝B1 口径修正 / B2 补 `end()` / **B3＝P2a** 导出改真流式 / B4 先实测重复行（**四件都不改同步语义**），**第二批（Android 上架前必做）**＝C1 预算刹车 + C2 网络闸门；**P4 建议不做**（用「每空间开关」替代）、**P6 下一轮**、**P2b 先真机实测再决定动不动加密格式**；③ 待拍板**从 7 条收敛为 2 条** |
| [plans/2026-09-15-attachment-on-demand-plan.md](plans/2026-09-15-attachment-on-demand-plan.md) | **附件同步「按需取字节」立项（P6）+ 第一步「每空间开关」施工单（已立项，未实施）**：2026-09-15 发布者裁定立项，按上游方案 §九 的建议**先只做"每空间开关"那一半**（成本低、立刻可用、不引入"未下载"状态）。**立项时核实到一个把范围显著收窄的事实**：`attachments.rs:434-436` 的注释原文写着「找不到文件时说清是『**文件不在盘上**』——这一条最常见的成因是外部把文件删了/移走了，**而数据库里那行还在**」⇒ **「行有、字节没有」已经是代码预期的状态**，所以"只同步元数据、字节按需" **= 把 `sync_attachments` 的第 3/4 步（上传与下载）关掉**，**不需要新数据库状态、不需要数据模型改动、不需要协议改动**（元数据经 `changes` 的 `attachment` 实体同步——写入 `attachments.rs:587-588`、应用 `sync.rs:1297-1313`；字节只由 `sync_attachments`（`sync.rs:1531-1690`）管）。**阶段**：P6.1 每空间开关（本次交付）→ P6.2「未下载」UX → P6.3 按需取字节（**把下载循环抽成 `download_one_attachment(hash)` 复用，不许复制第二份实现**）→ P6.4 阈值/白名单。**施工单已精确到文件**：`db.rs:324-332` 建表 + 迁移（照 `:492-499` 的 `pragma_table_info` 守卫写法）、`sync.rs:319-330` 结构体与 `PROFILE_COLS`（**必须追加在最后**，否则 `row_to_profile` 下标全要改）、⚠️ **`:403-411` 的 `set_profile_field` 把 `field` 格式化进 SQL**（今天靠注释声明"只传常量"⇒ 加字段必须同步纳入白名单，建议改成显式 allowlist）、`sync.rs:1496+` 早退、`commands.ts:69/353`、`web.ts:646/653/2540/896` 同构、`SyncPanel.tsx` 开关、`sync-regression.mjs` 断言。**6 条待拍板的设计决定**，关键两条：**只控字节不控元数据**（元数据照同步 ⇒ 对端看得见但打不开，比"文件消失"更可解释）、**关掉后不上传且可见地提示"未上传 N 个"**（静默不上传会让人以为已同步）。明确：**P4 被本立项替代**、与 C1 预算刹车**互补不替代**、**P6.1 不构成 Android 上架门槛**（C1 才是）。含 7 条验收、边界（**不删**已下载字节／**不引入**"未下载"状态／不改服务端／不复制下载实现）与动手前必须先验 3 条——其中**第 1 条「除 `sync_attachments` 外还有谁在拉附件字节」已于 2026-09-15 排查完毕，答案是"没有"**：三步穷举（Rust `/attachments` URL 构造点 5 处、`reqwest::Client::new()` 53 处、`blobStore.put` 9 处逐个归类；`attachmentByteDownload` 只有 1 个调用点）⇒ **客户端取字节只有 `sync_attachments` / `syncAttachments` 一条路**，且 SSE 通道只是触发同步、不携带字节 ⇒ **开关只需在这两处早退即可"关干净"**。⚠️ **前置依赖：上游第一批的 B2（补 `useSyncStatus.end()`）必须先做**——P6.1 要求"中途关掉开关 ⇒ 面板报告*因开关关闭而停止*"，而**没有结束态就没有地方显示停止原因**（现状是永远停在"正在同步…"，与 B2 是同一个缺口）⇒ **顺序 B2 → P6.1，不能并行**；为此立项书 §四 专设了**步骤 0**、§八 关系表也记了这条 |
| [plans/2026-09-17-knowledge-base-ai-coverage-plan.md](plans/2026-09-17-knowledge-base-ai-coverage-plan.md) | **「全库 AI 覆盖」方案（P1 大部分 + P2 前半已在 `dev` 落地；**进度总账见方案 §8.0**）**：起因是用户提问「**如何把存入 ShuyoNote 的一切**（页面附件、绘图块、公式、文件夹里的各类文档/图片/视频）都纳入 AI 分析」。**诊断结论：AI 与全文检索唯一能看到的字段是 `content_text`，而它是"页面正文的纯文本镜像"**（为搜索/反链/导出设计，不是为多模态设计）⇒ 文字类基本已覆盖，**图片 / 视频 / 附件文档 / 数据库块完全看不见**——恰好是要补的那一半。**逐块取证**：公式 ✅（`FormulaNode.tsx:3` LaTeX 源码入库）、Mermaid ✅（`MermaidNode.tsx:69`）、绘图 ⚠️**只有图上文字标签**（`DrawingNode.tsx:125`「scene text … its labels」）、页面链接 ✅ 字面 `[[标题]]`、PDF ⚠️只有「摘录 + `pdf://` 引用串」（`pdfAnnotation.ts:170`）、**图片/视频/附件引用 ❌**（三者皆 `DecoratorNode` 且**未覆写 `getTextContent`** ⇒ 默认空）、**数据库块 ❌**（`DatabaseView.tsx:842` 直接写 `content_text: ""`）；**应用自己的自述**见 `App.tsx:93`（"a page with only an image/embed/table has empty `content_text` but does contain content"）。**破局点＝不为每种模态新增 AI 工具**（现有 7 个，会爆炸；本地小模型在工具选择上不可靠），**而是把多模态降维成文本、汇进同一层可检索面**，让现有「搜索→读取→总结」自动覆盖。**三条可复用资产**：**VLM 通道已存在**（`src/lib/ai/ocrVision.ts`，其注释原文即"对中文/复杂/低清扫描件远优于 tesseract"）、pdfium/mupdf 文本层、tesseract 离线兜底。**最要紧的一步是存储决策**：派生文本进**独立 sidecar 表**（`attachment_text` / `chunks` / `chunk_embeddings`，含 DDL），**不回写 `content_text`**（否则污染正文与 FTS、并让 6000 字截断更早发生），且**只读、可重建、不进同步/备份/导出**（对齐「能重建的绝不是事实源」）。**索引层四处必改**：`EMBED_TEXT_CAP = 500`（`semanticEmbed.ts:144` / `search.rs` 同值）⇒ **分块嵌入**；`pages.get` **硬截 6000 字**且无翻页（`capabilities/frontend.ts:69`）⇒ 支持 `offset`/`limit`；检索**页级 ⇒ 块级**（附 `loc` 回链）；新增 `files.read` / `files.search`（走 `capabilities.json` 的 `ai:true` ＋ `check-capabilities.mjs` 门禁）。**分步**：**P1 抽取 + 派生表 + 接进现有检索与工具**（一次性补上缺失的一半，**不改 AI 工具集形态**，投产比最高）→ **P2 分块 + 块级嵌入 + 混合检索**（**地基**：现"每页只索引前 500 字"等于只索引封面，50 页制度靠语义找不到第 37 条）→ **P3 视频/音频/数据库块/绘图结构** → **P4 map-reduce + 强制引用**；**顺序不可颠倒**（跳过 P1/P2 直接做 P4 只会产出没有依据的漂亮话）。含抽取矩阵（**图片必须分两档**：全量 OCR 建索引 ＋ VLM 只跑候选/关键图，否则成本失控）、利弊诚实标注（**本机 6GB 显存放不下「文本模型＋嵌入＋VLM」三件常驻 ⇒ 抽取必须排队错峰，属架构约束而非可优化项**；抽取必然有损 ⇒ 必须带引用，并声明"以原件为准"）、红线（**不新增任意文件系统访问**——只抽**已导入的附件**，**不遍历用户磁盘**；外部网盘索引属另一方向须另起方案）、9 条验收、**§12 分工与协作纪律（三台机器）**：**Windows 跑不了 `cargo test`**（`0xc0000139`，出处 `sm-crypto-full-plan.md:294`）⇒ **Rust 侧改动必须由 AMD 或 Mac 复核，否则 P1 无法闭环验收（硬需求，不是"人多力量大"）**；可并行只有**两条轴**——**格式抽取器分家**（纯函数零重叠，但**接口必须先冻结**，否则三份实现合不起来）与**平台同构**（`check-web-commands.mjs` 三向门禁兜底，`files.read`/`files.search` **必须写两遍**）；**集成 + 检索链路（`db.rs`/`search.rs`/`web.ts`/`capabilities.json`）是唯一串行点、一间独占**；**P2 不分家**（耦合最紧的地基，等 P1 合了再议）；纪律抄既有两条——**禁止 `git add -A`**（并发会话，**曾误提交他人 WIP**）、**"编过了"≠"测过了"**、分家后**三份实现共用同一组夹具**。6 项待拍板（新增第 6 项：**三台机器 GPU/显存规格**——决定"全库抽取"这项算力劳动放哪台跑，属部署决策而非分工偏好） |
| [plans/2026-09-17-ai-coverage-handoff-patches.md](plans/2026-09-17-ai-coverage-handoff-patches.md) | **「全库 AI 覆盖」被"本机不能自验"卡住的三项 · 可套用补丁草案（交接件）**：上一条方案的配套件。Windows 跑不了 `cargo test`，于是 `pages.get` 分页 / `files.read`+`files.search` / `db.rs` 派生表这三项**不该由它做**；此前每次都要重新解释一遍"为什么绕开"，说明缺的是**交接件**而不是决心。含**三条实测事实**（① 注册表 22/22 条能力**全部**声明 `"rust": "cap_xxx"` 实现函数 ⇒ 加能力不可能纯 TS（⚠️ **2026-09-23 起有例外**：`coverage.report` 刻意 `host: "frontend"`、没有 Rust 实现 —— 因为它要读 TS 侧的抽取器注册表，两条实现会漂，见方案 §15.11）；② **新增一条能力要动 6 处**，门禁原文附在文件里；③ 给既有能力**加参数**只让 4 个 TS/文档生成物变化、**`capabilities_gen.rs` 不在其中**，但门禁仍报"声明了参数 offset，但 dispatch 里根本没读它" ⇒ **仍要改 Rust**；那个 dispatch 就是 `plugins.rs` 的 `let out = match cap.id {`，锚点在 `check-capabilities.mjs:162`）、四份草案（`db.rs` 前置 → `files.read`/`files.search`；`pages.get` 分页可独立）、以及一张**"我验证到什么程度 / 不能验什么"**的表（Rust 能否编过：不能；`plugins.rs` 里 `arg_*` 的准确名：只从门禁脚本注释得知）。核心口径：`files.read` **必须带覆盖度**，否则"我没抽到"会被读成"文件里没有"——与 §15.10 防的是同一件事 |
| [plans/2026-09-08-attachment-hash-bucket.md](plans/2026-09-08-attachment-hash-bucket.md) | **附件哈希前缀分桶**：附件存储从「单目录平铺 `attachments/<hash>.<ext>`」改为「按 sha256 前 2 字符分桶」，避免单目录文件过多带来的目录性能问题 |
| [plans/2026-09-09-sync-seq-lww.md](plans/2026-09-09-sync-seq-lww.md) | **同步 LWW 改为服务端 `seq` 基准（根治时钟漂移）**：把 LWW 键从「各设备本地时钟 `updated_at`」改成「服务端单调 `seq`」，时钟漂移不再导致整页覆盖丢改动 |
| [plans/2026-09-11-app-community-interactions.md](plans/2026-09-11-app-community-interactions.md) | **ShuyoNote × 数友社区：互动方案**（优先级 + 分阶段）——**方案，未实施**，本轮只有文档、无代码改动 |
| [plans/2026-09-17-three-track-progress.md](plans/2026-09-17-three-track-progress.md) | **三线整体进展（国密 / PDF / AI）**：**进度口径**（不是方案、不改任何设计），用途是让 Windows / AMD / Mac 三方看到同一份现状 |
| [plans/2026-09-18-crdt-block-id-ownership.md](plans/2026-09-18-crdt-block-id-ownership.md) | **块 ID 归属（已拍：方案 (a)）**：`blockId` 改成**声明的节点属性**；实测「同 type 子类化内建节点」在 Lexical 0.50 抛错 ⇒ 采用**新 type 自有节点**，并用「内存/CRDT 用新形态、落盘/同步用老形态」的双形态保住旧版本兼容；含四步分步计划与**接线点清单** |
| [plans/2026-09-18-crdt-full-migration-plan.md](plans/2026-09-18-crdt-full-migration-plan.md) | **同页并发 → 全量 CRDT（路线 C）冲刺计划**：现状（页级 LWW，仓库原文）、CRDT 认真评估（不丢 ≠ 不冲突；E2EE 不阻止 CRDT）、四阶段路径、七处改动面、五条不变量与触发/退出条件 |
| [plans/2026-09-18-crdt-spike-workorder.md](plans/2026-09-18-crdt-spike-workorder.md) | **CRDT spike 施工单**：只回答三问（JSON⇄ydoc 转换、下游等价、E2EE 加密快照），1–2 天、独立分支、不阻塞阶段 1；含「把收敛断言写在 Node 侧以便 Windows 自验」这个压周期的取舍 |
| [plans/2026-09-18-doc-content-layer-inventory.md](plans/2026-09-18-doc-content-layer-inventory.md) | **阶段 0 · 接口收口：现状盘点与那一层的边界**：实测触点**前端 538 / Rust 208 处（80 文件，门禁口径）**；结论是要收的不是 746 处而是「写入口＋合并点＋派生输入」三处；含 read/write/merge/derive 四件事的 API 草案与"只减不增"门禁（已落地） |
| [plans/2026-09-18-window-capability-semantics.md](plans/2026-09-18-window-capability-semantics.md) | **窗口类能力的口径（草案 v1）**：`pages.get` / `files.read` / `blocks.list` 这类「窗口/分页」参数的默认值、上限与截断语义，以及两侧必须逐值一致的要求 |
| [plans/2026-09-19-pdfium-p3-report.md](plans/2026-09-19-pdfium-p3-report.md) | **PDFium↔MuPDF P3 对拍报告**（`23985ef`，WSL2 Ubuntu 执行）：四样本**硬判据 4/4**（RGB 最大差 0–1，阈值 8；超阈 0.000%）＋**目视 4/4**；含单页耗时读数与**诚实边界**（中文/扫描件样本未覆盖、非 Windows 平台装包与真机未做） |
| [plans/2026-09-20-pdfium-linux-font-backend-workorder.md](plans/2026-09-20-pdfium-linux-font-backend-workorder.md) | **PDFium「Linux 上非嵌入字体不显示」修复施工单**：Linux 那份 `libpdfium.so` **没有字体后端**（`ldd` 只有 6 行、`fontconfig` 符号 0 个；对照 Windows DLL 有 GDI 字体映射）⇒ **非嵌入字体（含国标中文）在 Linux 上整行不显示**；Windows/macOS 正常；MuPDF 三平台同数 28000（乱码）⇒ **这不是换引擎引入的回归**。含四条路线（**推荐「随包 OFL 中文字体 ＋ `Pdfium::set_custom_font_provider`」**，零构建链）、五条判据（含**卸字体后必须回到 0 像素**的负向验收）、确切改动点（`pdfium_native.rs:243-254`）与打包挂接 |
| [plans/2026-09-19-stage1-block-lww-readiness.md](plans/2026-09-19-stage1-block-lww-readiness.md) | **阶段 1（块级 LWW ＋ 冲突提示）**：每块的「最后修改」从哪来 —— **2026-09-20 已拍板**：(a) 声明式 `blockRev`（Lamport、随落盘/同步那份 JSON 走）／ (iii) 缺 rev 或 rev 相等而内容不同 ⇒ **触发提示**（不静默判）／ rev 不参与同步；**第一切片（纯函数）已落地**（`doc_content::merge_blocks` ↔ `docContent.mergeBlocks` ＋ 成对判据 ＋ `two-device-sync` 场景 H）；含接线顺序、已知边界与「块片段不含 `blockRev`」那条口径 |
| [plans/2026-09-22-block-rev-write-layer.md](plans/2026-09-22-block-rev-write-layer.md) | **阶段 1 · 块版本（`blockRev`）这一层**：rev 从哪来、什么时候涨（纯函数，Rust 14 条 ↔ TS 15 条判据）；两条"**不是内容**"（rev 字段本身、键序 —— 判错就是静默丢更新）＋「有身份 ⇒ 一定有 rev（老块盖 0）」这条阶段 1 承诺要求的口径；节点上的**声明字段 18 类全部接入**（5 条判据 × 18 类）；含**接线清单与硬顺序** |
| [plans/2026-09-19-crdt-spike-conclusions.md](plans/2026-09-19-crdt-spike-conclusions.md) | **CRDT 尖刺结论归档**（原 `spike/crdt/README.md`，**分支 ref 已删**）：问题一（`content_json` ⇄ `ydoc` 保真）＋**两条前置阻碍**（`blockId` 会被 CRDT 绑定丢掉；任何不在节点 `exportJSON` 里的字段都会丢）＋阻碍 A 的候选解法实测；问题二（正文有**两条派生实现**，7 样本 4 个不同）与 Markdown 往返等价（7/7）；问题三（E2EE 下服务端可继续"哑且盲"，13 通过 / 0 失败）；含**覆盖边界**与"没测什么" ＋ 未提交探针改动的附录 |
| [plans/2026-09-23-crdt-slice-b-workorder.md](plans/2026-09-23-crdt-slice-b-workorder.md) | **Slice B 施工单（阶段 2 第二片）**：让**保存/加载**能选走 ydoc。核心不是写代码，而是先拍三条口径 —— ①**混版本降级**（老客户端只写 JSON、新客户端写 ydoc；倾向"落盘仍是 JSON、ydoc 只当内存/传输平面"，与阶段 1 已跑通的两形态同一手法）②**空页那段的 id 由谁铸**（倾向保存路径先铸、转换层继续**不造身份**）③**派生索引在 ydoc 平面下何时重建**（阶段 1 的补算器是过渡量）。5 条判据里**开关关闭 ⇒ 逐字节等价**是承重的一条（**已全绿**：`src/lib/crdt/plane.path.test.ts` 9 条，④ 用产品自己的 `topLevelBlockIds` 读引用完整性、⑤ 派生口径如实降级成"落后有痕＋能收口"；另补第 6 条实测撞出的**存量前提**：未补种块身份的页面会让平面开着时**炸在读路径**）；边界与 Slice A 相同：不碰服务端/wire/插件契约，`yjs` 不升格 |
| [plans/2026-09-23-crdt-plane-boundary-decision.md](plans/2026-09-23-crdt-plane-boundary-decision.md) | **决策简报：CRDT 平面住在哪条边界**（只列决策，不写码）。撞出来的张力：Slice B 把平面钉在**磁盘边界**（`docContent` 两读一写，`docContent.ts:58/83/100`），而 §0.5 口径 1 说"落盘仍是 JSON、ydoc 只当内存/传输平面" —— 磁盘边界上**只有一个版本可过** ⇒ 平面**合并不了任何东西**，开着时的净效果只是把已落盘 JSON **归一化一次**；且**桌面 Rust 侧根本没接**（那一层的唯一生产 importer 是 `platform/web.ts`）⇒ 开关只改 Web、**安装包一行不变**，与"两份实现语义必须一致、判据成对"的纪律正面冲突。四个选项（客户端 wire 边界 / **服务端合并（推荐）** / 每页持久化 ydoc 状态 / 维持现状）各列改动面·判据·成本·对已发布版本的影响；**结论：只有"持久化 ydoc 状态"才需要全库补种块身份** ⇒ **先拍边界，再决定要不要迁移数据** |
| [plans/2026-09-23-crdt-full-launch-sprint.md](plans/2026-09-23-crdt-full-launch-sprint.md) | **CRDT 全上线冲刺（阶段 2 全量）**：owner 口径「**不考虑向后兼容，冲刺 CRDT 全上线**」（2026-09-23 口述；不含"没有正式客户"那个前提）。作废/放宽的旧约束写在 §0（含口径 1「落盘仍是 JSON」**作废**）。★ **S1 实测红线**：同一份 JSON **各自新建**的两份 CRDT 状态合起来 ⇒ 顶层块变 `["paragraph#blk-1","paragraph#blk-1"]`（**一块变两块且 `blockId` 重复**）⇒「每次从 JSON 新建 ydoc」这条路**不可合、不许当保存形态**；同时证了 Yjs 正例（同一血统两笔更新可合、顺序无关、不重复）。⇒ 架构定死为**每页持久化同一血统的 CRDT 状态 ＋ 服务端合并**。S1✅ → S2 每页状态落盘 → S3 编辑器绑定真 Y.Doc → S4 同步接 update → S5 服务端合并（先只存后开算）→ S6 派生/身份口径 → S7 两侧都接＋真机验收 |
| [plans/2026-09-23-crdt-stage2-kickoff.md](plans/2026-09-23-crdt-stage2-kickoff.md) | **阶段 2（正文 Yjs，路线 C）开工前置清单 ＋ 第一切片**：先**校正状态**——阶段 1 的接线/冲突提示/块级角标都已进 dev，只剩"真机双设备验收"要人手（roadmap/STATE 那句"待收口"是旧的）；再把尖刺 §6 的四条要求逐条对账（已解 2 条／仍差 yjs 路复用 `lexicalStateValid`、混版本降级设计、补算器口径），最后钉第一切片：**只做 `content_json` ⇄ `ydoc` 的唯一实现 ＋ 五类判据**（Node 侧自验、不碰协议/持久化/服务端/插件契约，`yjs` 不升格为生产依赖）与退出条件 |
| [plans/2026-09-23-yrs-interop-spike-conclusions.md](plans/2026-09-23-yrs-interop-spike-conclusions.md) | **yrs 对拍尖刺：结论**（JS `yjs` ↔ Rust `yrs`，冲刺缺口 §10.3-6）。独立尖刺 crate `spikes/yrs-interop`（**不进 app 依赖树**）＋ 尖刺判据（没有那个二进制就 `describe.skipIf` **自报跳过**）。三条读数：① **互操作成立** —— 同一批 fixtures（同血统两分支 → 合并 → 投影）两侧投影**逐字节相同**，且 Rust 认得出真实的根／`__blockId` 属性形状；② **失败形态是"卡死"不是报错**（读事务还活着时再要写事务 ⇒ 不返回，实测挂住 ≥45s／120s）；③ ⚠️ **纠正一条我读错的**：并发共享一个 `Doc` **没有**复现失败 ⇒「每页独立、请求内短命 Doc」仍是最省心的口径。⇒ S5 阶段 2 的成本从"Rust 侧从零写一份 Yjs"降到"接 `yrs` ＋ 写合并/存储" —— **能不能做已回答，值不值得做没回答** |
| [plans/2026-09-23-s5-server-merge-decision.md](plans/2026-09-23-s5-server-merge-decision.md) | **S5 阶段 2「服务端开算」要不要现在做：建议稿**。把"能不能做"（尖刺：格式层可行）与"值不值得做"分开，并给出**体积读数**（状态**线性、约 158 B/块**；200 块 31.6 KB ＜ 同页 JSON 51.1 KB；增量追加一块 **+89 B** ⇒ "存不下/传不动"不成立）。**建议暂缓**，写清四条启动条件（需要权威视图／需要服务端拒绝或收敛第二条血统／客户端覆盖不了的场景／**面 5 E2EE 落地时必须同批设计** —— 服务端要合并就得看得懂内容，与加密存储直接冲突）。含改动面与五条承重判据（幂等／不丢块／降级／并发口径／体积不发散），以及明确**不做**的三件 |
| [plans/2026-09-23-desktop-near-realtime-stream-design.md](plans/2026-09-23-desktop-near-realtime-stream-design.md) | **桌面「近实时」流通道：设计稿（第 48–49 轮已实现，判据 1–6 有本机读数）**。缺口＝桌面没有推送通道（`useSyncStream` 对桌面直接 return ⇒ "近实时"在桌面上等于轮询间隔，而它同时是 **CRDT 合并的可见延迟**）。现状事实清单（服务端 SSE 端点/`KeepAlive`/`Lagged`⇒`ping` 语义、Web 已有消费方、桌面零消费方、桌面已有 `app.emit`↔`listen` 通路）；三条候选形态 ⇒ **选"Rust 订流 ＋ 发事件、拉取仍由前端发起"**（**理由是自动经过 C2 Wi-Fi 闸门/防重入/状态行**）。实现＝`src-tauri/src/sync_stream.rs`（帧解析/退避/`stream_url` 纯函数 ＋ 订阅任务 ＋ 三条命令）＋ `useSyncStream` 桌面分支 ＋ 「近实时推送」开关；含**七条判据**（§5 表：1–6 ✅ 带读数、7 🔶 结构性已判而真行为未验）、五条风险边界（代理缓冲／`Lagged` 不许当心跳忽略）、以及"**拉取仍由前端发起**"这条承重取舍 |
| [plans/2026-09-17-pdfium-p3-compare-workorder.md](plans/2026-09-17-pdfium-p3-compare-workorder.md) | **PDFium P3「两引擎对拍」施工单**：把 PDFium 与 MuPDF 的渲染结果做成**硬判据**（逐像素最大差 ≤8、超阈占比 0.000%），并先钉死「谁跑」——Windows 写 harness 与样本生成、AMD(WSL2) 或 Mac 执行出报告，且报告必须写清**在哪台机、什么 commit**。**已按此执行并出报告**（见 [P3 对拍报告](plans/2026-09-19-pdfium-p3-report.md)） |
| [plans/2026-09-20-shuyonote-publish-to-community-plan.md](plans/2026-09-20-shuyonote-publish-to-community-plan.md) | **一键发布到社区（客户端侧）**：把既有 P0 第 3 条「应用 → 分享笔记到社区」落地。先与两份既有文档对账（职责 / 依赖 / 卡点），再给这一侧的形态——登录与凭据、发布载荷（摘要为主）、与社区 `docs/api.md` §7 接口的字段对应、失败与撤回；并明确「要用户拍板」的那一类不由 agent 自行决定 |
| [plans/2026-09-22-asr-wiring-plan.md](plans/2026-09-22-asr-wiring-plan.md) | **ASR 接线（形态与判据）**：先钉形态再写代码——契约里本就有 `av.transcript@1` 的位置（填空不是新造）。含「四处原子同批 ＋ 六处一致性判据」的清单与两条吃过亏的经验；**§6 平台侧转写通道已落地**（`localTranscribe`：只许本机端点 ＋ 五跳接线 ＋ 判据），入口 / 语言 / 分段三问已定，另记**没证的两条**与一条参数优先级问题 |
| [plans/2026-09-22-merge-push-and-cursor-forensics.md](plans/2026-09-22-merge-push-and-cursor-forensics.md) | **取证：「合并产物不推送」vs「被游标消费掉的远端变更」**：只放证据与候选修法、**不改语义**。结论＝前者**不丢**（服务端只有 change log，任何设备折 log 都能推导出同一份产物），后者**会丢**（跳过即消费 ⇒ 那台设备再也取不回对端那笔编辑，且层里一条痕都没有）。判据落在 `verify-two-device-sync.mjs` 场景 L/M（断言 47 → **64**） |
| [plans/2026-09-23-lineage-conflict-adjudication.md](plans/2026-09-23-lineage-conflict-adjudication.md) | **血统冲突的「可裁决」那一半：方案稿（第 49 轮已实现"留痕 ＋ 另存为新页"，读数见 §9）**（冲刺 §13.3 第 2 条剩余部分）。先把"合并在结构上做不到"讲死（S1 红线）⇒ 真实选项只有三个：**留本机 / 用对端 / 两个都要（一页变两页）**，且**只有第三个不丢数据**。三条路对比：A 复用 `page_conflicts`（哨兵 `block_id=''`）**❌ 语义污染 ＋ 与"未决数量"那条纪律正面冲突**；B 新表 `page_lineage_conflicts`（页级、本地、可裁决）✅；C 只做"把对端那一版另存成新页"（最小）✅。**实际落地＝B 的骨架 ＋ C 的动作**（owner 选**显式按钮**）：表带**对端投影快照** ＋ 三条命令 ＋ 两处记录点（同一份指纹口径、去重＝同一对指纹只提一次）＋ `LineageConflictBanner` 两个动作。**⚠️ ②「用对端」仍未做**（要动本机血统取舍） |
| [plans/2026-09-23-projection-lag-closure.md](plans/2026-09-23-projection-lag-closure.md) | **投影与派生滞后：方案稿（第 49 轮已按 B2 实现，读数见 §7）**（冲刺 §13.3 第 1 条）。事实：桌面"打开页面"那条端口只写 `page_crdt`（不写 `pages` 那一列、不打「待重建」、不重建块图），而 web 当场合并那条**会**写投影；且**两平面反链实现不同**（桌面是物化表、web 按需扫列）⇒ "只补投影列"在桌面**还不够**。四条路：A 合并后触发一次保存 ❌（`dirty=1` ⇒ 把对端内容当本机改动推回去＝假账）；**B 新增 `write_page_projection` 平台命令（B1 只写投影列／B2 ＋重建块图）✅ 选 B2**；C 下沉进 `save_page_state` ❌（Rust 没有 Yjs，等于 B）；D 只钉边界 ❌。含 8 条承重判据（含"没变就不许写库"与数据库页排除）、5 条风险，以及**如实留着的一条边界**：依赖正文的引用（`[[标题]]`）仍要等补算器 |
| [plans/2026-09-23-encryption-scope-decision.md](plans/2026-09-23-encryption-scope-decision.md) | **加密作用域决策稿：按空间 / 默认不加密 / 同步闸门**（[总口径](sync-server-data-boundary.md) §0.5 的**落法**）。三条必须一起：**① 加密按空间**（今天 `encryption_enabled` 读 meta.db 的**应用级**标志、`encrypt_payload` 不区分空间 ⇒ 一开全都密文、一关全都明文 ⇒ 两个要求没法同时成立）；**② 空间默认不加密**（保住零门槛）；**③ 同步闸门**（个人空间未加密 ⇒ **不许加入同步**；团队空间**免检**）。密钥层级取 **(c) 主口令 → 主密钥 → 每空间随机密钥被包裹**（对比 a/b 的致命短板：N 个口令 / 分享一个空间＝交出全部）。落地顺序 **0 钥匙袋 → 1 按空间 → 2 闸门 → 3 存量一次性迁移（不双读，但失败不许静默）→ 4 Web 口径**；含 5 条风险（附件跨空间去重退化、钥匙袋是离线爆破目标、零知识＝零恢复…）与现状核对（带 `security.rs` 行号） |
| [plans/2026-09-23-keyring-step0-workorder.md](plans/2026-09-23-keyring-step0-workorder.md) | **第 0 步施工单：钥匙袋（keyring）**。公开材料＝盐 ＋ KDF 参数 ＋ 每空间一个盒子（**可以同步/可以放服务端**：不含口令也不含裸密钥）＋ 盒子与空间**绑死**（换槽位当场报错）。**0a 已落地**（`src-tauri/src/keyring.rs`，`pub mod` **不接线**、存量行为零改动；复用 `crypto` 的 AEAD/密文头，随机数收口到 `crypto::random_32`）＋ **5 条判据全绿**（含"记下的 Argon2id 参数必须就是库默认""公开材料里不许出现裸密钥""轮换只动那一个空间"）。还差 **0a-2 参数驱动派生**（动全应用派生路径，单独一片）与 **0b 公开材料可同步**（要动服务端仓）；含与第 1/2 步的接口约定与"本步不做"四条 |
| [plans/2026-09-24-crdt-privacy-handoff.md](plans/2026-09-24-crdt-privacy-handoff.md) | **交接：隐私边界落地进度**（写给下一个会话／睡醒后的 owner）。**到哪**：0a 钥匙袋 ✅ ／ 1a 按空间取钥匙 ✅ ／ 1b-1 wire 按空间 ✅ ／ 1b-2a 按空间启用禁用＋状态 ✅ ／ **第 2 步同步闸门 ✅**（提交号逐条列出 ＋ 当轮读数）。**下一步 1b-2b 动哪四处**（启动闸门改嗅库文件／`encryption_enabled` 按空间／启用禁用的命令面／UI）＋ **五件待 owner 拍或硬前置**（空间的个人/团队**分类从哪来**、KDF 参数取值、0b 要服务端仓、第 3 步迁移、第 4 步 Web 口径）＋ 本会话踩出来的**三条纪律**。⚠️ 并写明一条"没管到"：未分类空间一律放行 ⇒ **"个人空间密文/团队空间明文同时成立"今天还没真正生效**，别写成已做到 |
| [plans/2026-09-24-lan-p2p-topology-decision.md](plans/2026-09-24-lan-p2p-topology-decision.md) | **决策简报：局域网 P2P 选哪一档（甲/乙/丙）**（只列决策，不写码）。把「同一网段内能不能多台 P2P」拆成**台数**（今天就没有上限）与**网状直连**（新问题），并指出卡点只有一个：**页级 LWW 的权威序 `changes.seq` 只能由一个地方发** —— 正文那半边**已经不需要它**（每页同一血统的 CRDT 状态，`sync.rs:2151`），非正文那半边（**整行 `PageDetail` 14 列** ＋ 删除墓碑 ＋ 附件元数据，`sync.rs:2138`–`:2226`）仍然需要。★ 两条读自代码的事实定死后面所有结论：**客户端不留账本**（apply 只写 `pages`/`attachments`，不写 `changes`）且**推完就没了**（水位一推进那批行只是历史）⇒ **账本只在服务端/旧中枢上**。三档对照（甲 单中枢 **零协议改动**／乙 谁在线谁当／丙 真网状 HLC 无账本）＋ 每档承重判据；**建议：甲做阶段 1、丙做阶段 2 目标、乙跳过** —— 乙要「谁在线谁当」却要一份**客户端手上没有**的账本（交接三条路全都退化成甲或丙），而丙是唯一**删机制**（删号牌、删账本）的一档。另记许可约束（客户端 AGPL-3.0 / 服务端私有商业授权 ⇒ **不许内嵌服务端**）与一条待确认项（Web 侧还发 `page_tag`/`attr`/`prop`，桌面 `_ => {}` 静默忽略） |
| [plans/2026-09-24-lan-discovery-workorder.md](plans/2026-09-24-lan-discovery-workorder.md) | **甲-1 施工单：局域网发现 ＋ 地址分层**（决策简报 §10 的第 1 片）。交付「**发现层 ＋ 地址分层**」：不再手填地址，而是在同一网段自动找到该空间的**中枢**，把基址从配置的公网 URL 换成局域网地址。勘察三条定计划大小：`tokio` 已开 `net` ⇒ **UDP 发现零新依赖、不触发 cargo fetch**；同步档案本来就**每空间一行**（`sync_profiles`）⇒ 地址层有落点；URL 拼装散在 **6 处**（`attachment_base:741`／push`:2041`／pull`:2291`／附件清单`:2920`／lineage-claim`:1627`／`stream_url`）⇒ 本片**收口到一个纯函数** `resolve_base(profile, peers) -> Route{Lan\|Configured}`（照 `attachment_base` 那条"基址只出一处"的先例与判据）。★ **「本机可验」靠 `trait Discovery` 传输抽象**（判据用假传输，真广播只留一条 `#[ignore]`）。★ **自带「代言」**：常开的桌面版广播"本网段的服务端在哪"——**只转述地址、不服务请求** ⇒ 不撞许可墙，且让本片当天能在局域网端到端演示；否则它只是一块砖。含五条承重判据（三条 ★：局域网优先／没有中枢照走公网／**不服务本空间的对端不许成为路由**）与**不做清单**（不做 NAT／跨网段／中继／Web；不内嵌服务端＝甲-2；不改 wire／schema；不引新依赖）。**§7 进度（2026-09-25）**：判据已到 **14 条（14 passed / 0 failed）**，其中 ⑫⑬⑭ 是新增的**代言产出侧**与**状态行**（⑫ 是"我们自己发出去的公告必须能被自己采纳"的**往返性质**：产出侧与消费侧必须同一把尺，否则「代言开着、网段里却没人被找到」且**无编译期信号**）；**接线那一片一件未做**（实测 `lan.rs` 之外调用点全为 0） |
| [plans/2026-09-25-b-zero-server-pairing-workorder.md](plans/2026-09-25-b-zero-server-pairing-workorder.md) | **B 片施工单：换设备零服务器（二维码 / 短码 PAKE 搬公开材料）**（决策简报 §5 原话：「与这三档**全部正交**，应当**独立并行**」，且甲和丙都要用它做配对）。搬的东西**已经存在**：`Keyring::to_json()`（含 `v`／`kdf`＝算法名＋盐＋参数／`spaces`＝每空间一个**盒子密文**），采纳侧也已有 `adopt_material(+AdoptReport)`。⚠️ 三句实话：① 搬的是**公开材料**不是密钥（有 ★ 判据钉着"不许出现裸密钥/口令"，且盐**必须**在里面）；② 但「盒子 ＋ 口令 ⇒ 空间密钥」⇒ 录制通道者可**离线爆破** ⇒ **短码必须 PAKE**，二维码是**不过网络**的旁路；③ 价值不在"能传"，在"**换设备时不会把本机已有的东西弄坏**"（`overwrite` 参数的存在本身就说明有人担心过）。**实测尺寸**（本机临时测量判据，跑完已删并核对字节还原）：compact JSON 1/3/5/10/20 个空间 = **360 / 806 / 1252 / 2367 / 4597** B ⇒ 二维码 version 40-L 上限 **2953 B** ⇒ **≤10 个空间单张够，20 个装不下**（所以"超容量怎么办"不是假想）。含五条承重判据（三条 ★：两条通道各自往返一致／**被动窃听者拿不到材料**／**采纳侧不许静默覆盖**）＋ 必须同批回答的**空间级成员凭证形状**（简报 §8 留给它那条：是什么／谁签发／怎么撤销），并写明"**先回答再定格式**，别把格式焊死" |
| [plans/2026-09-25-b-slice-pake-selection.md](plans/2026-09-25-b-slice-pake-selection.md) | **B 片：短码通道的 PAKE 选型（设计稿 · 待拍板）**。结论与直觉相反：**二维码那条通道根本不需要 PAKE** —— 它不经网络，而公开材料**本来就是可公开的那一份**（今天就在服务端上躺着，`{}/spaces/{}/keyring`）⇒ 拍下二维码**拿不到任何新秘密**；这条通道要解决的是**来源真实性**（有人换码 ⇒ B 把数据同步进一个**攻击者知道钥匙**的空间）。由此推出一条必须进产品口径的话：**配对码保护的是「这次搬运」，不是「你的空间」**（空间强度取决于空间口令，是既有设计）。真正的分岔在短码：**6 位数字只有约 20 bit，只够「一次在线猜测」的强度** —— 当密钥用（离线可试，几秒破）与当"比对码"用（攻击者可**离线改自己的载荷直到比对码撞上**，第二原像 2²⁰ ≈ 100 万次）**都不够**，只有**喂给 PAKE ＋ 一次性 ＋ 短时效 ＋ 失败作废**才站得住。而实测本仓**一个提供群运算的库都没有**（`Cargo.toml` 只有 chacha20poly1305 / argon2 / sha2 / 国密；`Cargo.lock` 里的 `ring 0.17.14` 是 `rustls` 系的**传递依赖**，且**只给裸标量乘、不给点加法或 hash-to-curve**）⇒ **做 PAKE 必须新增依赖**。给三条路线对照（① 二维码＋长比对码〔6 词 ≈ 66 bit〕**零新依赖** ← 建议先做；② 6 位码只作防手滑，**不许当安全机制宣传**；③ 6 位码＋PAKE，候选 `spake2` crate 或照 [RFC 9382](https://www.rfc-editor.org/rfc/rfc9382.xml) 逐条转写＋官方向量当判据）与"若走 ③ 我要求的三条"。**载荷实测**：1/3/5/10 个空间 = **503/999/1495/2735** 字节 ⇒ 约 **11 个空间**触顶（上限 2953）。⚠️ **2026-09-29 追改**：本行中「公开材料**今天就在服务端上躺着**（`{}/spaces/{}/keyring`）」**已作废** —— 那条客户端路已**整条删除**（`851c1a7b`，owner 裁定「同步服务器不提供个人版」）⇒ 公开材料今天只走**不经服务器**的配对码（`pairing_export`/`pairing_import`）；本行其余论证（二维码通道不需要 PAKE／来源真实性／短码熵不足）**不受影响** |
| [plans/2026-09-25-a2-embedded-reception-workorder.md](plans/2026-09-25-a2-embedded-reception-workorder.md) | **甲-2 施工单：内嵌接待窗口**（决策简报 §10 第 3 片）。让客户端自己扮演中枢的**接收侧**，拆掉「得先装个服务端」这道门槛。⚠️ 三句实话：① 这是重活，且**一行服务端代码都不能内嵌**（客户端 AGPL-3.0 / 服务端私有商业授权 ⇒ 只能**照协议独立实现**，这也是简报把它单列一片的原因）；② 甲-1 单独上线只在"网段里有一台在代言的设备"时可见，本片存在的意义正是拆掉那个前提；③ **这一层在「丙」里会被替换**（丙要删号牌与账本）⇒ 判据**只许钉协议行为**（能收敛／同一笔只计一次／未实现就显式说），**不许**把"必须有账本/必须有号牌"钉成判据，否则丙要拆两遍。勘察把客户端真实打的端点全列了出来（`{}/push`／`{}/lineage-claim`／`keyring`／`presence`／`online`／`comments`／`changes-stream`(SSE)／`attachments`／`spaces`／`members`／`auth/register`，逐条带行号）⇒ **最小面不是两个端点、而是这一整串**，故分三片。含五条承重判据（四条 ★：零服务端闭合／**号牌只出一处**／**未实现的端点必须显式说"不支持"**／许可墙静态判据）。⚠️ 状态：**只有单、没开工** —— 前置是甲-1 的**接线**那一片 |

| 文档 | 内容 |
|---|---|
| [plans/2026-09-27-sync-panel-mobile-density.md](plans/2026-09-27-sync-panel-mobile-density.md) | **同步面板在窄屏的密度问题（方案，待拍板）**：390×844 实测「可见 819 / 内容 996」⇒ 必滚 177px；高度构成（空间卡 594 + 脚 134 + 头 66 + Web 提示 54）；四个选项 A 折叠卡 / B 收窄提示 / C 动作吸底 / D 走全屏；附「零滚动」等三条建议断言，以及明确不碰加密那块 |
| [plans/2026-09-28-llm-wiki-plan.md](plans/2026-09-28-llm-wiki-plan.md) | **LLM wiki（库地图 / 专题页）（方案，待 owner 拍板）**：结论是"缺的不是生成能力，而是库这一层的可追溯入口"——生成器（P4 强制引用）/ 取材（`files.search`+`files.read`）/ 诚实层（覆盖度）/ 回滚（版本历史）/ 增量（补算队列）都已存在；四个选项 A 只读库地图 / B 专题页增量维护 / C AI 记忆层 / D 受控编辑，含"住正文还是住派生层"的抉择表；三条建议断言（引用准确率 / 覆盖度齐全率 100% / 只读默认），以及明确不做（不自动改用户页、不走远端、不全库重跑、不复制判据正文） |
| [plans/2026-09-28-knowledge-and-agent-access-plan.md](plans/2026-09-28-knowledge-and-agent-access-plan.md) | **知识层与外部接入方案**（导航＋取舍）：三层（本体骨架／RAG 访问／Wiki 产出）＋**两种空间**＋一物三用（生成器同时喂 MCP 工具清单／本体表／知识地图）＋度量与分期 ✓ |
| [plans/2026-09-28-knowledge-m1-workorder.md](plans/2026-09-28-knowledge-m1-workorder.md) | **M1 施工单（判据先行，不写产品代码）**：7 个任务，每个都有 `Files:` ＋「先让判据红」＋ `Expected:` 逐字 ＋ 再注入证明 ✓ |
| [plans/2026-09-28-agent-mcp-integration-plan.md](plans/2026-09-28-agent-mcp-integration-plan.md) | **外部 Agent 接入（MCP / CLI）总方案（规划，未实装，待拍板）**：让 Claude Code / CodeBuddy / WorkBuddy / DSH 用上本机笔记库。**结论：四个产品都原生支持 MCP，缺的是客户端这一侧的面**（全仓 MCP 零命中）。含现状取证 10 条（注册表 25 条能力 / 其中 `ai:true` 10 条 · 权限与审计只有一个校验点 `dispatch_capability` · **钥匙只在应用进程内存且没有 OS keyring** · 没有面向外部进程的通道 · mesh 窗口默认关闭）＋ **MCP/CLI/API 不是三选一**（API 是底座，两个薄适配器共用它，硬约束不变）＋ 推荐架构（应用内宿主面 ＋ 哑桥 ＋ 草稿写回）＋ 工具面与**实测上下文成本 1631 字符/会话**＋ 四家官方配置（含 DSH 的 `insert:` 语法订正）＋ M1–M3 里程碑与验收 ＋ 6 项待拍板 ＋ 诚实边界 |
| [plans/2026-09-28-mcp-host-m1-workorder.md](plans/2026-09-28-mcp-host-m1-workorder.md) | **MCP 宿主 M1 施工单（只读，未开工）**：注册表第 10 件生成物（`capabilities/mcp-tools.json`）＋ 应用内宿主面（`src-tauri/src/mcp_host.rs`）＋ stdio 哑桥（`tools/shuyonote-mcp/`）。含逐文件改动 8 项、**把权限判定从 `RUN_STATE` 抽成一处**（唯一会碰到现有插件路径的一步）、8 条判据（每条附「怎么让它红」）、**门禁要登记的三处**（`scripts/lib/gates.mjs` ／ `docs/TESTING.md` 表 ／ **工作区台账 `_workspace/mutation-evidence.json` 的 `_repo_mutations`** —— 第三条不在本仓、最易漏）、本机跑不了 rust 组的边界与回滚路径 |
| [plans/2026-10-06-mcp-host-m2-workorder.md](plans/2026-10-06-mcp-host-m2-workorder.md) | **MCP 宿主 M2 施工单（写能力，规划、未开工）**：把「写」接上但**用户确认之前一个字都不许落库** ✓ —— 写面清单**也是生成物**（第 11 件 ✓）／免确认开关**显式且默认关** ✓／草稿路复用现成的 `pluginDrafts` ＋ `ai/apply.ts`（唯一落库处 ✓）／免确认路**每次写必须留审计行**（R87：「没有留痕的免确认写不算实现」✗）。5 个任务，每个都有会红证据 ✓ |
| [plans/2026-09-29-crdt-e2ee-snapshot-server-workorder.md](plans/2026-09-29-crdt-e2ee-snapshot-server-workorder.md) | **E2EE 加密快照的服务端接口**（施工单，未开工）：尖刺已证可行（13/0 ✓）与体积读数；含三条路由、三层判据、四要件、不做清单 |
| [plans/2026-09-29-wps-scale-roadmap.md](plans/2026-09-29-wps-scale-roadmap.md) | **追到 WPS 那样的极限【并且还能扩容】的技术路线** —— 目标拆两层、五层、**按页订阅是第一性**、连接与数据分离 |
| [plans/2026-09-29-ten-thousand-scale.md](plans/2026-09-29-ten-thousand-scale.md) | **到 10000 台的路** —— ⭐ **按页订阅才降阶** ＋ E2E 元数据边界 |
| [plans/2026-09-29-l4-page-subscription-limits.md](plans/2026-09-29-l4-page-subscription-limits.md) | **L4「按页订阅」的极限与技术路线** —— 四道极限；⚠️ 并指出**它降阶后瓶颈换到「写」** |
| [plans/2026-09-29-l4-forward-deltas-deep-dive.md](plans/2026-09-29-l4-forward-deltas-deep-dive.md) | **L4 转发增量深度** —— 三条决定性事实 ＋ ⚠️ **「丢帧＝丢数据」**这个新风险 |
| [plans/2026-09-29-payload-increment-deep-dive.md](plans/2026-09-29-payload-increment-deep-dive.md) | **增量 payload 深度** —— 三条线的**共同前提**（且**不需要算 diff**） |
| [plans/2026-09-29-single-space-limit-three-routes.md](plans/2026-09-29-single-space-limit-three-routes.md) | **提高单空间上限的三条路线对比** —— ⚠️ **结论与直觉相反**（换存储帮助最小） |
| [plans/2026-09-29-horizontal-scale-limit-single-space.md](plans/2026-09-29-horizontal-scale-limit-single-space.md) | **横向扩容扩不了【单个空间】** —— 卡在「一个空间一个写者＋一个序号」；加机器只扩空间数/连接数 |
| [plans/2026-09-29-read-concurrency-limit.md](plans/2026-09-29-read-concurrency-limit.md) | **并发读的上限** —— 不由 SQL 决定，由**带宽与网关**决定，**且能加机器扩** |
| [plans/2026-09-29-server-capacity-loadtest.md](plans/2026-09-29-server-capacity-loadtest.md) | **服务端容量压测（实测）** —— M1≈10／M2≈**100**／M3≈200 台；M2→M3 实测 **9.92 倍**；扇出 0.25·N² |
| [plans/2026-09-29-client-frame-rate-loadtest.md](plans/2026-09-29-client-frame-rate-loadtest.md) | **客户端喂帧压测（实测）** —— **~500 条 update/秒**、天花板 ≈900；＋一条**口径更正** |
| [plans/2026-09-29-10000-with-wps-experience.md](plans/2026-09-29-10000-with-wps-experience.md) | **10000 台 ＋ WPS 手感** —— 四笔账、与 WPS 的根本差别、要 owner 拍的四件 |
| [plans/2026-09-29-server-sync-redundancy-inventory.md](plans/2026-09-29-server-sync-redundancy-inventory.md) | **冗余代码盘点** —— 「个人版＋服务器同步」那条废路的 A/B/C/D 四张清单 ＋ ⚠️ **防误删的 C 表** |
| [plans/2026-09-29-requirements-judgment-matrix.md](plans/2026-09-29-requirements-judgment-matrix.md) | **两份需求的判据矩阵** —— **39 条 MUST 逐条「怎么验」**（补上「判据成本」那个缺口） |
| [plans/2026-09-29-both-editions-difficulty-and-cost.md](plans/2026-09-29-both-editions-difficulty-and-cost.md) | **两版需求的技术难度与实现成本** —— 逐条人日估算 ＋ 风险排序（⚠️ 含判据要 ×1.3~1.5） |
| [plans/2026-09-29-both-editions-iteration-plan.md](plans/2026-09-29-both-editions-iteration-plan.md) | **两版需求的可执行迭代计划** —— 把 39 条 MUST 排进 **7 个迭代** ＋ 要 owner 拍的五条 |
| [plans/2026-09-29-owner-decisions-pending.md](plans/2026-09-29-owner-decisions-pending.md) | ⭐ **待 owner 拍板清单（唯一）** —— **DEC-1–DEC-11**，每条写清「卡住谁」与「为什么非拍不可」 |
| [plans/2026-09-29-mesh-flake-diagnosis.md](plans/2026-09-29-mesh-flake-diagnosis.md) | ⭐ **`mesh::` 的「偶发失败」＝ 40%**（连跑 15 次失败 6 次）—— **推翻台账描述**；＋「连跑 3 次全绿」为何不值钱 |
| [plans/2026-09-29-git-operation-discipline.md](plans/2026-09-29-git-operation-discipline.md) | **git 操作纪律** —— 从当天**四次失误**收出**六条规则**（每条配「可查信号」） |
| [plans/2026-09-29-liveness-vs-working.md](plans/2026-09-29-liveness-vs-working.md) | ⭐ **「在跑」 ≠ 「在做」** —— 从两次同族教训收出四条纪律（含「跑 N 次全绿」的判准） |
| [plans/2026-09-29-inv-ns-second-person-landing.md](plans/2026-09-29-inv-ns-second-person-landing.md) | **`INV-NS-second-person-implies-team` 的落地方案** —— ⚠️ **它落不了技术拦截**（「第二个人」系统判不出来） |
| [plans/2026-09-29-knowledge-mcp-vs-edition-requirements.md](plans/2026-09-29-knowledge-mcp-vs-edition-requirements.md) | **知识库/Agent/MCP 那一族 vs 两版需求** —— ✅ **不冲突，是同一个轴**（按空间分档） |
| [plans/2026-09-29-virtual-lan-option.md](plans/2026-09-29-virtual-lan-option.md) | **虚拟局域网分析** —— 三个好消息 ＋ 两处代价 ＋ owner 两条裁定 |
| [plans/2026-09-29-today-index.md](plans/2026-09-29-today-index.md) | ⭐ **当天全部产出的索引入口** —— 按主题／按「我想知道什么」／按提交 ＋ 未决与欠账 |
| [plans/2026-09-29-nightly-handoff.md](plans/2026-09-29-nightly-handoff.md) | ⭐ **今晚自主工作的交接单** —— 七节：待拍一处／做完了的／今晚我自己的错／等回信的／门禁现状／最值钱的四个发现／明早的建议顺序 |
| [plans/2026-09-30-feasibility-of-requirement-metrics.md](plans/2026-09-30-feasibility-of-requirement-metrics.md) | ⭐ **最终需求各项指标的技术可行性评估** —— 四档（A/B/C/D）逐条；汇总 **A 8 ／ B 19 ／ C 8 ／ D 1**；★ 并点出**最该先补的一件（测单写者吞吐）** |
| [plans/2026-09-30-single-writer-throughput.md](plans/2026-09-30-single-writer-throughput.md) | ⭐ **单写者吞吐【实测】** —— 回答了 **P5（3 万变更/秒）能不能到**：**看前提（每次 push 携带多少变更）**；瓶颈＝**每次提交的固定成本** |
| [plans/2026-09-30-debounce-removal-cost.md](plans/2026-09-30-debounce-removal-cost.md) | ⭐ **撕防抖的代价（`DEC-3` 的「先量」）** —— 今天 **6 次/分** ⇒ 撕后 **254**（一般）/ **901**（猛打）；⚠️ **而最重的是：版本历史会失效** |
| [plans/2026-10-01-enterprise-im-approach.md](plans/2026-10-01-enterprise-im-approach.md) | **企业版 IM（「长在空间与笔记上的讨论」）技术路线与架构**：复用／改造／全新三档逐条指 `file:line`；七条关键决策各写「为什么不选另一条」；四期路线（判据先行 → 线程 → 频道与未读游标 → 实时与沉淀）＋ ⛔ 移动端离线推送单独立项。⚠️ 本方案**没有一行产品代码落地**，规格里 12 条不变式**全部待立** |
| [plans/2026-10-08-settings-progressive-disclosure-plan.md](plans/2026-10-08-settings-progressive-disclosure-plan.md) | **设置面板「分层 + 渐进式披露」方案 v2（已按评审修订，待施工）**：先核 v1 的六处前提（左侧确实 11 项平铺 ✓、插件**已**是独立浮层 ✓、效果图里的模型名**过期** ✗）；五招按「③ 关闭隐藏 → ① 左侧分组 → ② AI Tab → ④ 只补入口 → ⑤ 改成默认全显 ＋ 个人偏好隐藏」排序，每招写明改动面／判据／风险，并说明为什么**不**新增浮层、**不**引入「默认只给 20%」的模式开关 |
| [plans/2026-10-08-mermaid-export-render-plan.md](plans/2026-10-08-mermaid-export-render-plan.md) | ⭐ **mermaid 导出渲染施工单（R123）**：真因钉到行（`exportDOM` 同步 ⇒ 导出件里必然是源码）；修法照 `exportInline.ts` 先例「生成 HTML 之后再异步后处理」；判据 4 条含**时序图**与**失败退回源码**，并附改前逐字红读数 |
| [plans/2026-10-09-自动备份可行性评估.md](plans/2026-10-09-自动备份可行性评估.md) | **自动备份方案可行性评估（外部方案 v1.1 对表）**：逐节拿真实代码核过 —— `rusqlite` 早已开 `backup` 特性、`zip` 已在、`backup.rs` 的导出/导入**已上线** ⇒ 已有约三成；⚠️ 四处必须改：加密改**国密**（owner 拍）、**在线备份 API 对加密库不支持**（方案漏了）、`--backup-once` 无头模式是一块独立工作、恢复语义**保持合并导入**（owner 拍）；分期 P1–P5 |
| [plans/2026-10-09-office-导入可行性评估.md](plans/2026-10-09-office-导入可行性评估.md) | **Office 文档导入（Word／Excel／PPT → 笔记）方案可行性评估**：⭐ **前提过期一处** —— 方案把 `kreuzberg` 当"要引进的新引擎"✗，而本仓 `Cargo.toml:85` **2026-10-02 就已引进并上线**（`=4.10.4` ＋ `extract_kz.rs` 的 P0 抽取命令 ✓，实测许可 `license = "MIT"` ✓，方案那句"MIT（v4.7 及以下）"要改 ✗）；⇒ 第一阶段不是"引进引擎"✗ 而是"**抽文本 → 块结构＋排版**"✓；**真正难点**＝块结构保真 ✗／系统右键跨三平台 ✗／指标不可判 ✗；五处必须改（许可口径・重写引擎段但**保留版本钉死**・`--import` **必须配单实例**・砍掉 Python 侧车・指标要样本＋命令）；已有≈40%／新做≈60% |
| [plans/2026-10-09-划词查词可行性评估.md](plans/2026-10-09-划词查词可行性评估.md) | **划词查词／术语查询（方案 v1.1）可行性评估**：集成点大半**现成** ✓（多窗口／AI＋云端提醒 `cloudGuard`／RAG `chunkSearch`／**sql.js 早就在**／反向链接／属性库／插件审计）；⚠️ **两处前提要改**：①「插件不能写笔记」**不成立**（本仓是**权限＋审计**模型，`capabilities_gen` 有 9 条 `kind:"write"` ＋ `plugin-audit.jsonl`）② `monio` 是 **0.1.1** ✗ 却承担全局划词；③ ECDICT 是**英汉**词典 ⇒ 中文术语必然落到 AI（"毫秒级"只在英文词成立）；④「如实返回无法确定」要判据；⑤ 数字要读数。⭐ **owner 2026-10-09 已拍三条**：只做应用内划词／先英汉后中文词典／术语卡片用普通页面＋模板 |
| [plans/2026-10-11-附件存储按空间隔离方案.md](plans/2026-10-11-附件存储按空间隔离方案.md) | ⭐ **附件存储按空间隔离 —— 核实记录（2026-10-11）**：⭐ **结论翻转** —— 这事 **owner 2026-09-24 早就拍过且已落地** ✓（`space_attachments_dir` ／ `find_attachment` ／ `save_image` 的落点都在 `src-tauri/src/attachments.rs` ✓）；⚠️ **我第一版诊断是错的** ✗：只读了 `bucket_path` 一层（它确实不含空间 id）就断言「按全局路径、两空间共用一份」，而**基目录由调用方给**（生产传空间目录）；判据的夹具也跟着错（两个「空间」写进同一个 dir）⇒ 订正成生产接线后**两条都绿** ✓。⭐ 残留：`find_attachment` 会回退老根布局 ⇒ 加密空间仍可能读到老明文（owner 拍过「老文件不搬」）—— 要不要重加密/搬迁**待拍** ✓ |
| [plans/2026-10-11-one-click-trust-decision.md](plans/2026-10-11-one-click-trust-decision.md) | ⭐ **决定：「点一下就通」—— 个人空间一键信任（owner 2026-10-11 逐字「确定：点一下就通」）**：⭐ **部分取代** `2026-09-25-b-slice-pake-selection.md` 的「走 ①」—— 主路径不再要用户逐位核对长比对码 ✓。⚠️ 那道安全职责**换人承担**（⛔ 不许悄悄消失）：**两端各点一次**（单方面点完不算）⇒ 冒充者必须在**被冒充的那台**上也点一下 ✓；⛔ 不做「谁先广播谁算数」・⛔ 不引任何密码学实现・`INV-NS-pairing-code-length-kept`（60 位）**仍然有效**（本决定**不引入任何新码**）✓。抄码通道照旧保留在「严格模式（高级）」✓。落地顺序 ①纯函数（判据先写、先看它红）⇒ ②命令 ⇒ ③界面 ⇒ ④**最后**才写文案 ✓ |
| [plans/2026-10-11-personal-mesh-device-level.md](plans/2026-10-11-personal-mesh-device-level.md) | ⭐ **方案：个人空间的网格设置改为「设备级」（owner 2026-10-11 重申「个人空间是设备级」，走「甲：先写方案」）**：⭐ 口径＝监听地址／配对暗号／口令**一处填好、所有个人空间共用** ✓；⛔ **团队空间本期不动**（它逐空间是有意的）。⭐ 实测三处落点：`mesh_bind`／`mesh_token`（设置表，键含 `space_id`）／`mesh_room`（`meta.sync_profiles.ws_id`）／已认对端（`mesh_paired_devices.space_id`）⇒ ⭐ **复用已有的 `'ws-personal'` 那一行**，⛔ 不新造键（造第二个「个人」键＝又一份真相源）。含**迁移规则**（取最近改过的那份、对端取并集、⛔ 旧行不删 ⇒ 可回退）、**判据 5 条**（先写先红）、**施工顺序 6 步**、⭐ **两个待量点**（设置表有没有更新时间／`'ws-personal'` 在真实库里在不在）＋ ⭐ 与「搬家 Round 2」合并做 ⇒ 因为是设备级 ⭐ **不需要空间选择器** ✓ |
| [plans/2026-10-11-device-identity-keys.md](plans/2026-10-11-device-identity-keys.md) | ⭐ **方案：每台设备一把自己的钥匙（Ed25519）—— 让「信任」有方向、且只有被信任的那台拿得走**（owner 2026-10-11 拍 ③）：⭐ 现状实测＝门的名单里存的是 **`sha256(共用的那串口令)`** ⇒ ①分不出"是哪一台"（"单向"只是"哪边登记过"的假象）②**知道口令的第三方照样能拿** ③"逐台撤回"名不副实（每行哈希相同 ＋ 发现层每秒把哈希并回内存）。⭐ 形状：每台一对 Ed25519（私钥不出本机、公钥随公告走 ✓，⛔ 不违反"口令不上线"）；**信任 ＝ 把对方公钥记进自己那份名单**；门从"集合成员判定"改成**验签 ＋ 按设备查名单**；名单**复用** `mesh_paired_devices`（只加一列 `pubkey`，加法迁移）。⭐ **私钥存哪**：三个选项与代价摆开 ⇒ 本轮选**明文进 `meta.sync_state`**（与今天的口令同一保护级、随时可用；⚠️ 已知代价如实写：能读 `meta.db` 就能冒充这台设备 ⇒ 想抬这一档是**另一片**）。⭐ 三步（钥匙落盘／公钥上广播抬 wire 版本／门验签）＋ ⚠️ **两条待 owner 拍**（旧卡什么时候停认／认钥匙要不要当面核对）。✅ 零新依赖（`ed25519-dalek` 已是直接依赖） |
| [plans/2026-10-23-sync-while-locked.md](plans/2026-10-23-sync-while-locked.md) | ⭐ **方案（待拍板）：锁定态同步 ——「不解密，就不能同步吗？」**（owner 2026-10-23 拍「长期修」）：现状是**两道闸叠起来**的结果，不是漏做 —— ① 同步要读空间库，而库是 SQLCipher、钥匙由主口令派生只在内存（`space_crypto.rs:251`）② 「锁着不许产生明文」是写明的安全性质（`architecture.md` §同步 ＋ `2026-09-23-encryption-scope-decision.md` §3.3③）。⇒ 要动只能动①。三个候选：**甲** OS 钥匙串托管主密钥（降级到 OS 账户 ＋ 三平台分支）／**乙** 给设备私钥再包一份（⛔ 设备私钥本就明文在 `meta.db` ⇒ 等于没加密）／**丙 ⭐ 密封外挂日志＋盲搬运**（写入时把变更封好放进 `meta.db` 的 `mesh_outbox`，锁定态只搬运密封包、不解密不产生明文，解锁后 drain 走**现有** apply/CRDT）。含**为什么不降级**（wire 与盘上都只有密文，新增暴露只有元数据）、**代价**（7 处 `INSERT INTO changes` 要收敛成 1 个 helper／载荷存两份要定上限／「锁定＝搬运，不是能看」要写死）、**三个待拍板**、**S1–S4 切片与各自判据**、以及「一个锁着的空间把整扇门按死」这条缺陷在 S3 顺带消失 |
| [plans/2026-10-24-personal-multi-space-lan-sync-plan.md](plans/2026-10-24-personal-multi-space-lan-sync-plan.md) | ⭐ **方案（已立项，未实施）：个人版「全空间」局域网多端同步 —— 一次一个空间的限制怎么拿掉**（owner 2026-10-24 要求「全空间能同步」）：根因三条（都有出处）① `sync_profiles` 行是入场券，实测 6 空间只有 3 有行 ⇒ 其余不公告不进轮次；② 所有个人空间共用同一个设备级房间号（`sync.rs` 的 `mesh_scope_at`），而窗口连接表按它做键、`add_space` 遇键已存在**静默跳过** ⇒ 窗口一次只服务一个个人空间；③ 公告/匹配按名字且融合要求「同名＋personal」。推荐 **A：一空间一子房间号** —— `room_for = sha256(seed ‖ 空间稳定键)`，两端可算、窗口天然多挂、路由不改；配套补档案行迁移、公告加 `caps=room2`、后台轮遍历全部空间、附件按房间路由、旧对端只同步主空间并**如实说明**；备选 B（`name_sha` 路由）与不选方案（每空间一端口／轮转切空间／服务器）都写了理由。⭐ **含「传输/发现抽象层」一节**：`endpoint` 抽象（局域网直连 or 中继隧道）、发现源可插拔（UDP 广播 or iroh 目录）、与 iroh 中继的四个对齐点（**隧道按设备复用不按空间**／身份统一成一套设备身份／中继只决定跨网新连接放行、全空间同步**不依赖中继**／商业边界），并写明 relay 现状（只握手+许可判窗，**尚未经中继搬过同步载荷**）。含 P0–P3 施工单与逐条判据、风险回退、三条待 owner 拍板 |
| [plans/2026-10-25-relay-data-plane-minimal-plan.md](plans/2026-10-25-relay-data-plane-minimal-plan.md) | ⭐ **方案（实施中 · Step 1b 已做：4 个 JSON 调用点收敛；只剩附件流式那 1 处）：跨网中继「数据面」最小实现** —— 现状：中继服务端能跑、客户端能连能握手能判许可窗口，⛔ 但**没有一次同步载荷经中继搬过**。缝：`MeshPeer { device_id, base }` ＋ 全仓 **5 处** `format!("{base}{target}")`（`mesh.rs`）。⚠️ **先解的坑**：`lan::is_lan_base` **排除 127/8**（"回环不是网段里的别人"）⇒ 回环代理当端点会被过滤。四步：① 抽 `mesh::endpoint::{Endpoint, LanEndpoint}`（假端点注入判据，零行为变化）② iroh 隧道只搬字节（**需新增 `iroh` 依赖**；现有 lock 里只有 `iroh-relay`/`base`/`dns`，它们不能自己收发数据）③ 发现源第二个实现（`via: Broadcast/Relay`，`is_lan_base` 只对广播源生效）④ 许可门接在**建隧道之前**。**Step 1 已落**：`src-tauri/src/mesh_endpoint.rs`（`Endpoint`／`LanEndpoint`）＋ `pull_from_peer`／`fetch_peer_manifest`／`fetch_peer_keyring`／`fetch_peer_page` 四个调用点全部只认端点 ＋ 两条假端点判据（manifest／pull）；⛔ **附件字节那条（流式）未迁**。五条判据（先红）＋**三条已拍（owner 2026-10-25）**：`iroh` 只在 `--features relay` 里带（默认不带）／跨网不再加 payload 级加密但要判据钉住／`is_lan_base` 只对广播源生效不算放宽边界＋明确不做（中继目录／改中继仓／不动局域网直连） |
| [plans/2026-10-24-encrypted-space-auto-sync-plan.md](plans/2026-10-24-encrypted-space-auto-sync-plan.md) | ⭐ **方案（实施中 · P1/P2 已落、P3 未做）：加密空间自动同步（B1 新设备整体采纳 ＋ B2 多组公开材料合并）** —— 目标：换新设备不再手工导出/导入钥匙，**只在新设备输一次主口令**。安全红线：网线上只传**公开材料**（盐/参数/密文盒子/空间名），⛔ 不传口令、⛔ 不传裸空间密钥。P1 已落：钥匙袋 v2（多组＋v1 兼容＋`merge_from`＋空间名）、解锁按组派生主密钥（`masters_from_passphrase`/`verify_masters_against_keyring`/`session_masters`）、网格 `GET /mesh/keyring` 端点（与 pull 同鉴权）＋ `fetch_peer_keyring`（10 分钟节流）＋ `merge_material`（空袋整体采纳/非空并组/冲突保留本地）。P2 已落：解锁后**自动建**加密空间（`provision_spaces_from_keyring`：用盒中钥匙建 SQLCipher 库＋meta 行＋空同步档案）。P3 未做：锁着盲公告＋解锁后对账。含安全边界与判据清单 |
| [plans/mobile/2026-10-20-mobile-requirements-complete.md](plans/mobile/2026-10-20-mobile-requirements-complete.md) | ⭐ **移动端需求说明书（完整版 v2.4 · 1.92.24 现行）**：产品线结论／平台矩阵／**P0×10＋P1×13＋P2×8**（每条给可测验收口径与**现状**）／10 张效果图逐屏（05 不做）＋底边栏/首次配对／**浅色重设计视觉层已落地（真机观感待签）**／**空间包＋按块渲染已落地**／**手机编辑旧笔记未做**／iOS 打包已通、界面待验／非功能／验收与门禁（85 条）／交付版本合规／阶段进度／已知限制 |
| [plans/mobile/2026-10-20-mobile-tech-plan-complete.md](plans/mobile/2026-10-20-mobile-tech-plan-complete.md) | ⭐ **移动端技术方案（完整版 v2.4 · 1.92.24 现行）**：Tauri 原生壳＋**单一 IPC 桥**（不拆 core/uniffi 的原因）／形态判定／导航与外壳（快速记录无底栏/浮＋进记录屏）／共享内核现状（**493 处 `tauri::`／92 文件**）／**只读块契约 `kind/items/src`**／数据两条硬教训／服务器同步＋设备直连／安全／Android 构建签名与独立版号／**iOS 打包已通、界面待验**／**85 条门禁**／阶段与风险 |
| [plans/mobile/mockups/2026-10-20-redesign/README.md](plans/mobile/mockups/2026-10-20-redesign/README.md) | ⭐ **移动端 UI 重设计（2026-10-20 · 浅色明快卡片版）**：10 屏 SVG ＋ **07b/07c 空间包两档**（原生/Web）＋ index 联页预览；浅色 token 与诚实文案；✅ **视觉层已落地**，真机观感待签 |
| [plans/mobile/2026-10-20-ios-packaging-recipe.md](plans/mobile/2026-10-20-ios-packaging-recipe.md) | ⭐ **iOS 打包配方（2026-10-20 打通）**：代理必须先 export；4 个 SwiftPM 库必须手工 `ar` 组装（⛔ 别用合并版 `Tauri.o`）；vendor n0 补丁别动；产物/安装/`tauri ios init` 覆盖坑 |
| [plans/mobile/2026-10-08-mobile-requirements.md](plans/mobile/2026-10-08-mobile-requirements.md) | ⚠️ **历史稿（2026-10-08）**：移动端需求初版（**立项待裁决**／P0×6＋P1×5＋P2×4／最小切片）。**已被 2026-10-20 完整版取代**；其中「立项待裁决」「设备直连一轮都没搬过」等句子已过期 |
| [plans/mobile/2026-10-08-mobile-tech-plan.md](plans/mobile/2026-10-08-mobile-tech-plan.md) | ⚠️ **历史稿（2026-10-08）**：旧技术方案（**切 `crates/core`＋uniffi** 路线，**未采用**；435 处/78 文件已过期）。**已被 2026-10-20 完整版技术方案取代**，保留作分析存档 |
| [plans/mobile/2026-10-08-mobile-spec.md](plans/mobile/2026-10-08-mobile-spec.md) | ⚠️ **历史稿（2026-10-08，2026-10-10 更新过屏状态）**：把需求/效果图/技术方案合并的自足总篇。**需求与范围以 2026-10-20 完整版为准**；旧稿的「8 屏已落地」「07 先不接」「08 只读 v1」已被后续改动超前 |
| [plans/2026-10-29-shuyodoc-m1.md](plans/2026-10-29-shuyodoc-m1.md) | 单文档包 .shuyodoc M1 方案（只做单篇/导入永远新建/不带评论历史；含导入侧 7 条拒绝项与往返判据） |
| [plans/2026-10-29-agent-block-write-p2.md](plans/2026-10-29-agent-block-write-p2.md) | 外部 Agent 块级写面 P2 方案（锚点读面 + patch/insert/delete + expectedRev 冲突必拒 + 审计/权限） |
| [plans/2026-10-29-agent-capability-exposure-matrix.md](plans/2026-10-29-agent-capability-exposure-matrix.md) | 能力暴露矩阵（29 条注册表能力 × MCP 现状 × P0/P1/不暴露档位，含新增能力与分批验收） |
| [plans/2026-10-29-mcp-capability-feasibility.md](plans/2026-10-29-mcp-capability-feasibility.md) | 能力暴露底层可行性核对（B1 前置）：逐条「已有命令/需扩展/需新建/不做」 |
| [plans/2026-11-03-lan-discovery-port-fallback.md](plans/2026-11-03-lan-discovery-port-fallback.md) | 局域网发现端口「候选列表 ＋ 公告携带实际端口 ＋ 失败可见」：Windows 保留段吃掉 47821 时不再让发现层永久起不来（含 2026-11-03 真机读数） |
| [plans/2026-11-08-personal-sync-2.0-requirements.md](plans/2026-11-08-personal-sync-2.0-requirements.md) | ⭐ **个人版同步 2.0 需求说明书（实施中；§12/§13 进度按契约标注）**：局域网同步、私有中继、后台常驻与 MCP 边界；P0 解耦 → P1 体验 → P2 私有中继 → P3 daemon/QUIC；U1–U4/A1/F1 的落地状态见各契约 |
| [plans/2026-11-09-personal-sync-2.0-implementation-status.md](plans/2026-11-09-personal-sync-2.0-implementation-status.md) | ⭐ **个人版同步 2.0 实施状态（2026-11-15 复核）**：P0–P3 已落项/判据、跨机真机读数（含 QUIC 直连与 relay TLS）、U1–U4 真机进度、F1 端到端、未验项单列；**2.1.15 已打 tag，Release 的 macOS 公证待 Apple 协议** |
| [plans/2026-11-12-personal-sync2-handoff.md](plans/2026-11-12-personal-sync2-handoff.md) | ⭐ **个人版同步 2.0 交接单（换会话/换机器必读）**：dev/main 047ba801 / tag v2.1.15（GitHub Release 已发三平台，macOS 待协议）/ 更新通道待运营、已收口读数、未完成顺序、红线与待拍板、常用命令、已知坑 |
| [plans/2026-11-12-u1-invite-pairing-contract.md](plans/2026-11-12-u1-invite-pairing-contract.md) | ⭐ **U1 邀请式配对 —— ✅ 已完成（片1–4，2026-11-12 真机双向）**：邀请＝`DevicePairPayload`＋`exp`(10min)/`nonce`(128bit)/`sig` 的一次性凭证（①=A 不带材料 / ②=A 默认免核对 / ③=A 不做短码）；四条命令＋界面＋台账；真机读数见 `implementation-status §2.4` |
| [plans/2026-11-12-u2-device-lifecycle-contract.md](plans/2026-11-12-u2-device-lifecycle-contract.md) | ⭐ **U2 设备生命周期（撤销）—— ✅ 已完成（片 1–3，2026-11-12 真机双向）**：撤销立刻生效（对端 401）＋ 文案补「副本删不掉/无法远程擦除/要重新配对」＋ 被移出提示（`peerRemovedHint`，真机抓到撤销会反向通知删卡并修正两种文案）；恢复双向通过（对端 `fetched=1 applied=1`）；密钥轮换明确非目标 |
| [plans/2026-11-12-u3-failure-recovery-contract.md](plans/2026-11-12-u3-failure-recovery-contract.md) | ⭐ **U3 失败自动处理与建议 —— 契约已拍板；片 1–3 已落地、片 4 部分通过**：`retry_plan`（60→120→300→600 s 封顶、身份类零重试）、后台接入、失败行一句话＋按钮；⚠️ 60 s 间隔与 401 零重试以纯函数真值表为准（真机窗口未取到干净读数） |
| [plans/2026-11-13-u4-conflict-guidance-contract.md](plans/2026-11-13-u4-conflict-guidance-contract.md) | ⭐ **U4 冲突裁决引导 —— 契约已拍板（①=B 摘要+≤40 字片段 / ②=A 只自动安全情形 / ③=A 仅一页内批量 / ④=A 给推荐+理由）；片 1–3 已落地、片 4 部分通过**：冲突条显示摘要＋建议/两难＋主推荐按钮＋一页内批量（带影响块数确认）；真机 UI 已用夹具冲突行取证（摘要/建议/两难/批量确认/逐块执行），两机真冲突待人工窗口；⛔ 不回正文原文 |
| [plans/2026-11-13-a1-shadow-observation-runbook.md](plans/2026-11-13-a1-shadow-observation-runbook.md) | ⭐ **A1 CRDT 灰度 —— 影子观察 runbook（待执行；窗口 2026-11-14 重算，最早 2026-11-21 可判）**：每天记 7 天 total/withState/equal/differ/differPending/differUnexplained；判定需 ≥7 天且 differUnexplained 合计 0；⛔ 不抄正文 |
| [plans/2026-11-14-a1-shadow-equal-zero-rootcause.md](plans/2026-11-14-a1-shadow-equal-zero-rootcause.md) | ⭐ **A1 `equal=0` 根因 ＋ 修法 A 已落地（2026-11-14）**：落盘 block 带 `blockRev`、CRDT 投影不带 ⇒ 影子比对口径系统性偏差，旧观察数据作废；已改为比对前忽略 `blockRev`（判据 ⑯⑰⑱），7 天窗口从 11-14 重新起算（最早 11-21 收口） |
| [plans/2026-11-15-enterprise-edition-matrix.md](plans/2026-11-15-enterprise-edition-matrix.md) | ⭐ **企业版版本矩阵（标准版/增强版/行业版）—— 草案待评审**：三个对外 SKU 的边界（标准=professional 不含 iroh；增强=标准+iroh 跨网；行业=industry+行业包）、identifier/更新通道/产物命名互不串、升级路径、可机器核判据与 4 个待拍板项；底座仍是同一内核、只允许配置差异 |
| [plans/2026-11-18-sync2-phase0-baseline.md](plans/2026-11-18-sync2-phase0-baseline.md) | ⭐ **§13.12 Phase 0 基线（已量，2026-11-18 本机只读日志）**：`[sync-metrics]` 1,463 轮 → p50 32ms / p95 81ms / max 15,158ms（>1s 7 条）、缺口 2 轮、`recovered_after_ms` 一次没出现；**同日补埋点**（`[sync-latency]` 两段：保存→公告发出 / 收到对端公告→该轮跑完，默认不打、⛔ 不拼端到端）；**真读数**：保存→公告 **238 / 123 ms**，另有一次 **74,386 ms** ⇒ **双峰**；**根因已取证**（A 9 空间串行一轮几十秒 ＋ B 保存的唤醒只排队不发公告）＋ **修法 B 第二版已落地复测**（**125 / 48 / 78 / 60 ms**，公告 45 行无风暴；⚠️ 第一版每 tick 重播 4,311 条，被复测当场否决、从未推送；A 未修）；⚠️ 只有 1 台对端、「耗电/换网恢复」仍无埋点；工具 `scripts/measure-sync-baseline.mjs`（没量到 ⇒ exit 2）＋判据 15 条（含 CRLF 真行）＋Rust 1 条 |
| [plans/2026-11-19-u4b-lineage-in-payload.md](plans/2026-11-19-u4b-lineage-in-payload.md) | ⭐ **U4-B 方案（2026-11-19）**：把「血统指纹」带进同步载荷 —— 冲突时**不许先覆盖本机那版**（现状：LWW 先覆盖、横幅再问，原样保留 那句在真机上不成立）。含载荷改法／四格判定／四片落地／两机验证配方／风险 |
| [plans/2026-11-20-f2-anti-entropy-design.md](plans/2026-11-20-f2-anti-entropy-design.md) | ⭐ **F2 反熵设计稿（2026-11-20，含「要不要做」的判断）**：真实理由是**锁着空间的密封镜像只有 7 天** ＋ **静默**（pull 回复没有「最老还有哪条」）⇒ 离线/未解锁超 7 天会**永久丢段且无人知道**；⚠️ 订正：不是「多台对齐慢」（跳过只迟到不丢）。落地顺序 F2-0 加 `min_seq` 只报不修 → F2-1 保留期挂钩 → **F2-2 段清单/定向补齐暂缓** |
| [plans/2026-11-22-a1-grayscale-recommendation.md](plans/2026-11-22-a1-grayscale-recommendation.md) | ⭐ **A1 块级合并灰度 —— 建议（草案，待 2026-11-25 拍）**：先纠正「没有合并开关」；G0 实现→G1 自用（3 天）→G2 单空间→G3 默认；回滚不迁数据；明确停止条件与观测指标；11-25 只拍「是否开工/批次」 |
| [plans/2026-11-22-s2-s1-recovery-acceptance.md](plans/2026-11-22-s2-s1-recovery-acceptance.md) | ⭐ **S2 换网 / S1 唤醒恢复 —— 真机验收操作单（待执行）**：前置（两台设 env 重启）、换网/唤醒步骤、记录格式、停止条件、回滚；目标换网 ≤30s、唤醒 ≤15s；需 owner 双手 |
| [plans/2026-11-22-sync2-closeout-plan.md](plans/2026-11-22-sync2-closeout-plan.md) | ⭐ **同步 2.0 收口计划（A1 移 2.x，11-26 发 2.0）**：范围（G1–G5 + U3/U4 片4 + 发版/通道）、移出项（A1/S1 心跳/F3 扇出/ACME）、11-22→11-26 排期、发版前检查、风险与回滚 |
| [plans/2026-12-03-mcp-full-test.md](plans/2026-12-03-mcp-full-test.md) | ⭐ **MCP 功能全面测试（真机 2.1.19）**：通道 6/6、桥 6/6、61 工具面；读 32/34 实测通过；写＝草稿+确认模型；含 3 条 P2/P3 发现与未测清单 |
| [plans/2026-12-06-2.1.23-ops-publish.md](plans/2026-12-06-2.1.23-ops-publish.md) | ⭐ **2.1.23 发版**：体检/提交守卫/依赖清理（无用户可见功能变化）；记了两个「推完必须核 ls-remote」的流程坑 |
| [plans/2026-12-05-2.1.22-ops-publish.md](plans/2026-12-05-2.1.22-ops-publish.md) | ⭐ **2.1.22 发版**：批量下载上线；9 件资产（三签名+web.zip 自动）；交付包含 gitcode 直达清单 |
| [plans/2026-12-04-2.1.21-ops-publish.md](plans/2026-12-04-2.1.21-ops-publish.md) | ⭐ **2.1.21 发版**：首个自带 Web 构建的 Release（9 件资产、三个签名自动挂）、MCP 两处行为修正；交付包含 gitcode 直达清单 |
| [plans/2026-12-04-2.1.20-ops-publish.md](plans/2026-12-04-2.1.20-ops-publish.md) | ⭐ **2.1.20 发版 ＋ 更新清单交付**：tag/8 件资产（含补传的 win/linux 签名）、latest.json 三平台、shuyo.cn 通道仍 2.1.17 待运营上传 |
| [plans/2026-12-03-2.1.19-ops-publish.md](plans/2026-12-03-2.1.19-ops-publish.md) | ⭐ **2.1.19 发版与运营（桌面独发）**：tag/commit 可核、6 件资产、CI 全绿；**更新通道仍 2.1.17** 的运营缺口与补法 |
| [plans/2026-12-03-2.1.19-release-material.md](plans/2026-12-03-2.1.19-release-material.md) | **2.1.19 口径素材**：给用户的白话（代码块七处修复 ＋ 绘图块同步）、已知未验项、技术要点 |
| [plans/2026-12-03-lexical-054-upgrade-record.md](plans/2026-12-03-lexical-054-upgrade-record.md) | ⭐ **Lexical 0.54 升级实测**：4305 测试通过/67 门禁/真 Chromium 5/5；六组改动逐条（Prism 搬家、泛型 13 处、空 root 守卫、导出转义、警告归因、dist 补丁脚本化）＋ 未做清单 |
| [plans/2026-12-03-lexical-upgrade-analysis.md](plans/2026-12-03-lexical-upgrade-analysis.md) | ⭐ **Lexical 升级利弊（0.50→0.54）**：硬事实＋收益/代价/风险＋三条路线估时（不动／升 0.53／升 0.54／只补 CJK 标点）＋ 建议与验收清单 |
| [plans/2026-12-02-2.1.18-ops-publish.md](plans/2026-12-02-2.1.18-ops-publish.md) | ⭐ **2.1.18 运营发布清单（待执行）**：GitCode 7 资产（含 web.zip 与 sha256）/ 通道推到 2.1.18 / 一条命令自检 / 可抄文案 / 缺件说明（Android 暂停） |
| [plans/2026-12-02-2.1.18-release-material.md](plans/2026-12-02-2.1.18-release-material.md) | ⭐ **2.1.18 发版素材（草稿）**：五条用户能感知（数据体检/连接体检/冲突解释/内容草稿/MCP 收尾）＋ 默认值变更 ＋ 发版清单（含"先等 CI 绿再打 tag"的 2.1.17 教训） |
| [plans/2026-12-01-ops-suggestions-triage.md](plans/2026-12-01-ops-suggestions-triage.md) | ⭐ **运营建议核对与处置（12-01）**：MCP 三条逐条实测（pageId 指路／超限确认文案／行 id 同值双名）已修；三条主张的接受度与估时；**四项默认值待 owner 拍** |
| [plans/2026-12-01-2.1.17-ops-publish.md](plans/2026-12-01-2.1.17-ops-publish.md) | ⭐ **2.1.17 运营发布清单（待执行）**：GitCode Release（7 个资产含 web.zip）/ 更新通道 / 一条命令自检 / 可抄文案 / 缺件说明（Android 暂停） |
| [plans/2026-11-22-2.1.16-ops-publish.md](plans/2026-11-22-2.1.16-ops-publish.md) | ⭐ **2.1.16 运营发布清单（待执行）**：GitCode Release（5 资产）＋ `/app/latest.json` 推到 2.1.17；发版脚本命令、`check-release-state` 判据、回滚与令牌纪律 |
| [plans/2026-11-28-u4-crdt-path-conflict-gap.md](plans/2026-11-28-u4-crdt-path-conflict-gap.md) | ⭐ **U4 缺口：CRDT 快捷路径上"同块双改"是静默 LWW**（内容级路径才可见/可裁决；含落地四步与四条判据） |
| [plans/2026-11-30-a1-window-readings.md](plans/2026-11-30-a1-window-readings.md) | ⭐ **A1 影子窗口逐日读数（11-23…11-29，危险计数全 0）**：收口证据副本 |
| [plans/2026-11-22-2.1.16-release-material.md](plans/2026-11-22-2.1.16-release-material.md) | ⭐ **2.1.16 发版素材（交运营）**：版本/日期/类型/主题、用户可感知改动、老用户提醒、产物清单（含补产 Web zip 与 sha256、macOS 缺件原因）；角色边界与后续分工 |
| [plans/2026-11-22-sync2x-fast-roadmap.md](plans/2026-11-22-sync2x-fast-roadmap.md) | ⭐ **个人版同步 2.x 快速路线（尽快接近全部）**：S1 心跳/F3 扇出与带宽/A1 CRDT/relay ACME/U3-U4；四周可滚动排期、默认关+回滚+判据、三条线并行、需 owner 的窗口 |
| [plans/2026-11-22-a1-g0-design.md](plans/2026-11-22-a1-g0-design.md) | ⭐ **A1 G0 设计稿（已实现，保留为设计依据）**：同血统块级自动合并、失败保本地、血统不相容仍拒绝；现行默认值见「12-01 进展复核」关/回滚/判据/影子窗口重启/风险止损 |
| [plans/2026-11-24-a1-g1-grayscale-plan.md](plans/2026-11-24-a1-g1-grayscale-plan.md) | ⭐ **A1 G1 灰度预案（已拍板：新空间开 / 老空间关 / 先两台一周）**：仅明文空间＋空间级开关；7 天窗口前置已完成、分批、每日判据、回滚边界 |
| [plans/2026-12-01-personal-edition-status-review.md](plans/2026-12-01-personal-edition-status-review.md) | ⭐ **个人版规划与进展（12-01 复核）**：2.0 主链已发 2.1.17；2.x 四刀状态表（A1/U4 已成，S1/S2/F3 默认关待拍）；**dev 领先 main 67 笔未发**；卡点与陈旧文档清单 |
| [plans/2026-12-01-mcp-deep-check.md](plans/2026-12-01-mcp-deep-check.md) | ⭐ **MCP 深度检查**：真机实测链路/61 工具（34 读+27 写）/六关授权/档位联动/写路径（dryRun+草稿+审计）；发现 4 条（2 已修：外部拒绝话、token 不降权） |
| [plans/2026-12-01-2.1.17-release-material-draft.md](plans/2026-12-01-2.1.17-release-material-draft.md) | ⭐ **2.1.17 发版素材草稿**：用户能感知改动（同块并发不再静默/裁决按钮可点/裁决即时生效/新空间默认开）、老用户提醒与 CHANGELOG 草稿；**待 owner 拍版本号与日期** |
| [plans/2026-11-24-2.1.17-release-checklist.md](plans/2026-11-24-2.1.17-release-checklist.md) | ⭐ **2.1.17 发版检查单（候选）**：A1 默认关/空间开关、F3/S1 默认关能力；前置、版本、Web zip、macOS、通道与回滚 |
| [plans/2026-11-22-u3-u4-real-machine-sheets.md](plans/2026-11-22-u3-u4-real-machine-sheets.md) | ⭐ **U3/U4 片4 真机操作单（待执行）**：U4 块级同块冲突造法/读数/判据/留证；U3 60s 重试与 401 两条路径；止损与回滚 |
| [plans/2026-11-25-f3-bandwidth-adaptive.md](plans/2026-11-25-f3-bandwidth-adaptive.md) | ⭐ **F3-b 带宽自适应第一刀（默认关，不启用）**：用「变更行 + 附件」字节决定公告扇出档位（2/4/8，每轮减半回落）；口径五条、档位表、**真机读数（接线过；附件不进 bytes ⇒ 已补独立读数 `[sync-metrics-attach]` 并计入输入；4/8 档待补测）**、回滚 |
| [plans/2026-11-08-personal-sync-2.0-p3-adr.md](plans/2026-11-08-personal-sync-2.0-p3-adr.md) | ⭐ **个人版同步 2.0 P3 落地 ADR（草案；DEC-A..E 已按推荐拍板 A）**：daemon 两段式/DB 单写者/回环 IPC/托盘/升级；lan-quic feature 拆分、单 iroh 端点、UDP 公告带 quic_addrs、HTTP 退出 C1–C4；CRDT 影子闸/space_uid/不首刀清单；MCP 无 UI 危险写三档；阶段判据、R1–R8 与不建议清单 |

> ⚠️ **2026-09-29 追改**：上表里 [`keyring-step0-workorder`](plans/2026-09-23-keyring-step0-workorder.md) 那行末的
> 「还差 **0b** 公开材料可同步」**已作废** —— 0b 那条（经服务器搬钥匙袋）**已整条删除**
> （`851c1a7b`）⇒ 今天换设备**只走配对码**，**不欠 0b**。
| [sync-multidevice-test.md](sync-multidevice-test.md) | **跨机器多端同步会合测试**（Windows ⇄ Mac，服务器放 Mac）：两侧各一条命令、互相等、各自出 PASS/FAIL；含 Mac 侧起服务端/发设备密钥/真客户端肉眼确认的步骤、常见不通过的四种原因、以及"还剩什么没覆盖"（冲突合并 / 跨机附件 / 断网重连） |


## 竞品对比

| 文档 | 内容 |
|---|---|
| [compare-obsidian-siyuan-shuyonote.md](compare-obsidian-siyuan-shuyonote.md) | **Obsidian / 思源笔记 / ShuyoNote** 三方对比与定位 |
| [compare-flowus-wolai-notion-shuyonote.md](compare-flowus-wolai-notion-shuyonote.md) | **FlowUs / Wolai / Notion / ShuyoNote** 四方对比与定位 |
| [plans/2026-10-30-cross-space-write.md](plans/2026-10-30-cross-space-write.md) | 跨空间写设计：方案 A/B/C 对比、每空间副作用、回滚开关、判据；待拍板 |
| [plans/2026-10-30-ai-hidden-spaces.md](plans/2026-10-30-ai-hidden-spaces.md) | AI 不可见空间清单设计：存 meta.db sync_state JSON、dispatch 单一拦截点、当前空间被隐藏的处理、回滚与判据；待实现 |
| [plans/2026-10-30-cross-space-write-v3.md](plans/2026-10-30-cross-space-write-v3.md) | 跨空间写 v3 / 导出跨空间 / 超限确认 UI 的施工拆解（A1–A4/B/C、判据与风险）；待实施 |
| [plans/2026-10-30-package-format-final.md](plans/2026-10-30-package-format-final.md) | 包格式一步到位定稿：.shuyodoc v1.1（纯新增字段/checksums 自保护/数据库命名空间）＋ .shuyospace 完整设计（tree 权威附件权威/导入原子/limits）＋ 错误码与 M1.1–M3 计划 |
| [plans/2026-10-30-note-metadata-and-title-polish.md](plans/2026-10-30-note-metadata-and-title-polish.md) | 元数据区与长标题落地方案：属性区 P0/P1（计数/系统字段只读/类型化/入口收敛/底部出处合并）＋长标题阈值与截断分流＋文件名与 URL slug＋props 进包提案＋批次 B1–B6 与判据命令 |
| [plans/2026-10-30-appcss-deep-audit.md](plans/2026-10-30-appcss-deep-audit.md) | App.css 深度审计与优化方案：27.4k 行/814KB 单文件实测、六类问题（半迁移 token/三套刻度不统一/344 死 class/31 未定义变量/160 内联样式）、P0–P3 分阶段与目标指标 |

## 设计交付（design）

> 完整的 UI/UX 设计交付索引见 [design/README.md](../design/README.md)。

| 文档 | 内容 |
|---|---|
| [../design/design-system.md](../design/design-system.md) | **设计系统 v2**：色彩/字体/间距/圆角/阴影/动效 tokens + 组件规范 + 无障碍 |
| [../design/ux-flows.md](../design/ux-flows.md) | **UX 流程**：12 条用户旅程 + 空/加载/错误/边界态 |
| [../design/implementation-plan.md](../design/implementation-plan.md) | **落地实现计划**：文件级改造清单 + 验收标准 |
| [../design/sync-panel/README.md](../design/sync-panel/README.md) | **同步面板 · 高保真效果图（成套 10 张）**：按最新个人版／团队版／企业／信创口径画的**目标形态**（⚠️ 非产品截图）；含生成脚本（自带**字体探测**与**字形闸门**）＋ 画图约定（含「每张图必须先回答的三问」）|
| [../design/sync-panel/ui-spec.md](../design/sync-panel/ui-spec.md) | **同步面板界面规格**：⛔ **个人空间不绑服务器**（三条同步路：设备直连／中继（付费）／手工拷贝）／✅ 团队空间可绑服务器（一空间一台、多空间可指同一台、一设备可多台、⭐ **同一时间只有一台【当前组织】**）／⭐ **账号设备级 vs 同步空间级**的分工／⛔ **四种状态不许互相伪装**／配对＝**比对码 20 位**；逐张写对象类 · 状态类 · 出处 · **可核判据** |
| [../design/README.md](../design/README.md) | UI/UX 设计交付总索引（设计系统 / UX 流程 / 高保真原型 / 实现计划） |
| [../design/logo/README.md](../design/logo/README.md) | **应用 Logo**：应用图标 / 单色图形 / 字标 / 主图 |

## 工程开发（development）

| 文档 | 内容 |
|---|---|
| [development.md](development.md) | **开发指南**：技术栈与目录 / 环境准备 / 运行（web·桌面·构建）/ 测试与验证权威循环（`scripts/smoke-web.mjs` + `tsc` + `vite build` + `cargo check`）/ **版本号提升规则** / CHANGELOG 与文档约定 / 常见坑（UTF-8、autocrlf、强刷、pwsh 退出码、缓存） |
| [SM-CRYPTO-DELIVERY.md](SM-CRYPTO-DELIVERY.md) | **国密（SM 系列）交付说明 · 按平台分列**：交付文本要照抄的**边界声明**（数据面国密／传输层标准 TLS／控制面与摘要不换，别写成"全链路国密"）＋ 密文格式 v0/v1/v2 与套件常量 ＋ **跨实现黄金向量** ＋ 各平台现状矩阵（应用层 vs 库级一列分得清）＋ 已取证清单（每条带判据与读数）＋ 未取证清单（写明归属：provider＝AMD、MSVC＝Windows、真机＝人手）＋ 构建/验证命令（含 `OPENSSL_DIR` 与 `cargo clean -p libsqlite3-sys` 那个坑）＋ 升级运维须知 |
| [INDEX.md](INDEX.md) | **生成物**：门禁/方案/生成物/旧账四处一览（`node scripts/gen-inventory.mjs` 生成，`check-inventory` 守新鲜度） |
| [TESTING.md](TESTING.md) | **回归测试体系**：门禁清单的单一事实来源（`scripts/lib/gates.mjs`）/ `pnpm verify` 一键本地验收 / 断言数基线 `tests/baseline.json`（只增不减是硬校验）/ 结果公开在 step summary 与 artifact / **覆盖边界**（`sync-*-regression` 在私有服务端仓库、GitCode 只跑纯 Node 组） |
| [JOINT-ACCEPTANCE.md](JOINT-ACCEPTANCE.md) | **三平面联合验收**（国密 × 全库 AI 覆盖 × 块级 CRDT）：为什么"分开绿 ≠ 一起绿" / **准入三态**（就绪·未就绪·未实查，未实查不算红）＋ 就绪面板 `node scripts/joint-acceptance.mjs` / **联合格子 j1–j8**（跨平面、责任方、判据与下限、`▶`已落地 `✎`施工单 `◻`真机）/ j1 已落地（快照带血统与覆盖度）/ 真机剧本 / 已知缺口 |

## 社区互动（社区接入）

| 文档 | 内容 |
|---|---|
| [community-integration-status.md](community-integration-status.md) | **验收记录与现状**：深链 / 拿回内容 / 导入产物 / 插件分发四块——哪些已验过、用什么验的（含真机与线上证据）、还差什么，以及七条踩过的坑（每条都对应一个门禁）。交接时看这一份，不必翻聊天记录 |
| [plugin-hosting.md](plugin-hosting.md) | **托管方怎么发**：索引与签名怎么签、缓存头规矩、**先传包后传索引**的上传顺序 |

## 变更记录（changelog）

- [CHANGELOG.md](../CHANGELOG.md) —— **版本变更日志**（Keep a Changelog 格式，`v1.6.0` 起，当前 `v2.1.23`）。

## 约定

- 功能规划、竞品分析、产品定位归 `docs/`；像素级 UI/UX 设计交付归 `design/`。
- 里程碑完成的规划会标注 [x] 并补充「实现」要点，对应到具体文件/命令。
- 版本演进以 `CHANGELOG.md` 为准，`docs/` 文档聚焦"是什么 / 为什么 / 怎么做"。

### 文档体系的四条**可执行**规矩（不是口号，门禁会拦）

| 规矩 | 谁在拦 |
|---|---|
| **新增一篇方案，必须登记进上面「方案与规划（plans）」表**（右列写一句"这篇讲什么"） | `node scripts/check-doc-links.mjs` —— 判据＝`docs/plans/*.md` 与表行**一一对应**；⚠️ **只在正文里提一句不算登记**（判据只认表行），理由见 `scripts/lib/docs-index.mjs` |
| **相对链接必须可达**（把路径按「自己在 `docs/` 根目录」来写会指错：例如写成 `plans/xxx.md`，正确写法是 `xxx.md`） | 同一个脚本的**死链判据**（125 个 .md / 681 条链接） |
| **「快速导航」表左列必须是「我想了解…」，不能是文件路径** | 同一个脚本的**形态判据**（两张两列表长得一样、语义完全不同，插错栏死链判据抓不到） |
| **公司运作 / 合规 / 法务 / 商业化 / 上线推广材料不进公开仓** | 走人工判据：进私有仓 `shuyonote-sync-server`；⚠️ 因此上面那张表里**允许**出现指向私有仓的 `plans/x.md` 路径，**反向判据（提到的必须存在）刻意不判** |
| **新增不变式必须满足 `specs/INVARIANTS.md` 的准入**（能指到一条会红的判据 ＋ 有「看过它红」的证据） | ⚠️ **目前是人判据 —— 本表不假装有门禁**：机械化那一步是「生成器 ＋ 等值门禁」，写明在 [specs/README.md](specs/README.md) §现状；在那之前，靠的是**没人会给一条没有判据的规矩写 `✅`** |
| [specs/2026-10-09-multidevice-merge-semantics.md](specs/2026-10-09-multidevice-merge-semantics.md) | **多端同步语义**：个人空间的**同名融合**（按**空间名称**、⛔ 不含团队空间）＋ 中继与设备直连两条**送达**的分层；含 8 条判据（J1–J8）与 8 条**待定** |

> 这四条都跑在 `pnpm verify` 的 `contract` 组里（`check-doc-links`），也就是说**写文档和写代码同一套门禁**。

