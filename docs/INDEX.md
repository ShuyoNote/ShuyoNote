# 索引（`docs/INDEX.md`）

> **生成物，请勿手改**：由 `node scripts/gen-inventory.mjs` 生成，门禁 `check-inventory` 校验它与盘上逐字节一致。
> 想改内容 ⇒ 改源头（`scripts/lib/gates.mjs` / `docs/specs/INVARIANTS.md` / `docs/plans/*.md` / 生成器清单），再重新生成。

## 1. 规则（回归门禁），按不变量归纲

共 **89** 条；带「来由」**89** 条；能归到不变量的 **28** 条（28 个不变量）。

| 不变量 | 门禁数 |
| :-- | --: |
| INV-RELEASE-version-consistency | 1 |
| INV-RELEASE-version-parity | 1 |
| INV-CHANGELOG-structure | 1 |
| INV-CHANGELOG-gate-numbers | 1 |
| INV-RELEASE-tag-tree | 1 |
| INV-BRANCH-release-line | 1 |
| INV-IPC-web-commands | 1 |
| INV-PLUGIN-capabilities-parity | 1 |
| INV-DOC-links-and-index | 1 |
| INV-KB-ontology-generated | 1 |
| INV-CRDT-pending-per-seq | 1 |
| INV-KB-derived-rebuildable | 1 |
| INV-KB-apiversion-bump | 1 |
| INV-KB-tool-desc-clean | 1 |
| INV-DOC-gate-registry-names | 1 |
| INV-RELEASE-sm-pipeline | 1 |
| INV-CI-gitcode-platform-rules | 1 |
| INV-UI-overlay-registry | 1 |
| INV-TOOLING-ps1-encoding | 1 |
| INV-INSTALL-nsis-fork | 1 |
| INV-PDF-worker-shim-order | 1 |
| INV-ANDROID-ocr-assets | 1 |
| INV-DEEPLINK-protocol | 1 |
| INV-STORE-derived-writers | 1 |
| INV-STORE-doc-content-layer | 1 |
| INV-UI-prism-single-path | 1 |
| INV-RUST-deadcode-receipts | 1 |
| INV-SM-registry-clean | 1 |

| 门禁 | 组 | 不变量 | 守什么 | 来由（事故/决定） |
| :-- | :-- | :-- | :-- | :-- |
| `check-headless-backup` | contract | — | 无头备份（--backup-once）的接线还在不在 | 2026-10-09：自动备份 P3 的「无头」接线**接上了却出不了包** —— `main.rs` 分流 ✓、`lib.rs` 入口 ✓、编译过 ✓、进程自… |
| `check-versions` | contract | INV-RELEASE-version-consistency | 版本号一致性 | 版本号散在 6 处（package.json / Cargo.toml / tauri.conf.json / 两处 README / CHANGELOG），只… |
| `check-changelog-version-parity` | contract | INV-RELEASE-version-parity | CHANGELOG 已发布标题与版本文件同改 | 2026-09-20：一笔提交只把 CHANGELOG 顶部那节写成 1.91.10（没动三个版本文件）⇒ dev 上 `check-versions` 红，而… |
| `check-changelog` | contract | INV-CHANGELOG-structure | CHANGELOG 结构 | CHANGELOG 真实出过两次：① `## [1.66.0]` 出现两段（f9e07e2 补写 1.67.0 时多插了一个段头，正文与 1.67.0 逐字重复… |
| `check-changelog-numbers` | contract | INV-CHANGELOG-gate-numbers | CHANGELOG 门禁数字（与基线一致） | 发版说明里的断言数一直靠人从终端抄：抄错了下一次改动后就成假话，而散文不参与构建，没人会发现 |
| `check-changelog-tags` | contract | INV-RELEASE-tag-tree | 每个 tag 的树自带本版台账段头 | 2026-08-31 一天里连发 7 个 tag（`v1.64.10` … `v1.64.16`），而**每一个的树顶格都还停在 `1.64.10`**（`v1… |
| `check-main-only-commits` | contract | INV-BRANCH-release-line | 发布线独占提交（漏在 main 上的开发改动） | 2026-09-25：`dev` 与 `origin/main` 分叉（dev 独有 208 笔、main 独有 7 笔），那 7 笔里**三笔带着开发线没有的… |
| `check-web-commands` | contract | INV-IPC-web-commands | 命令契约（web/桌面两侧） | 2026-09 漏掉过 approve_plugin：前端有契约、有 API、有按钮（插件被暂停后点「恢复」），而桌面 Rust 侧根本没注册这个命令 ⇒ 用户… |
| `check-capabilities` | contract | INV-PLUGIN-capabilities-parity | 能力注册表 | 能力注册表是 MCP/插件面的单一真源，但生成物（capabilities_gen.rs / *.meta.ts）与源（capabilities.json）会「… |
| `check-crdt-snapshot-contract` | contract | — | CRDT 加密快照的服务端接口契约（三条路由 ＋ 承重规则不许退化） | 2026-09-29 CRDT 盘点：E2EE 加密快照的协议可行性已验（尖刺 13/0），但服务端接口那一半只有散文施工单 ✗，而实现落在另一个仓 ⇒ 契约一… |
| `check-doc-links` | contract | INV-DOC-links-and-index | 文档相对链接 | docs/plans/*.md 里长期存在「按自己在 docs/ 根目录」写的链接 ⇒ 全是死链，而 markdown 不会报错。 2026-09-28 前只认… |
| `check-decision-ids` | contract | — | 决策编号（决策引用必须是 DEC-<n>，不许与需求的 D1–D4 撞车） | 2026-09-30：一次**独立**的可行性核验把【需求的 D1–D4（交付与部署：可自建／零依赖／AGPL／不许内嵌）】当成了待拍清单里的决策项 ⇒ **漏… |
| `check-web-deploy` | deploy | — | Web 版线上自检（GitHub Pages ＋ 国内主站：版本号与资源可达性） | 2026-09-29 实测：它此前**只挂在 package.json 的 check:web-deploy 上**——gates.mjs 没注册、CI 工作流… |
| `check-ontology-generated` | contract | INV-KB-ontology-generated | 本体表与能力注册表一致（生成物不许手改） | 2026-09-28：MCP 规格把 `isWrite: true` 当判据（**该字段在 capabilities.json 里出现 0 次** ✗；真实字段… |
| `check-invariants-pointers` | contract | — | 规格说能跑的不变式，必须点到存在且已注册的判据 | 规格表里写「今天能跑吗 = **能**（`check-xxx`）」是对人下的承诺 ✓。但文档与代码会各自漂移：判据被改名／被删／被摘出注册表之后，规格还在说「能… |
| `check-spec-judge-carriers` | contract | — | 规格点名的承重渠道必须真实存在（`check-*.mjs` ／ `mod::tests::name`）＋ §18.1 的 id 卫生 | 2026-09-30：`nearby-devices-spec` 那族按铁律**不进 `INVARIANTS.md`** ⇒ 既有 `check-invaria… |
| `check-crdt-plane` | contract | INV-CRDT-pending-per-seq | CRDT 平面：content_json 是 TEXT（老客户端只认 JSON）／CRDT 状态只进 BLOB 旁路表／Rust 不认识 CRDT／转换与合并各只有一份实现 | 混版本共存的**地基是三句话**（见 docs/specs/2026-09-29-crdt-mixed-version-degradation.md）：① co… |
| `check-locked-loud` | contract | — | 锁定 ⇒ 大声失败（稳定错误码 space_locked；不许映射成空） | 加密空间未解锁时，若把错误吞掉、返回空结果，用户看到的是「没内容」而真相是「你还没解锁」✗—— 他会以为数据丢了、去翻备份、去重装。实现其实早就有（plugin… |
| `check-mcp-host-authz` | contract | — | MCP 宿主面必须经**同一处**权限校验（不许第二条鉴权路径） | 2026-09-30：规格 §2 的 INV-MCP-single-authz 原本第四列是「❌ 无」✗ —— 而宿主面一旦自己开库或自己判权限，就长出**第二… |
| `check-mcp-bridge-stdout` | plugin | — | MCP 桥的 stdout 只许协议消息（行分隔 JSON-RPC：多印一行日志就把协议打断 ✗） | 2026-10-06（M1 收口 · 施工单 Task 3）：本仓此前**只有说明、没有这条判据** ✗ —— `check-mcp-bridge-dumb` … |
| `check-mcp-channel-judge` | contract | — | MCP 桥**只转发**：连不上/没开时如实报原因；`tools/list` 把宿主面给的清单原样翻成 MCP 工具；`tools/call` 转发到宿主面 `POST /call`（token/Origin/Host 的校验在 **App 那半** ✓） | 2026-09-30：规格 §2 的 INV-MCP-channel-guarded 原本是「❌ 无」✗。而本仓真栽过同族那次：docs/SECURITY.md… |
| `check-mcp-host-channel` | contract | — | MCP 宿主面那半通道：默认关 ＋ 只绑回环 ＋ token 从文件读 ＋ Origin/Host 恰好回环 ＋ 必须走唯一入口 | 2026-10-01：owner 裁定通道方向＝**② 桥 → App（App 当服务端）**（Task 5 笔记 §8）⇒ 监听这一侧从桥搬到了 App。而 … |
| `check-mcp-audit-single-ledger` | contract | — | 审计只有一本账（PLUGIN_AUDIT）且能力调用成功/失败都留痕；宿主面不许自建环 | 2026-10-01：INV-MCP-audited 要求「外部会话的每次能力调用与插件调用进**同一**审计轨迹」（需求 §9「谁读过我的库」）。它的主体标识… |
| `check-mcp-bridge-dumb` | contract | — | MCP 桥必须哑：不碰库／不判权限／不写审计／不摸权威形态 | 2026-10-01：INV-MCP-bridge-dumb 要求「桥只转发，不做权限/落库/审计决策」。它必须**独立**存在 —— check-mcp-br… |
| `check-mcp-bundle-resources` | contract | — | 安装包必须带全桥的相对 import（`bundle.resources` 漏一个 ⇒ 装完就是 ERR_MODULE_NOT_FOUND） | 2026-10-19（1.92.20 发版当天）：桥在 10-18 改成 `import { resolveEndpointFiles } from ./pat… |
| `check-kb-s1-search` | contract | — | S1 检索：同一次查询覆盖正文＋附件派生文本；索引不可用给稳定码 | 2026-10-01：R105=A 采用了知识层 Phase 1 的九条出口判据。S1 检索此前**只有阶段名、没有定义** ✗ ⇒ 本条把它变成两条可机核的出… |
| `check-kb-s1-search-parity` | contract | — | S1③ 两平台检索一致性：同一份夹具必须被 Rust 与 TS 两侧真消费（不许两份／空壳） | 2026-10-01：R105=A 采用了知识层 Phase 1 的九条出口判据，其中 S1 第③条「两平台**命中集合相等**（排序可比）」此前**没有任何判… |
| `check-design-doc-refs` | contract | — | 效果图点名的需求/不变式必须真实存在；每条 MUST 至少被一张图引用 | 2026-10-01：`design/enterprise-im/README.md` 里那张「覆盖哪几条需求」的表**是人工写的** —— 写一个不存在的 `… |
| `check-pairing-requires-proof` | contract | — | 配对必须有人核对过（码长下限未被缩短／比对码真的比／采纳前先核对／拒绝路不继续／路径上无“等对端同意”） | 2026-10-01：`INV-PER-pairing-requires-proof` 当时是「半有」、`INV-PER-pairing-needs-no-ac… |
| `check-im-boundary` | contract | — | 企业版 IM 的三条边界（空间是唯一边界／无关系类表／推送不带正文；＋客户端只认 push\|ping） | 2026-10-01：`docs/specs/2026-10-01-enterprise-im-spec.md` 的 INV-IM-* 十二条当时一条判据都没有… |
| `check-kb-s3-timeline` | contract | — | S3 时间复盘页：只读派生／两种空态分得开／时间口径只有一处 | 2026-10-01：R105=A 采用的知识层 Phase 1 出口判据里，S3 三条此前只是散文 ✗。三类坏法都不炸不报错：① 读路径上补一次写（回填／打点… |
| `check-kb-s4-map` | contract | — | S4 知识地图：关系可重建／上限＋截断明示／不与既有关系口径打架 | 2026-10-01：同上（R105=A）。本仓已有 GraphView／BacklinksPanel／get_backlinks／list_block_bac… |
| `check-search-platform-parity` | contract | — | 桌面专属检索能力必须写进 app 侧文档（FTS/BM25 只在桌面，Web 走 LIKE） | 2026-09-30：块级检索在桌面走 FTS5/BM25、Web 走 LIKE（sql.js 没编 FTS5）—— 两边同一个查询**排序可以不同**，而这件… |
| `check-derived-provenance` | contract | — | 派生内容自证来源（ExtractedSegment.kind／loc 必填 ＋ SegmentKind 有区分度） | 2026-09-29 读数：派生内容**早已有**「从哪来」的强制字段 —— `ExtractedSegment.kind` ＋ `loc` 都必填 ✓（类型注… |
| `check-audit-shape` | contract | — | 审计的形状（入口唯一 ＋ 条目不含正文 ＋ 只增） | 2026-09-29 读数：`push_audit(plugin_id, capability, scope, ok, error_code)` 是内存环形队列… |
| `check-generated-artifacts` | contract | INV-KB-derived-rebuildable | 生成物自证来源（sha）且可重建（生成命令的脚本存在） | 工作区栽过不止一次「生成物与实际脱节而没人发现」——最典型那句：「缺口还开着」在写下 13 分钟后就过期，两天没人看过。知识层的本体表 / 工具面 / 接口指纹… |
| `check-api-surface-version` | contract | INV-KB-apiversion-bump | 外部接口指纹与 `apiVersion` 一致（改了接口必须升版本） | 2026-09-28：注册表顶层本来就有 registryVersion / apiVersion ✓，但没有任何东西强制它 ✗ —— 改 id / 删能力 /… |
| `check-agent-surface` | contract | INV-KB-tool-desc-clean | 外部工具面（生成物）与注册表一致 ＋ 只读面 0 写能力 ＋ 描述无内部标识 ＋ 能力面限于笔记域 | 2026-09-28：注册表里 `ai: true` 恰好 10 条（read 8 / write 2，实测 ✓），而 MCP 规格把写判定写成查 `isWri… |
| `check-ci-rust-groups` | contract | — | CI 的两份 `--only` 名单并集 == 注册表的 rust 组（拆 job 后「拆完没人跑」的机器判据） | 2026-11-21：为了把 rust 线从 1 个 39.1 分钟的串行 job 拆成 2 个并行 job，`ci.yml` 里出现**两份**`--only… |
| `check-doc-facts` | contract | INV-DOC-gate-registry-names | 文档里的机器事实（门禁 / 能力 / 命令数）与代码一致 | 这三类数字此前散在文档里**靠人手抄**：抄错不报错，只会让照着文档做的人做到一半发现文档是旧的。两条断言：① 注册表里每条门禁都要在 docs/TESTING… |
| `check-workflow-yaml` | contract | INV-RELEASE-sm-pipeline | workflow YAML 窄规则 ＋ 私有 CARGO_HOME 交接（按 job） | 2026-09-12：`--lib plugins::` 行尾冒号 ⇒ 非法 YAML ⇒ 0 个 job 的红 run，49 次 push 全红无人察觉；20… |
| `check-gitcode-workflow-rules` | contract | INV-CI-gitcode-platform-rules | GitCode workflow 平台规则（runs-on 白名单 / step 必须有 name / action 写法） | 2026-09-16：GitCode 的校验接口实测出三条平台约束（GitHub 侧没有）——仓库既有的 euleros-2.10.1 与简写 action 都… |
| `check-overlay-registry` | contract | INV-UI-overlay-registry | 浮层登记（返回栈 / 移动端量测） | 2026-09-15：版本历史弹层没登记 ⇒ 真机上返回键直接退出应用（第 6 个真机问题） |
| `check-hook-order` | contract | — | hooks 顺序（早退不许越过 hooks） | 同一类错在这份代码里发生过**两次**，两次都是「用户的界面直接没了」：① v1.85.1：`CommandPalette` 把参数表单的三个 `useStat… |
| `check-ps1-ascii` | contract | INV-TOOLING-ps1-encoding | PowerShell 脚本编码（纯 ASCII 或 BOM） | 2026-09-11：无 BOM 的 UTF-8 .ps1 在 PS 5.1 下按 ANSI 解码 ⇒ 报 9 处假语法错误 |
| `check-nsis-template` | contract | INV-INSTALL-nsis-fork | NSIS 安装器模板（fork 的一行改动 + CLI 版本核对） | 2026-09-21：owner 截图问「程序的安装地址不专业啊？」——Tauri 没有自定义默认安装目录的配置项（只有 installMode，上游 taur… |
| `check-pdfjs-shim` | contract | INV-PDF-worker-shim-order | pdf.js worker 垫片（顺序不变量，裸 Node） | 老 WebView 上打不开任何 PDF：补齐层必须在 worker 内先装，install 顺序最容易被'顺手整理'破坏 |
| `check-ocr-assets` | contract | INV-ANDROID-ocr-assets | OCR 资源清单 | 两个方向都真发生过（或差一点）：①「整个目录全拷」⇒ tesseract.js-core 的 6 变体 × 2 形态 ≈ 43.2 MiB 里只有一份会被 wo… |
| `check-deep-link` | contract | INV-DEEPLINK-protocol | deep-link 交付通道 | 这条链上每个断点的表现都是「什么都没发生」（点链接、应用无反应、控制台也不报错），而且四类断点都不是编译错误：scheme 写错或被删、single-insta… |
| `check-plugin-hosting` | contract | — | 插件托管 | 应用侧门禁（external_index / external_package）验的是「文件」，而托管方要保证的是「线上那一份」能装：两类是「发布时毫无征兆、用… |
| `check-sys-deps` | contract | — | 构建期依赖登记 / 本机工具链（以 CI 配方为准） | 两类真事故各一条：①2026-09-17 发版机清构建期依赖（libssl-dev）⇒ 社区端 openssl-sys 编译失败；②同日 15:51 本机 Xc… |
| `check-derived-writers` | contract | INV-STORE-derived-writers | 派生表唯一写入者（Rust 生产代码不许写 attachment_text / chunks） | 2026-09-18 spike 问题二查出**正文文本有两条派生实现**（7 个样本里 4 个结果不同，症状是搜索片段/反链随『谁最后保存』变）；同族风险是派… |
| `check-mobile-app-version` | contract | — | 移动端自己的版号（棘轮：事实源恰好一处；不许是桌面号的别名；不许往回跳） | 2026-10-14 阶段 3「交付单立」（R204 owner 拍「移动独立版号／从当前桌面号分叉」）：移动端此前**没有自己的版号**，只能跟着桌面号走，而… |
| `check-mobile-screen-reachable` | contract | — | 移动屏可达性（棘轮：显式登记表只增不减；不许有死屏） | 2026-10-14 侦察实测（台账 R205）：**`MobileSettings` 是死屏** ✗ —— 屏在 ✓、**门没有** ✗（全 `src/` g… |
| `check-mobile-class-namespace` | contract | — | 移动屏借桌面布局类（棘轮：显式白名单只减不增） | 2026-10-13 owner 问「移动端要不要单立产品线，单立到哪一级」（台账 R203）时，实测出一个反复出现的形状：**移动屏直接借桌面布局类** ✗ … |
| `check-mobile-exit-routes` | contract | — | 移动屏回家的路（每个屏 ≥1 条：底栏／屏内／返回键） | 2026-10-10 一次**真死路**（台账 R188 的 (b)）：快速记录存完落进编辑器，而那个屏按返回键**直接退出应用**、`am start` 重启… |
| `check-doc-content-access` | contract | INV-STORE-doc-content-layer | 文档内容直接访问（只减不增：新文件 / 超基线即红） | 同页并发 → 全量 CRDT（路线 C）要换实现时，全仓直接摸 content_json / content_text / contentJson 的面是 74… |
| `check-prism-components` | contract | INV-UI-prism-single-path | 代码块高亮只有一条装配路径（不许再有 vendored 的 Prism script） | 2026-09-25 清冗余文件时实测：仓库里本来有**两条并行的 Prism 装配路径** —— ① `index.html` 里 10 行 `<script… |
| `check-inventory` | contract | — | AI 系统不是黑盒：索引新鲜 / 生成物带标记 / 债务不超预算 / AI 提交带证据 | 2026-12-05：整理时量出来三处黑盒 —— ① 191 篇方案里只有 55 篇有状态行（读文档分不出哪些还有效）；② 4 个生成物（capabilitie… |
| `check-plan-status` | contract | — | 方案状态位与完成的证据（每篇 plan 头部要有 `状态：`；报完成必须带可核证据；只减不增） | 2026-09-27 给 `docs/plans/`（91 篇）做状态盘点时实测：**「写状态」这件事是 `2026-08-24` 才成为习惯的** —— 08… |
| `check-store-subscriptions` | contract | — | Zustand 订阅粒度（组件不许整店订阅；只减不增） | 2026-09-25 复核技术选型评估里「Zustand 在多空间/多视图的规模下需警惕隐式依赖导致的重渲染」这一条时实测：213 个 store 调用点里 *… |
| `check-dead-code-receipts` | contract | INV-RUST-deadcode-receipts | 死代码收据（`allow(dead_code)` 必须带日期 ＋ 删除条件） | 2026-09-25 给「清掉编译器报的死代码」收尾时做了一轮全仓稽查，发现的不是「有几个警告要修」，而是**这一整类东西没人管**（`allow(dead_c… |
| `tsc` | smoke | — | 类型检查（tsc --noEmit） | 类型是这两年最便宜的一道网：AI 改动的接口漂移（字段改名 / 可选变必填 / 返回形状变了）几乎都由 tsc 先抓住，而不是等用户点到那屏。 |
| `vitest` | smoke | — | 单元测试（vitest） | 3585 条单测是「改一处坏三处」的主要拦网。它挡的不是某个具体事故，而是**每天**：AI 与人都爱改共用函数，没有这层，破坏会一路漂到真机验收。 |
| `smoke-web` | smoke | — | 冒烟测试（web 平台行为的事实标准） | 曾因一处无守卫的 localStorage 访问整套崩掉，而**没有任何自动化在跑它**，长期无人察觉 |
| `two-device-sync` | sync | — | 同步一致性（两设备并发，真实 applyChange + 真实 sql.js） | v1.84.3 的 seq-LWW + dirty 优先本地是承重行为：两设备同页并发改**不同块**要都保留、改**同一块**要按 seq 定序。它一旦退化，… |
| `examples-tsc` | plugin | — | 示例插件类型检查 | 示例插件是作者文档的可执行副本：它一旦类型不过，作者照着文档写就编译不过，而仓库自己的构建照样绿（示例不参与主构建）。 |
| `plugin-cli-validate` | plugin | — | 作者 CLI 校验示例插件 | 作者 CLI 与示例插件必须能一起跑通：CLI 改了参数名 / 输出形状而示例没跟上时，作者第一步就卡住，而主仓测试全绿。 |
| `plugin-new-smoke` | plugin | — | 脚手架冒烟（生成的起点当场能过 CLI） | 示例插件是作者文档的可执行副本：它一旦类型不过，作者照着文档写就编译不过，而仓库自己的构建照样绿（示例不参与主构建）。 |
| `check-pdf-reload` | browser | — | PDF 重复加载验收（真实 Chromium + 真实引擎） | React StrictMode 让加载 effect 跑两遍，第二次交出已 detach 的 buffer ⇒ 单测摸不到 |
| `check-panel-layout` | browser | — | 面板布局几何（真实 Chromium） | '文字被挤成一条竖柱'这类：happy-dom 不做布局、类型检查看不见，只有打开看一眼才发现 |
| `check-web-build` | browser | — | Web 构建产物自检（真实 Chromium） | v1.84.1：按静态引用过滤删旧文件，把 sql.js wasm / pdf worker 删了 ⇒ 页面照开、DB 初始化失败 |
| `check-editor-table-gesture` | browser | — | 表格拖选不报 Lexical #335（真实 Chromium ＋ 真指针） | 表格里拖选单元格就报 `Lexical error #335`（`tableObserver not found for tableKey`）—— owner … |
| `check-codeblock-gutter` | browser | — | 代码块行号走原生 data-gutter（真实 Chromium ＋ 真构建） | 代码块行号只能靠 JS 覆盖层算几何（2026-12-03 实测 `data-gutter` 为 null）—— 子类收不到原生 gutter 监听；升级后若补… |
| `mobile-layout` | mobile | — | 移动端布局验收（真实 Chromium） | 移动端侧栏行为藏在「CSS 层叠 + matchMedia + z-index + localStorage」交叉处，单测覆盖不到且**失败全是静默的**（点不… |
| `mobile-overlays` | mobile | — | 浮层 / 弹窗验收（真实 Chromium） | 移动端浮层三个根因全是「功能直接不可用且不报错」：被键盘顶出视口、滚不动、命中区小于 44px。只能用真实 Chromium 在两个手机视口上逐层量。 |
| `mobile-views` | mobile | — | 主视图移动端验收（真实 Chromium） | 主视图（笔记/看板/关系图/文件/数据库）在手机视口下面临「越界点不到 / 命中区点不中 / 控制带占版面」三类静默坏法 —— 2026-12 就因操作栏多一个… |
| `rust-test` | rust | — | Rust 单测 + 集成测试（cargo test） | Rust 侧 1600+ 条测试覆盖宿主子进程、插件沙箱、备份恢复、CRDT 合并等只有真进程才暴露的行为；这一层红了通常意味着用户能直接感知的坏事（打不开库、… |
| `check-rustfmt` | rust | — | Rust 格式（cargo fmt --check，2 个登记例外） | 2026-10-29（owner 拍「给 CI 加上 fmt 步骤」）：全仓 `cargo fmt` 之后**没有任何门禁守着 Rust 格式** —— rus… |
| `rust-plugins-alone` | rust | — | 插件测试必须能单独跑 | 2026-09-13：某测试依赖进程级 APP_DATA_DIR ⇒ 单跑必红、全量反而绿，改一行只跑一条时极易误判 |
| `gm-conformance` | rust | — | 国密对拍（GM/T 标准向量 ＋ RustCrypto↔Tongsuo 双向） | 国密这条线**同时保两份 SM4 实现**（应用层 RustCrypto / 库级 Tongsuo，见方案 §0-F）——两份漂移的后果是「跨设备读不出对方的数… |
| `rust-no-sm-crypto` | rust | — | 回滚通道：关掉默认特性（不编国密）仍能编译 ＋ 全量单测 | 2026-09-20：`sm-crypto` 成为默认特性后，原 `rust-sm-crypto`（跑 --features sm-crypto）与 `rust… |
| `rust-sm-wired` | rust | — | 库级国密**接线**构建：打补丁 ＋ `--features sm-library` 下的全量单测 | 2026-09-22：接线那段（`set_cipher_key` → 能力探针/设标签/回显校验）没有任何 CI 门禁覆盖；同时在 macOS 本机发现「只清 … |
| `gm-registry-clean` | rust | INV-SM-registry-clean | 共享 registry 没留国密补丁（默认构建别被它悄悄改掉） | 2026-09-22（AMD 侧报的，方案 §五「macOS-only 风险：补丁留在共享 registry 上」）：补丁打在**全机共享**的 `libsql… |
| `check-crypto-backend` | rust | — | SQLCipher 的加密后端与声明一致（构建期实查，不是看环境变量） | 2026-09-19（本门禁作者本人踩的）：按方案 §3 第 5 条设了 OPENSSL_DIR=<Tongsuo> 跑 cargo test —— 编译通过、… |
| `check-sys-deps-linux` | rust | — | 构建期系统依赖（dpkg 实查，与本组 CI job 的 apt 配方同源） | 2026-09-17：发布机把 libssl-dev 当「客户端专用」清掉 ⇒ openssl-sys 构建失败。判据不是「表里写了什么」，而是「CI 配方装的… |
| `external-index` | artifact | — | 外部索引：应用真解析器验收 | 外部索引测试要真读写用户形态的库文件，平时不跑（慢且要环境）；但「外部改动后索引能否重建」不验，就会在用户那边表现为搜不到刚写的内容。 |
| `external-package` | artifact | — | 外部插件包：应用真校验器验收 | 打包从命令行 zip 换成库后字节布局变了：签名验过但解不开，只有装的时候才炸 |
| `plugin-fragment-no-zip` | artifact | — | 打包工具不许依赖系统 zip | 曾经的 grep 门禁只写在 Linux CI 的 run 里；Windows 上没有命令行 zip，那边 `pnpm test` 红过三条 |

## 2. 方案（`docs/plans/`）

共 **191** 篇。按状态首个词分组：

| 状态 | 篇数 |
| :-- | --: |
| 归档 | 67 |
| **已收口** | 28 |
| 进行中 | 28 |
| **规划 | 7 |
| 已完成 | 6 |
| **已实现** | 4 |
| **已拍板 | 4 |
| **已完成 | 4 |
| **已实现 | 3 |
| ✅ | 3 |
| 已实现 | 3 |
| **规划** | 2 |
| **提议 | 2 |
| **施工单** | 2 |
| **在飞** | 2 |
| **已收口**。证据 | 2 |
| **在用** | 2 |
| **已收口 | 1 |
| **决策/建议** | 1 |
| **✅ | 1 |
| **决策补充** | 1 |
| **已定方向 | 1 |
| **施工准备** | 1 |
| **已定 | 1 |
| **已拍板** | 1 |
| **已交接** | 1 |
| **待 | 1 |
| 规划 | 1 |
| **Phase | 1 |
| **已落地** | 1 |
| **已量** | 1 |
| 已落地 | 1 |
| 已拍板 | 1 |
| 方案确认 | 1 |
| 方案 | 1 |
| **已定位并已修 | 1 |
| **已拍板并落地 | 1 |
| **已复核 | 1 |
| **已实现并合入 | 1 |

「待复核」= 2026-12-05 脚本回填（原来**没有状态行**）；`node scripts/suggest-plan-status.mjs` 会给每篇算「实现迹象分」并给出建议，人只覆写分歧的那几篇。

## 3. 生成物（不许手改）

| 文件 | 生成器 | 源 |
| :-- | :-- | :-- |
| `src-tauri/src/capabilities_gen.rs` | `scripts/gen-capabilities.mjs` | `capabilities/capabilities.json` |
| `src/lib/capabilities/aiTools.meta.ts` | `scripts/gen-capabilities.mjs` | `capabilities/capabilities.json` |
| `src/lib/capabilities/menus.meta.ts` | `scripts/gen-capabilities.mjs` | `capabilities/capabilities.json` |
| `src/lib/capabilities/theme.meta.ts` | `scripts/gen-capabilities.mjs` | `capabilities/capabilities.json` |

## 4. 债务（当前值 vs 预算；**只许变小**）

| 类型 | 当前 | 预算上限 | 差额 |
| :-- | --: | --: | --: |
| 方案「待复核」（原无状态行） | 0 | 0 | 0 |
| 方案报了收口但没证据 | 12 | 12 | 0 |
| 门禁缺来由（incident） | 0 | 0 | 0 |
| 方案只被索引列着（无人真引用） | 0 | 0 | 0 |

预算写在 `scripts/debt-budget.json`；`check-inventory` 会在任何一项**超过上限**时判红（变小只会提示收紧）。
