## [Unreleased]

## [2.1.23] - 2026-12-06

> **本版没有用户可见的功能变化**：全部是工具与文档（体检、提交守卫、依赖清理）｜**桌面独发，移动端发版按计划暂停**

### 其它

- **体检（`pnpm health`）补齐**：读 `mcp/apply.log` 的 FAIL 行（写失败能一眼看到）、GitCode 产物直链探针（"用户点得动吗"）、未使用依赖静态扫描
- **提交守卫**：在 `main` 上提交非发版内容会被**直接拒绝**（附三条出路；紧急情况可用环境变量放行并留痕）
- **移除两个没有代码引用的直接依赖**（`@lexical/history`、`@lexical/utils`；仍作为 `@lexical/*` 的间接依赖存在）
- 文档：新增《体检与索引（一页说明）》《真机手打回归 10 步》；`docs/INDEX.md` 作为门禁/方案/生成物/债务的唯一一览（自动生成、防手改）
- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**

## [2.1.22] - 2026-12-05

> **文件管理支持批量下载**；外部 AI 写失败现在能查到最后一步（路径就写在响应里）｜**桌面独发，移动端发版按计划暂停**

### 新增

- **文件管理「下载所选」**：勾一个＝照旧另存；勾多个＝打成一个 zip（同名自动去重；字节不在本机的会先自动取回，取不到的逐条列出，不静默跳过）。Web 端在浏览器里打包直接下载

### 修复

- **外部 AI 写失败可以查到了**：以前写响应只说"失败只写 `<app data>/mcp/apply.log`"，让人自己去猜路径；现在响应里直接给 `apply_log` 的**绝对路径**（拿不到才退回占位符，不编路径）
- 写到「文件夹」当场报错（2.1.21 已修，本版继续保留）

### 其它

- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**

## [2.1.21] - 2026-12-04

> **MCP（外部 AI 接入）两处行为修正**；桌面版发布，**移动端发版按计划暂停**

### 修复

- **通道没开时，MCP 客户端现在能看到原因**：以前 `tools/list` 回一个空清单（界面就是「0 个工具」），原因只在日志里；现在直接回一条错误，写明「外部 AI 接入」开关是不是没开
- **写到「文件夹」当场报错**：以前会被受理、然后异步失败（失败只写 `apply.log`，调用方拿不到）；现在 `blocks_append` / `blocks_insert` 对文件夹目标直接回 `bad_args`

### 其它

- 发版流水线补上 **Web 构建**（本版起 Release 自带 `ShuyoNote_<版本>_web.zip`），并把 Windows / Linux 的更新签名 `*.exe.sig` / `*.AppImage.sig` 一并挂上（以前漏传）
- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**（2.1.17/2.1.18 也没有 APK）

## [2.1.20] - 2026-12-04

> **MCP（外部 AI 接入）三处修复**；桌面版发布，**移动端发版按计划暂停**

### 修复

- **大空间的整空间导出终于能导了**：超过 10MB 时不再被拦两遍 —— 现在只会请你确认一次「允许一次」，再重试同一请求即可拿到文件（真机实测 15.7MB 导出成功，附 sha256）
- **草稿状态按会话隔离**（安全口径不变）：查不到时会如实告诉你去哪找落库结果（`changes_since` / `pages_search`），不再只给一句「不存在」

### 其它

- 桥的 README 补上**宿主面契约**（直连 `POST /call` 的人必读）：必须带 `Content-Length`、`method` 用 capabilityId（`pages.list` 而不是 `pages_list`）、完整错误码、两步确认、句柄一次性与草稿生命周期
- 设置面板里「超过 10MB 的下载/导出」的说明改成实际行为（会弹「允许一次」）
- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**（2.1.17/2.1.18 也没有 APK）

## [2.1.19] - 2026-12-03

> **编辑器内核升级（Lexical 0.50 → 0.54）**＋ 代码块七处修复 ＋ 绘图块按需取字节；桌面版发布，**移动端发版按计划暂停**

### 变更

- **编辑器内核升级到 Lexical 0.54**（含表格/代码块/Markdown 导入导出全链路适配）：修了上游若干输入法与表格问题，中文标点旁的加粗/斜体现在按中文习惯解析
- **代码块**：行号改由 Lexical 原生 `data-gutter` 提供（与正文逐像素对齐）、语言下拉真的能切换
- **绘图块**：对端只同步附件元数据、字节不跟着来 ⇒ 打开是空白；现在本地没有就去服务器/网段对端取，取到回填缓存（`readBlobBytesForRender`）

### 修复

- 代码块**行号错位/漂移**：滚动、属性区展开、上方插入内容后，行号最多 0.12 秒自动对齐（原先会停 393px 外或整体上漂）
- 代码块**点哪儿光标去哪儿**：点中间/右侧空白/最左侧，光标都落到你点的那一行（原先固定跳第 1 行）
- 代码块**切换语言**：下拉里选 python 等语言现在真的生效（原先判断写死，选了没反应）
- 行号与正文**逐像素对齐**（原先每行上漂 3.24px）
- 代码块**语法高亮**：prism 的高亮只注册在内建 `code` 类型上，本仓的模型代码块（`shuyo-code`）一直没吃到 ⇒ **代码块从来没有颜色**；已补 dist 补丁（dev+prod）＋ 主题 `codeHighlight` 映射

### 其它

- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**（2.1.17/2.1.18 也没有 APK）
- 国密跨实现对拍 9 项本版 CI 未运行（CI 未装 Tongsuo）——已知未验项，不是失败

## [2.1.18] - 2026-12-02

> 本版没有新模块，全是「把已有能力变清楚」：数据在哪、冲突为什么弹、面板能读、草稿能带走
> 桌面版发布（Windows / Linux / macOS）；**移动端发版按计划暂停**，Android 仍用 **2.1.16**

### 新增

- **本地数据体检**（设置 → 数据）：打开就看到库文件在哪、几个库、共多大、上次备份、上次导出，一句话结论（能不能带走）；「复制报告」带走这份读数（只含路径与大小，不含页面内容）
- **选中的块 → 内容草稿**（命令面板）：标题 ＋ 三条要点（每条带 `b:<块id>` 回链）＋ 口播稿，可复制或存 .md；不写回笔记本体、不调模型
- 外部 AI 接入（MCP）新建类写回执直接指路：落库后用 `drafts_status` 取 `resultId`（就是新页面 id）
- 连接体检底部显示**本机统计**（成功导出次数 / 冲突已裁决次数，不出网）

### 变更

- **连接体检面板重排**：同标题的几台设备并成一张卡（带「N 台」）、按「需要你动手 / 待观察 / 正常」分组、正常默认收起、顶部计数可点筛选、「需要你动手」那一组直接给「立即同步」按钮
- **冲突横幅会说原因**：多一句「为什么这次没自动合」（同一段被两边都改 / 这个空间没开自动合并）
- **默认值**（升级不影响你已存的设置）：新装 MCP 默认「只读（当前空间）」；换网感知（S2）默认开；扇出节流与带宽自适应（F3）默认开
- 三处都有 kill switch：显式设 `0/false/off` 即关（一行回滚）
- 新增用户文档 3 篇（快速上手 / 数据在哪怎么带走 / 同步排障），站外链接指过去

### 修复

- 外部 AI 接入：导出超过 10MB / 20 个文件时的提示改成「应用内会弹一次确认，允许一次后重试即可」（原话读起来像『没做确认』）
- 外部 AI 接入：数据库行「读到的 id」与「写要的 rowId」是同一个值（读面两个名字都给，不用改名）
- Rust 代码格式规范化（CI 的 cargo fmt 门禁）

### 其它

- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 **2.1.16**
- 国密跨实现对拍 9 项本版 CI 未运行（CI 未装 Tongsuo）——已知未验项，不是失败
- 「数据体检」暂无索引覆盖率那一行（派生表/检索读数还没接进这一页）

## [2.1.17] - 2026-12-01

> 桌面版发布（Windows / Linux / macOS）；**移动端发版按计划暂停**，Android 继续用 2.1.16

### 新增

- **同块并发编辑不再静默**：两台同时改同一段落时，页面顶部出现「这一页有 1 处冲突」并列出本地/远端片段，
  由你选「留本地 / 用远端」——另一侧不丢（仍在版本历史里）。此前要么静默覆盖、要么两段文字被拼在一起
- **A1 自动合并落地**：新建空间**默认开启**、老空间保持 2.1.16 行为；设备级一处开关
  （\`shuyonote:crdt.autoMerge = 0\`）可整体关闭
- 外部 AI 接入（MCP）新增**软限流提示**：单会话每分钟超过 240 次调用时响应带 \`rate_hint\`（只提示、不拒绝）

### 修复

- **裁决按钮点不动**：冲突条目每次打开都会换 id，导致点「留本地 / 用远端」提示"冲突不存在或已裁决"（已修）
- **裁决旧冲突会把较新内容写回旧值**：正文列未重建时改为**拒绝裁决**并提示先保存一次
- 裁决后页面**立即刷新**（此前要关掉重开才看到结果）；裁决成功即清掉该页待合并队列
- 外部 AI 接入：窗口隐藏到托盘时，写回执明确"确认框要等你把窗口调出来、在此之前不会落库"
- 外部 AI 接入：桥副本刷新改为**按内容比对**（同尺寸不同内容也会更新）；用户目录不再残留旧 Node 桥文件
- 外部 AI 接入的权限拒绝话不再提"manifest"（外部接入没有这个概念），改为指路面板切档位

### 其它

- **本次不附带 Android 安装包**（移动端暂停）；需要 Android 版请继续使用 2.1.16
- 若 macOS 公证未生效，本次 Release 会**大声标注未附 dmg**（与上一版同一口径）


## [2.1.16] - 2026-11-22

> 个人版同步 2.0 收口：A1（CRDT 自动合并）移 2.x，本版先交付稳定的「无服务器同步」主链

### 新增

- **换网自动重播（S2，默认关）**：检测到本机地址变化后立即重播公告；真机（Windows⇄AMD）换网读数 **17 秒恢复**（目标 ≤30s）。默认不启用（`SHUYONOTE_LAN_NETWATCH=1` 才开），不设环境变量时行为与前一版一致。
- **同步可观测**：G5 诊断包（水位矩阵＋最近 N 轮）、F3 空闲退避读数（同步核心行显示「空转 N 次 ⇒ 下一轮 X」）、公告扇出读数（工具报告新增「公告扇出」段）；S1 失败也写健康表，恢复耗时 `recovered_after_ms` 首次可用。
- **F2-2b 实体级对账**：游标越过 + 本地缺实体时按实体补回（真机：需补 1 个 ⇒ 摘要 16→17 ⇒ 补回；下一轮安静）。

### 修复

- **U4 安全闸**：分叉血统页面上「合并这一页」原会绕过血统闸（可能整页覆盖本机 / 顶层块翻倍）；现在**拒绝合并**并提示改用「另存为新页 / 保留本地」，正文不动、存档保留。
- 同名空间批量确认（A3）只批量、不传播；空间排序按最近编辑优先（F3 一段）。

### 其它

- **A1（CRDT 块级自动合并）不在本版范围**：按 owner 2026-11-22 决定移到 2.x；本版仍为页级最后写入 + 人裁决，不改变用户可见的合并语义。
- **S1 心跳/自适应、F3 公告扇出节流、relay 进程内 ACME** 同样移到 2.x；relay 部署仍用外部 certbot + 热重载（实际 24 小时）。
- macOS 产物若因公证未完成而缺失，按既有口径只发 Win/Linux/Android 三平台。

## [2.1.15] - 2026-11-14

> 个人版同步 2.0：邀请配对 / 设备撤销 / 失败自动重试与建议 / 冲突引导 / 保存即同步

### 新增

- **邀请式配对（U1）**：已信任的设备可生成一张 **10 分钟有效、一次性、可撤销**的配对邀请（任意一端都能发起）；新设备导入后即完成双向信任，不必再输 20 位码。⚠️ 10 分钟 TTL 是刻意的：对方要在窗口内醒着，过期就重发（真机双向验收：AMD⇄Windows）。
- **设备撤销（U2）**：撤销**立即生效**——对端下一次拉取直接 401；被移出方会看到「已被移出 / 可能没配对过」两种如实提示（撤销会反向通知并删掉对端那张卡）；恢复靠重新生成邀请。⚠️ 按 owner 拍板，本版**不换空间密钥**：已同步副本删不掉、旧数据不可回溯保护。
- **失败自动重试与建议（U3）**：网络类失败按 60→120→300→600 秒递进、连续 4 次封顶；身份类零重试；失败行给一句话结论＋可点动作（重试 / 体检 / 复制诊断 / 去配对），后台轮同样生效。⚠️ 片 4 **部分通过**：4 次停 / 恢复有真机读数；60 秒纯间隔与 401 零重试以纯函数真值表为准（真机窗口被轮时长与前端自动保存覆盖）。
- **冲突引导（U4）**：冲突条显示可读摘要（⛔ 不回正文原文）、推荐项与理由，真两难时才问人；支持一页内批量（先确认「将影响 N 块」）。⚠️ 片 4 **部分通过**：UI 已在真机用夹具冲突行取证；「两台各改一次产生真冲突」尚待人工窗口，未把 CDP / 夹具造出的冲突冒充真机读数。
- **保存即同步（F1）**：保存后立刻广播「有改动」公告，对端收到即唤醒一轮拉取（实测：保存→公告 ≤1.75 s、收到→拉完 ≤1 s；验收口径「保存后 ≤10 s 对端拉到」）。⚠️ 这不是 QUIC 长连接推送；接收侧日志已能打印 dirty 位。
- **CRDT 灰度（A1）本版未开启**：影子比对先修口径（落盘带 `blockRev`、CRDT 投影不带 ⇒ 旧观察数据作废），7 天窗口自 2026-11-14 重算，最早 2026-11-21 收口；默认值由 owner 拍板后才灰度。
- **外部文件拖拽到页面（A+）**：把文件从桌面/资源管理器拖进**正文区** ⇒ 挂到本页 **并在正文末尾插入附件卡片**；拖进**附件区** ⇒ 只挂附件（正文不动）；拖拽悬停时有落点提示。桌面壳走 Tauri 拖拽事件（HTML5 拖拽被 `dragDropEnabled` 抑制），Web 版明确提示"暂不支持，请用附件按钮"（没有本地路径，⛔ 不假装成功）。
- **只读 Markdown 预览里的链接可以点了**：`https:`/`mailto:` 走系统浏览器（受「允许跳转到外部网站」总闸约束）；`#标题` 在本文档内滚到同名标题；相对/绝对文件路径按**当前 md 所在目录**解析（`.md/.markdown/.txt` 用本预览器继续打开，其它文件用系统程序打开）；解析不了就说清原因（附件预览没有原目录）。
- **只读 Markdown 预览支持后退（A 口径）**：只有「预览里点链接跳过去」才记历史；顶栏出现 `←`（无历史不出现），`Alt+←` / `Backspace` 也能退；后退会**恢复上一份文档当时的滚动位置**；从文件树另开一份会清空历史（避免退回到上个会话）。
- **同名但空间身份（space_uid）不同的同步冲突可以「确认一次」了**：此前两台机器上的同名空间因 uid 不同会被融合闸一直拒绝（日志只说“不融合”），用户没有出路；现在同步面板会把冲突列出来，点「确认是同一空间」后只对这一对设备/uid 放行（仍不绕过身份/名字闸，融合可在同步记录里回滚）。
- **影子看门（dev-only）每天至少扫一次**：原先只在页面/空间变化时才扫 ⇒ 空闲日不写历史，7 天 0 差异观察凑不齐；现在跨天检查（默认每 5 分钟查日期）发现“今天还没有记录”就补扫一次，并区分“变化扫描/每日补扫”日志；历史为空时**不凭空扫**（不把“还没开始观测”写成假记录）。
- **影子差异按来源分类**：差异里“有远端状态待合并”的记 `differPending`（已知噪声）、其余记 `differUnexplained`（待查）；两条计数随每日历史一起落盘（旧记录缺这两列照样解析）。这样 7 天观察可以只看 `differUnexplained` 是否为 0，不再被已知噪声干扰。
- **同一空间名确认改成「一次确认、双向放行」**：点过「确认是同一空间」后，下一轮拉取会把“我方 uid ↔ 已确认的对端 uid”一并带给对端（随签名请求走）；对端验签通过且 uid 与自己对得上就自动记一条确认，不用再在另一台手点一次。旧对端不认识这两格 ⇒ 行为完全不变。⚠️ 真机双向验证还需两台设备同时在线。
- **附件 QUIC 下载改成分块流式**：原来整包缓冲（≤64MB）再转流；现在按 4MB/块用 `Range` 头连续取、收到即写 `.part`（内存有界），断点起点沿用 `offset`，暂停/取消＝消费方停读即停；其它请求路径行为不变。⚠️ 加密空间服务端仍需整包解密（AEAD 做不到随机访问），这部分开销如实保留；大文件真机验收待补。
- **同步面板补「状态总览」四格**：上次成功 / 下次自动（约 2 分钟一轮）/ 当前状态（同步中·空闲）/ 失败数；「同步历史」块默认展开，不用再翻。四格全部来自已有读数（历史记录、引擎同步信号、全部空间同步状态），不新增参数、不编数字。

### 修复
- **Windows 上把文件拖进窗口完全没反应**（正文和附件区都是）：窗口创建时 `drag_and_drop(false)`（为自绘标题栏能拖窗口）会让 tao 跳过 `OleInitialize`，wry 的 `RegisterDragDrop` **静默失败** ⇒ OS 拖拽事件一条都收不到，HTML5 也被抑制。现在默认开启拖拽（tao 初始化 COM），前端同时注册 Tauri 事件 + HTML5 回退（400ms 去重）——拖正文插卡片、拖附件区只挂；另新增 `import_attachment_bytes` 支持“没有本地路径”的字节导入。⚠️ 代价：Windows 上自绘标题栏（`data-tauri-drag-region`）拖窗可能失效（默认标题栏是系统的）。
- **新建空间后左上空间切换器列表不即时刷新**：打开切换器前强制重读一次空间列表，创建成功后再重读一次（不再依赖创建那一笔里的读取是否赶上）。
- **强杀/崩溃后应用打不开（`sync_core.lock` 死 pid 残留）**：Windows 侧 PID 存活判定原先是"非 unix 一律当作活着" ⇒ 残留锁永远不回收。现在用 Win32 查真实存活（`OpenProcess` + `GetExitCodeProcess`），死锁可被回收；新增判据 `pid_alive_asks_the_os_and_reports_dead_for_a_missing_pid`。

## [2.1.14] - 2026-11-08

> 外部 AI 导出补齐：整空间导出超时放宽，跨空间导出说清楚

### 修复
- **整空间 Markdown 导出（zip，含全部附件）一直 `frontend_timeout`** —— 它走前端命令面打 zip，而桥的同步预算是 **5 秒**（单页够用）；百 MB 空间实测 **5266ms 撞线**。现在**只给整空间这一条**单独放宽到 **60 秒**（单页仍 5 秒，不拖慢正常调用）。
- **`.shuyodoc` 跨空间导出**：真机复验发现它在「前端取目标空间页面」这一步失败、且只回笼统「页面不存在」（不带 spaceId 又找不到别的空间的页）。现在**明确拒绝**：`bad_args: 只支持当前空间（请在应用里切到那个空间再导出）` —— 与其半通，不如说清。

### 变更
- **工具描述与运行时白名单对齐**：`files_upload_to_page` 的描述此前（2.1.11 扩白名单时）多算了它“支持跨空间”，实际运行时拒绝；现已移出生成器白名单。`export_docpackage` 的跨空间声明同步改为“不支持”。
- **新增诊断开关 `SHUYONOTE_MCP_DEBUG=1`**（默认静默）：打印前端桥 `emit`/`settle` 时序（req id、方法、超时），回执类问题下次能直接复现，不用靠常驻日志污染审计。

## [2.1.13] - 2026-11-08

> 外部 AI 写安全：危险删除需确认，草稿回结果 id

### 新增
- **MCP `drafts_status` 新增 `resultId`**：创建页面/文件夹落地后，Agent 能直接拿到真实节点 id（以前只能再读一次树、靠标题猜，同名时会猜错；这是批量整理顺不顺的关键一格）。

### 修复
- **免确认档里「删页面/删附件/删数据库行」不再直接落库** —— 按 owner 拍板的「B：只拦难恢复的」，这三类删除即使开了免确认也要求你在应用里确认；**改名不拦**（错了一眼能看出、能改回），创建/追加等加法式写也不拦。

### 变更
- **写工具描述补两条纪律**：① 所有写面都注明 `dryRun:true 只预览不落库（建议先预览再真写）`；② 需要确认的四条（`pages.update`/`nodes.delete`/`files.delete`/`db.rows_delete`）注明「即使开了免确认也仍需在应用里确认」。

## [2.1.12] - 2026-11-08

> MCP：前端桥回执修复（导出/覆盖率报告恢复可用）

### 修复
- **MCP 前端桥「请求发出去了、前端从没回执」—— `export_*` 与 `coverage_report` 因此 100% `frontend_timeout`（历史审计 94 次 0 成功）**：Rust 出口把**已经是 JSON 字符串**的请求又 `to_string()` 了一次，前端收到的是 string，`requestId`/`method` 读不到 ⇒ 直接 `return`、永不回执。现在 Rust 发**对象**，前端同时兼容字符串/对象（防版本错配）；真机（dev 构建）验证：`export_page_markdown` 返回句柄、`coverage_report` 返回报告，均不再超时。

## [2.1.11] - 2026-11-07

> 外部通道：写权限自动迁移 ＋ 工具描述按实况修正

### 修复
- **升级后「可写」档仍缺 `write:files/tags/properties`：9 个写工具（`files.delete/move/rename/upload_to_page/detach`、`tags.add/remove`、`properties.set/unset`）一调就 `permission_denied`，重启/重装都不自愈** —— 根因是外部通道的授权是**落盘快照**，旧版「可写」只写 `write:pages`，升级后没人重算。现在起通道前按「本来就已授权写」自动补齐写 scope 全家（只读档不放大）⇒ 升级后重启应用即生效，不必手动重选档位。
- **免确认写的响应里两套话** —— 能力层回的是「草稿已生成，用户确认后才落库」＋ `applied:false`，而免确认档实际是应用端随后异步落库、不等确认；同一条响应两种语义会误导 Agent。现在免确认时清掉那句旧 note，只留 `apply_note`（本响应不代表已写入、失败只写 `apply.log`）。

### 变更
- **MCP 工具描述按 v3 实况修正**：跨空间写白名单的生成器从 10 条补齐到 **22 条写面**（结构类／标签属性类／db 行／回收站／回退／上传此前被误标「暂不支持」）；同时所有写面工具描述统一补一句「写完必须独立复核：落库由应用端随后异步执行，失败只写 `<app data>/mcp/apply.log` 不回传，本响应不代表已写入」。
- **已知未修（下一次）**：MCP 的 `export_*`（页面/空间 Markdown、`.shuyodoc`）与 `coverage_report` 仍稳定返回 `frontend_timeout`（前端桥「请求已发出但没回执」，源码里处理器是注册的，断点待仪器化定位）；这两条链路对 MCP 仍不可用。

## [2.1.10] - 2026-11-07

> 外部 MCP 通道：跨空间结构写真的落库（不再假成功）＋ 可写档补全 files/properties/tags 权限

### 修复
- **外部 MCP 通道：跨空间 `nodes.move` / `nodes.rename` / `nodes.delete` 报成功但没落库** —— 应用端落库前的 rev 回读没带目标空间 ⇒ 在当前空间找不到目标页 ⇒「页面不存在」（真机：运营空间 **22 次移动全丢**，而通道已回 `drafted` / `auto_apply` 成功）。现在 rev 回读与落库命令都带目标空间，跨空间结构写**真的生效**。另外 `auto_apply` 回话新增 **`apply_note`**：明确「落库是应用端随后**异步**做的、失败只写 `<app data>/mcp/apply.log` 且不会回传」——⛔ 不许再把 `auto_apply` 读成「已写入」。
- **「可写」档写 scope 不全：`files.delete` / `properties.set|unset` / `tags.add|remove` 工具可见却一调就 `permission_denied`** —— 可写档此前只授 `write:pages`；现在按被写工具实际用到的 scope 全家授予（`write:pages` ＋ `write:files` ＋ `write:properties` ＋ `write:tags`），与工具清单一致（真机：清理孤儿附件被 `write:files` 挡住）。

## [2.1.9] - 2026-11-07

> MCP 配置稳定路径（不带版本号，写一次永久有效）

### 变更
- **MCP 客户端配置改成「稳定路径」，写一次永久有效** —— 桥现在复制到 `<app data>/mcp-bin/shuyonote-mcp.exe`（**不带版本号**），面板「自动填入」的片段不随版本变；升级时旧桥文件会被改名腾位、新桥用同一路径，客户端配置不用每次更新后重填。（MCP 各客户端各读自己的配置文件，没有 OS 级"全局配置"可写；稳定路径就是能做到的"全局"。）

## [2.1.8] - 2026-11-07

> 更新安装：MCP 桥迁到用户目录（不再被运行中的 exe 挡住）

### 修复
- **更新安装卡在「无法打开要写入的文件：…\mcp\shuyonote-mcp.exe」** —— MCP 客户端会在我们结束桥进程后 **3 秒内把它自动拉起来**（2026-11-07 真机实测：kill pid 8648 ⇒ 立刻变成 14444），所以「kill 一次」赢不了安装器写文件那一步。现在做了三层：① **更彻底**：应用启动时把随包的桥**复制到用户目录** `<app data>/mcp-bin/`（**稳定路径、不带版本号**），面板「自动填入」的配置指向这份 ⇒ **安装器更新时不再碰运行中的桥**（老配置仍指安装目录的，由下面兜底）；② 应用侧 `mcp_kill_bridge_processes` **连杀 3 轮**，仍被锁时把桥文件**改名成 `.old` 腾位**（Windows 允许重命名正在运行的 exe，实测 ✓）；③ NSIS 安装器/卸载器的 `PREINSTALL`/`PREUNINSTALL` 钩子也带同样的「杀→删→改名」兜底（覆盖老客户端、手动双击安装包、卸载）。⚠️ 老配置建议在面板里重新复制一次片段，从此更新不再被占用卡住。

## [2.1.7] - 2026-11-07

> 双击 .md 冷启动打开预览（等启动页恢复落定再开）

### 修复
- **应用没开时双击 .md ⇒ 只启动主界面、不打开 md 预览（「双击打开 md 失效」）** —— 冷启动时前端挂载的那次 `--import` 交付会与「恢复上次打开的页面」赛跑，而 `openPage` 第一行就 `close()` 掉文件预览 ⇒ 刚开的预览被当场关掉（应用已开着时没有这段恢复，所以只有冷启动坏）。现在 md 预览等 `startupSettled`（启动页恢复落定）之后再开，并留 2.5s 兜底；新增 4 条判据（`src/lib/office/markdownPreview.test.ts`）。另：若系统里 `.md` 没有任何默认程序（双击静默无反应），按用户的机器实测把 `.md` 默认指到 `ShuyoNote.md` 即可——本轮已在本机修正并复验。

## [2.1.6] - 2026-11-06

> 更新安装：先结束外部客户端拉起的 MCP 桥（A+B）

### 修复
- **更新安装会卡在 `shuyonote-mcp.exe`（显示「无法删除/覆盖文件」，更新装不上）** —— 这个 MCP 桥是**外部 AI 客户端**（Claude Desktop / Claude Code 等）按配置拉起的，不是本应用的子进程，主程序退出它仍在跑；而它就在安装目录 `mcp\` 下，Windows 上正在运行的 exe 无法被安装器删除/覆盖。现在**两道闸**：① 应用在 `downloadAndInstall` 之前调 Rust 命令 `mcp_kill_bridge_processes` 先结束桥进程（失败不阻断）；② NSIS 安装器在 `PREINSTALL` / `PREUNINSTALL` 钩子里同样 `taskkill /F /IM shuyonote-mcp.exe`（覆盖老客户端、手动双击安装包、卸载这些场景）。AI 客户端那条连接会断开一次，下次调用会自动拉起新版本的桥。

## [2.1.5] - 2026-11-06

> 检查更新：说明与版本对不上（清单入口统一到国内主站）

### 修复
- **「检查更新」显示的「本次更新」说明与版本对不上（版本 2.1.4、说明却是 2.0.0）** —— tauri 更新器读国内主站 `shuyo.cn/app/latest.json`（新），而 Rust `fetch_update_manifest` 的**默认 URL 还停在 GitCode release 下载地址**；那条被 CDN 缓存一年、重传不刷新，永远返回 2.0.0 的清单。现在两处入口统一到 `shuyo.cn/app/latest.json`，并加跨语言判据（Rust 常量必须 = 前端 `LATEST_MANIFEST_URL`）。顺带修好 **Android 应用内更新**读到的 APK 地址/指纹（它读的是同一份清单，之前同样会拿到 2.0.0）。

## [2.1.4] - 2026-11-06

> 笔记 / 数据库导出 PDF 直出 + 打开系统设置修复 + md 阅读器 ⋯ 菜单

### 新增
- **笔记 / 数据库的「导出为 PDF」在 Windows 上改为直出** —— 与 md 阅读器同一套：弹保存对话框后由 WebView2 `PrintToPdf` **直接写文件**，不再经过系统打印对话框；A4、白纸黑字，图片/代码/表格/引文不跨页腰斩。macOS/Linux 仍走原系统打印对话框（没有等价稳定 API）。

### 修复
- **md 阅读器「设为默认」点了只弹「打不开系统设置」（Not allowed to open url ms-settings:defaultapps）** —— Tauri opener 的默认 URL 白名单只放 `http(s)/mailto/tel`，`ms-settings:` / `x-apple.systempreferences:` 被 scope 拦下；在 `src-tauri/capabilities/default.json` 补这两个 scheme（只放系统设置页，其它自定 scheme 仍未放行）。本机实测：点「设为默认」⇒ 前台切到系统「设置」、不再出现错误 toast。

### 变更
- **md 阅读器顶栏的「⋯」改成真菜单** —— 原先这颗 ⋯ 只挂一个「设为默认打开方式」的动作（图标语义是错的，owner 截图指出）；现在它展开二级菜单：「在文件夹中显示 / 复制完整路径 / 设为默认打开方式」，工具栏只留高频动作，路径条上那颗复制按钮随之去掉（⛔ 不再重复）。

## [2.1.3] - 2026-11-05

> 外部 `.md` 阅读器（复用内置预览器 + Windows 直接导出 PDF）+ 面包屑补当前页

### 新增
- **页面面包屑补上当前页** —— 祖先链原来只到父级，当前页标题缺一个“终点”；现在尾部显示不可点的当前页（`aria-current="page"`），父级/文件夹仍可点跳转。
- **外部 `.md` 的路径上下文** —— 复用内置 `FilePreviewDialog` 打开外部 md 时，文件名 `title` 带完整路径，并多一颗「在文件夹中显示」；不把文件系统目录伪装成 app 页面面包屑。
- **外部 `.md` 直接导出 PDF（Windows）** —— 阅读器顶栏新增导出按钮：先弹保存对话框，再用 WebView2 `PrintToPdf` **直接写 PDF**，不经过系统打印窗口；只打印当前阅读正文（A4、白纸黑字、含相对图片）。macOS/Linux 暂无等价稳定 API，不显示该按钮（仍可用原打印导出）。
- **外部 `.md` 复用内置文件预览器（不另做阅读器）** —— 双击 / 「打开方式 → ShuyoNote」仍走安装器的 `--import` 入口，但 `.md` / `.markdown` 不再进 Office 导入：直接调用 `useFilePreview.openPath`，由现有的 `FilePreviewDialog` 在主阅读区打开（**不建页、不写库、不把图片入库**）。相对图片按 `.md` 所在目录读成 blob URL；目录/宽度/转为笔记等按钮全部沿用内置阅读器已有那套；顶部额外给外部文件一个「设为默认」引导（不静默改默认关联）。判据 `src/lib/markdownFile.test.ts` 8/8、`src/lib/office/requestBridge.test.ts` 12/12、`src/editor/mdToHtml.test.ts` 14/14。
- **macOS / Linux 的 `.md` 打开方式** —— 新增 `tauri.macos.conf.json` / `tauri.linux.conf.json` 的 `bundle.fileAssociations`（`role: Viewer` / `rank: Alternate`，只作候选不抢默认）；macOS 的 `RunEvent::Opened` 与 Linux 的裸路径 argv 都收敛到同一队列；Windows 继续走 NSIS「打开方式」候选。

### 修复
- **直接导出 PDF 首版实测的四个问题** —— ① PDF 里混进移动版「阅读」屏/整页正文（打印版面宽约 703 CSS px，掉进 768 断点）⇒ 只把正文克隆进打印根、其余 DOM 全隐藏，并冻结导出期响应式判定；② 页边一圈深蓝（PDF 画布取 WebView2 默认底色 `Color(11,21,51)`）⇒ 打印期临时改白、打完还原；③ 纸张是 Letter（`@page { size: A4 }` 对 `PrintToPdf` 不生效）⇒ 改用 PrintSettings 指定 A4 + 12mm 页边距；④ 路径条与顶栏各一颗「导出 PDF」⇒ 去掉路径条那颗。本机实测：1 页 A4、白底、内嵌相对图片、文本只有正文。

## [2.1.2] - 2026-11-04

### 新增
- **能力页「内置能力」独立小节（A 方案）** —— Word 导入（.docx）不再混进「可用（已装）」：它标「内置」而不是「已装」，只保留禁用/启用，移除卸载按钮与“不可卸载”理由；「可用（已装）」只列真正下载安装的包，没有时整节收起。判据 `AbilitiesPane.test.tsx` 18/18。
- **笔记里的图片支持悬停「查看大图 / 下载」** —— 鼠标移到图片上（或键盘聚焦）出现两颗按钮：放大镜打开全屏预览（Esc / 点遮罩关闭，登记进浮层栈，Android 返回键先关它）；下载统一先取图片字节，再弹**目录选择**（保存对话框），附件走内容寻址、外链/data URL 走 fetch；只有 Web/PWA 没有本地写盘能力时才退回浏览器下载。触屏无 hover 时按钮常驻。判据 `src/editor/imageHover.test.ts` 2/2（扩展名推断与文件名清洗）。

### 修复
- **从富文档粘贴代码块时正文里又出现一套行号** —— 飞书/语雀/网页文档的代码块把“每行行号”也放进了复制出的 HTML `<pre>` 文本里，ShuyoNote 再按 `<pre>` 导入就把行号当正文 ⇒ 编辑器行号栏 + 正文行号 = 两套（owner 2026-11-04 截图）。新增 `CodePasteCleanPlugin`：仅当 `<pre>` 每一行都是**连续序号 + 空白**（至少 5 行、从 1 严格递增）时剥掉序号，再用 Lexical 自己的 DOM 导入重新生成节点（段落/表格/链接等结构不变）；正常代码、编号说明、少于 5 行都不动。判据 `src/editor/pasteClean.test.ts` 6/6。

## [2.1.1] - 2026-11-02

### 修复
- **检查更新永远显示「已是最新」（2.1.0 发版当天实测）** —— GitCode release 下载 URL `.../releases/download/latest/latest.json` 被 CDN 缓存 **一年**（`x-ccdn-cachettl: 31536000`，`age: 637714`），origin 上的 `latest.json` 资产已更新到 2.1.0、但 CDN 仍返回 2.0.0 ⇒ 2.0.0 客户端点「检查更新」读到 2.0.0，永远显示「v2.0.0 已是最新」。重传资产、PATCH release、带 `Cache-Control`/`X-CCDN-*`/`?download=1` 均不刷新，GitCode 也无 purge API。现在更新入口切到**国内主站** `https://shuyo.cn/app/latest.json`（每次发版随 Web 版一起 `scp` 部署，无此 CDN 缓存），`src-tauri/tauri.conf.json` 与 `src/lib/updates.ts` 的 `LATEST_MANIFEST_URL`、`scripts/check-release-state.mjs` 的 `CHANNEL` 三处同步。**边界**：2.0.0 客户端内置的旧地址无法远程改，需手动安装一次 2.1.1；2.1.1 起自动更新恢复。

## [2.1.0] - 2026-11-02

### 新增
- **能力页：已装能力可「禁用 / 启用」与「卸载」—— 禁用是**真的生效**，不是改个颜色（task-14）** —— 「可用（已装）」每行多两颗键：**禁用/启用**、**卸载**。只有真的下载过 pack 的词库可卸载；`office-import`（内置）与 `vlm-ocr`（本机端点）**可禁用、不可卸载** —— 卸载键禁用，并把理由写在行里（⛔ 不是悄悄少一颗键）。卸载前先弹确认，说清**只删应用下载的那份 pack**（`<app_data>/packs/<id>`）、**不碰笔记/附件/设置**；成功后词库回到「按需下载」，失败把**真实错误**原样显示出来（⛔ 不假装成功）。后端新增 `ability_states` / `ability_set_enabled` / `ability_uninstall`：白名单闭集、状态存 `<app_data>/abilities-state.json` 且 **tmp＋rename 原子写**、卸载只删 `packs/<id>` 且**幂等**、拒绝 builtin / local-endpoint / 未知 id。**禁用是真拦截**：`dictionary_status` / `dictionary_lookup` 对被停用的词库返回 `disabled`（⛔ 不再说成"未安装"，界面标题也从「未就绪」改成「已停用」）；`office-import` 的三条入口（双击 `.docx` 的事件、面板选文件、「新建页 → 从导入文件创建…」）在 `pathImport.ts` **一处**统一拒绝并给人话，Rust 侧 `--import` 转交处也同步关闭；`vlm-ocr` 的「检查本机模型」在停用时不可用，停用状态下也不许顺手下载词库。判据：Rust `abilities` 5 条（状态往返＋原子写、白名单、真删 packs 目录、幂等）＋ `dictionary` 1 条；前端 `AbilitiesPane.test.tsx` 7 条 ＋ `abilities/state.test.ts` 7 条 ＋ `office/officeAbilityGate.test.ts` 2 条。
- **选中文字的工具条新增「正文 / 标题 1–5」下拉** —— 选中文字后工具条左侧多一个下拉：把选区涉及的块在正文与标题 1–5 之间互转。**保留块 ID**（`((blockId))` 引用与 CRDT 身份不断）、保留文字与行内格式；跨多个块时一起转；列表/代码/引用/分栏等块不碰（它们有各自的结构语义）。判据 `src/editor/blockType.test.ts` 6/6（含「块 ID 保留」「跨两块各转各的」「新增的标题 4/5 真能转」）；截图在 `_tmp/acceptance/blocktype-menu-1-5.png`。
- **MCP 桥改 Rust 版（随包、零依赖）**：新增独立 crate `tools/shuyonote-mcp-rust`，编译成 `shuyonote-mcp[.exe]` 随安装包（三个平台 `bundle.resources` → `mcp/…`）；设置面板片段**默认「随包」**（`command` 直接指桥，不需要 Node、不需要联网），可切「npx」（需 Node 20+ 且联网）。行为与 Node 桥逐条对齐：`initialize`/`ping`/`tools/list`/`tools/call`、未知方法 -32601、通知不回、stdin EOF 顺序退；8 条 crate 单测（含假 App 通道往返）。开发期由 `beforeDevCommand`/`beforeBuildCommand` 自动编桥；面板片段高度随形态自适应 240~360px。
- **B3 属性区收尾**：header 同行；值列/标签行统一 86px grid；作者 person chip；日期/来源展示态无 input、操作 hover 才出；来源行说明小字；正文「> 来源：」引文改为 citation 样式（保留文本以保幂等）；顶部添加属性/标签入口移除；metadata-card 去灰底改分隔线。
- **F1 空间包按附录 A 形状**：`roots` 改节点 id 字符串数组、`document` 改 doc id、`min_reader_version` 改整数 1、省略 `features`；读侧兼容旧对象 roots/字符串版本并 warning；fixture 改名 `personal-sample-appendixA.shuyospace` 并重生成；`packageFixtures` 改进程内重建。
- **B2 属性类型化**：新增 `propFormat.ts`（URL 省略/无协议补全、日期到分钟+相对时间+`+08:00`、person chip）；属性面板「来源」渲染为可点链接+复制（展示态无 input）、date/datetime 展示态为格式化文本（编辑态才出控件）。判据 `propFormat.test.ts` 4 条＋面板 2 条。
- **B1 属性区 P0**：计数改为「N 项属性 · M 个标签」；系统字段（存于/创建/更新）收进「系统信息」只读折叠（无删除/排序）；空值显示「未设置（点击填写）」；header「＋ 添加属性」＋标签行「＋」；行操作按钮 hover/聚焦才出。5 条新判据＋既有 2 条全绿。
- **包格式 M2e：UI 入口**：文件区工具栏「导出空间包/导入空间包」按钮；导出聚合当前空间 pages/attachments→`buildSpacePackage`→保存对话框→`writeBinaryFile`；导入选择文件→`readBinaryFile`→`openSpacePackage`→`space_package_import`→切新空间并展示 warnings；失败原样 `E_*`；取消不发命令。新增 6 条挂载判据。
- **M2d 上限/名字冲突**：空间包读侧与导入命令都加 256 MiB/10000 条上限（可注入，超限 E_LIMIT，边界通过）；tree 与 attachments 名字冲突以 tree 为准并记 `attachment-name-mismatch` warning。UI 入口下一批。
- **M2c 引用重写＋审计**：导入建 id_map（节点/附件），正文旧 id 与 `attachment://sha` 重写；`[[标题]]` 同名歧义进 warnings 不静默挑；`package.import` 写现有插件审计环（scope 带 spaceId/counts/warnings/source），失败不写。
- **样例包夹具入库**：`scripts/make-package-fixtures.mjs` 生成 4 个真实包（3 `.shuyodoc`＋1 `.shuyospace`，sha256 固定）到 `src/lib/__fixtures__/package-fixtures/`；`packageFixtures.test.ts` 钉住清单 sha、重新生成逐字节相等、两套读侧可读回。
- **包格式 M2c：`.shuyospace` 导入落库**（Rust 单命令事务）：新建空间、拓扑序建节点/内层文档、附件 sha 落盘去重、父子重映射；失败原子回滚（meta/库/附件目录全清）；前端胶水复用 `openSpacePackage` 并透传 warnings。判据 2 Rust + 1 前端。
- **包格式 M2b 读侧骨架**：`.shuyospace` 读侧整包校验（checksums 覆盖 manifest/缺则拒）、manifest/tree（kind/环/深度/children-parent 冲突）/attachments/内层文档包（禁再嵌包）/id_map 仅提示；新增 10 条判据，包判据 68 条全绿。导入落库（新建 id/id_map 重算/原子/审计）下一批。
- **包 checksums 口径修正**：写侧不再写 `checksums_sha256`；`checksums.json` 覆盖 `manifest.json`（附录 A.1，企业版会校验漏登记）。读侧仍容忍旧包的 `checksums_sha256`（v1.1 不验）。
- **包格式 M2a：`.shuyospace` 空间包导出**（纯格式层 `docSpacePackWriter.ts`）：manifest（features/min_reader_version/space/checksums_sha256）、tree（children 权威、空文件夹、§9 file 条目保留 name）、内层 document.shuyodoc（复用文档包写侧、禁再嵌套）、files/<sha>.<小写扩展>、attachments.json（tree 名称为准）、checksums；固定 1980-01-01＋store-only 可复现；不写 id_map。新增 9 条判据，包判据 58 条全绿。
- **包格式 M1.1（按 §9 企业版裁决）**：manifest 可选 `features/min_reader_version/checksums_sha256`（高版本读端拒收、`checksums_sha256` 存在不验）；ZIP 时间戳统一 1980-01-01；写侧硬拒 NFC/大小写/尾点尾空格/资产扩展名小写；读侧重复条目/嵌套包硬拒、未知条目必须登记 checksums、缺 checksums 默认 `E_IO_CHECKSUMS`（显式 `allowUnverifiedChecksums` 才放行并 warning）；`db` 命名空间原样带回。新增 8 条判据，包判据 49 条全绿。
- **v3-A4：db 行/回收站/回退四工具跨空间**（`db.rows_write/delete`、`trash.restore`、`pages.revert`）：目标空间校验 DB 页/列/版本与 rev；`restore_page`/`restore_version` 命令加 `spaceId`；写白名单 18→22；**修 apply 的 `space_id` 键名**（此前 `spaceId` 被 serde 忽略，跨空间实际写当前空间）；判据含目标真改、四计数不变、跨空间目标拒。`apiVersion` 1.26.0 → **1.27.0**。
- **v3-A3：标签/属性四工具跨空间**（`tags.add/remove`、`properties.set/unset`）：目标空间解析标签/属性定义、`pageId` 必须同空间；命令内核单连接复用（`add_tag_in`/`remove_tag_in`/`set_page_prop_impl`/`remove_page_prop_impl`）；写白名单 14→18；判据含四计数不变、跨空间 pageId 拒、缺档/回滚。`apiVersion` 1.25.0 → **1.26.0**。
- **v3-A2：结构类四工具跨空间**（`nodes.move/rename/delete`、`folders.create`）：单连接/目标空间 helper，`parentId` 必须同空间、非空文件夹仍拒；写白名单 10→14；目标空间 `changes`/审计；判据含四计数不变与跨空间 parent 拒绝。`apiVersion` 1.24.0 → **1.25.0**。
- **`files.download` 超限确认（B 方案）**：能力层超限立即 `needs_confirm`＋异步前端事件（**不等回执、不碰桥 5s 契约**）；前端复用 `confirmDialog`，允许 ⇒ `mcp_download_grant` 写一次性额度（attId|space、TTL 5 分钟、进程内存、重启即丢）；重试拿句柄、用一次即废；拒绝/过期仍拒；未超限不发事件、行为不变。
- **超限需在应用内确认一次**：前端桥遇 `>10MB`/`>20 文件` 时弹确认框（复用既有 confirm overlay，无新浮层），允许后发内存**一次性额度**（TTL 5 分钟、同一请求类型+目标），Agent 重试同请求才通过；拒绝/过期仍 `needs_confirm`；错误文本带 `needsConfirm=true thresholdBytes/thresholdFiles`；阈值未改、未超限行为不变。仅覆盖前端桥的导出/下载类；后台上传仍 unsupported。
- **修跨空间描述文案**：读工具改为「跨空间：支持（带 spaceId 读指定空间）」、写工具保留「写到指定空间，不是搬移」；生成器按 kind 分档并自证（读工具不含「写到」、写工具含「不是搬移」、61 条全有）。补 `blocks.insert` 跨空间 apply e2e（savePage 收到目标 spaceId、children 含新块、当前空间未被写）。
- **一致性批：跨空间矩阵进工具描述 ＋ `blocks.insert` 跨空间**：生成器给全部 61 条 MCP 工具描述末尾统一追加「跨空间：支持/不支持」（10 条写白名单 + 26 条读侧声明 `spaceId`，读侧由参数推导）；`blocks.insert` 接入跨空间（目标页/块校验、草稿带 `spaceId`、白名单 9→10）；文档补总数 61/§6.9 矩阵/整空间导出仅当前空间。`apiVersion` 1.23.0 → **1.24.0**。
- **export 跨空间 v1（单页）**：`export_page_markdown`/`export_docpackage` 支持 `spaceId`（需 `read:all-spaces`）；前端桥 `getPage/listPageAttachments/readAttachmentBytes` 透传空间；句柄单次/TTL/绑会话不变；**整空间导出仍仅当前空间**。`apiVersion` 1.22.0 → **1.23.0**。
- **v3-A1 第四项：`files_detach` 跨空间**：命令/能力/apply 传 `spaceId`；目标空间附件 `page_id` 置 NULL、保留字节；二次 detach ⇒ `bad_args`；目标空间 `changes`/审计；`files.rename/delete/move/detach` 已支持。`apiVersion` 1.21.0 → **1.22.0**。
- **v3-A1 第三项：`files_move` 跨空间**：抽 `move_attachment_in` 单连接实现；`toPageId` 必须在目标空间内（跨空间/不存在 ⇒ `bad_args`）；目标空间 `changes`/审计 `spaceId`；`files.rename/delete/move` 已支持，其余 unsupported。`apiVersion` 1.20.0 → **1.21.0**。
- **v3-A1 扩展：`files_delete` 跨空间**：删除前跨空间引用扫描（目标空间之外所有空间；任一打不开即拒绝，宁留勿删），通过后才删行并释放字节；目标空间 `changes`/审计 `spaceId`；`files.rename`＋`files.delete` 已支持跨空间，其余仍 unsupported。`apiVersion` 1.19.0 → **1.20.0**。
- **跨空间写 v3-A1：`files_rename` 支持目标空间**：`rename_attachment` 抽 `rename_attachment_in` 单连接实现；命令/能力/apply 透传 `spaceId`；只改目标空间内附件（不在 ⇒ `not_found`）；目标空间 `changes`＋审计 `spaceId`；回滚开关/`write:all-spaces` 门不变。`apiVersion` 1.18.0 → **1.19.0**。
- **AI 不可见空间清单**：`mcp_hidden_spaces_get/set`；清单存本机 `meta.db`（不随同步走、换机重配）；AI 面读写命中 ⇒ `permission_denied`（点名「AI 不可见」）；`spaces_list` 过滤、当前空间被隐藏时连当前空间调用也拒绝；用户侧不受影响；清空即恢复；`SHUYONOTE_AI_HIDDEN_SPACES=off` 可跳过。插件 API `apiVersion` 1.17.0 → **1.18.0**。
- **跨空间写 v2 —— `write_all` 扩读 ＋ 改目标空间**：`write_all` 档同时授予 `read:all-spaces`；`pages_get`/`blocks_list` 加 `spaceId`；白名单 `pages.update`/`blocks.append/patch/delete` 由 `apply.ts` 取目标页后按原合并路径处理、命令按目标空间开可写连接（复用 `save_page_in`，不复制副作用）；目标锁着 ⇒ `permission_denied`；审计带 `spaceId`；回滚开关双向生效。`apiVersion` 1.16.0 → **1.17.0**。
- **跨空间写 v1 —— `pages_create` 可写入指定空间**：`write_all` 档（`write:all-spaces`）下 `pages.create` 带 `spaceId` 时真实写入目标空间：可写连接复用 `create_node_in` 同一份逻辑（`pages` ＋ `changes` 同写，派生/版本走既有路径），**当前空间完全不变**；跨空间 v1 **只支持 pages.create**，其它写工具带 `spaceId` ⇒ `bad_args: … 暂不支持跨空间`（不回落）；目标空间锁着 ⇒ `permission_denied`（locked）；回滚开关 `SHUYONOTE_MCP_CROSS_SPACE_WRITE=0`；审计行带 `spaceId`；面板确认框标出目标空间名。插件 API `apiVersion` 1.15.0 → **1.16.0**。
- **MCP P2 能力补齐 —— 工具 60 → 61**：`audit_tail` 加可选 `onlyWrites`（默认 false 保持兼容；true 只回写类调用；面板最近审计用 true）；新增只读能力 `pages.changes_since`（工具 `changes_since`，页级增量：`since` 为 ms/ISO，返回 `{pages:[{pageId,title,rev,updatedAt,kind}],truncated}`，limit 默认 50/上限 200，v1 **不做块级 diff**，跨空间口径同 `pages_list`）；新增 `src-tauri/src/cap_limits.rs` 把 200KB 响应体、分页默认/上限、句柄 TTL 收敛成单一常量模块，能力层引用它。插件 API `apiVersion` 1.14.0 → **1.15.0**。
- **MCP P1 接入面板六块 ＋ 第六档「可写（全部空间）」**：面板改成接入面板六块（档位／状态卡／能力清单／最近草稿／最近审计／边界提示），能力清单与「这一档能做什么」从注册表 `ai:true` 实时算；`McpLevel` 增 `write_all`（granted 含 `write:pages` ＋ `write:all-spaces`，⛔ 不给 `read:all-spaces`；默认关，显式选档才授予；切档换令牌语义不变）；新增只读桌面命令 `mcp_recent_drafts`（默认 5/上限 50）与 `mcp_recent_audit`（默认 20/上限 100）。⚠️ 本版只放行 `write_all` 的权限门，跨空间落库链路未接。插件 API `apiVersion` 1.13.0 → **1.14.0**。
- **MCP UX-④ 附件/历史版本可指定空间 ＋ 取消确认回写 rejected —— 工具 60 不变（读面 33 / 写面 27）**：`files_list`/`files_search`/`files_read`/`files_stat`/`files_extract_status`/`files_list_orphan`/`files_download`/`versions_list`/`version_get` 增加可选 `spaceId`（**逐 cap** 走 `with_conn_for_space` 与 `pages_list` 同一处门）；省略 ⇒ 行为逐字节不变；跨空间需「只读（全部空间）」档，未开 ⇒ `permission_denied` 点名 `read:all-spaces`；`blobs_fetch` 不加（句柄自带来源）。用户取消确认框 ⇒ 立刻把该 `draftId` 回写 `rejected`（不再等 10 分钟变 expired）。插件 API `apiVersion` 1.12.0 → **1.13.0**。
- **MCP UX-⑦ 导出拆名 —— 工具 58 → 60**：新增 `export_page_markdown`（只接受 `pageId`）与 `export_space_markdown`（只接受 `spaceId`，省略=当前空间）；两者给错参数 ⇒ `bad_args` 点名；旧 `export_markdown` 保留（deprecated，行为不变）。
- **MCP UX-⑤ 命名统一 —— 工具 57 → 58**：新增 `pages_import_markdown`（与旧 `pages_importMarkdown` 同一能力、行为一致）；旧名保留并标 `deprecated`。
- **MCP UX-③ 当前空间 —— 工具 57 → 57（读面 31 / 写面 26）**：新增只读 `space_current`（`space.current`）→ `{spaceId,name,pageCount}`（与 `spaces_list` 的 active 一致；⛔ 不切换空间）。
- **MCP UX-② 模板清单 —— 工具 56 → 57（读面 30 / 写面 26）**：新增只读 `templates_list`（`templates.list`）→ `[{templateId,name,title?}]`（空表 `[]`），与 `templates_apply` 配对。
- **MCP UX-① 写闭环 —— 工具 51 → 56（读面 29 / 写面 26）**：全部 26 个写工具成功返回里加 `draftId`（`dryRun` 不生成）；新增只读 `drafts.status`（`draft_status`，状态 pending/applied/rejected/expired，**只回本会话**）与 `audit.tail`（`audit_tail`，本会话最近 N 条，默认 20/上限 100，⛔ 不含正文）；apply 侧确认/拒绝后经新桌面命令 `mcp_draft_state` 回写状态。插件 API `apiVersion` 1.11.0 → **1.12.0**。
- **外部 AI（MCP）数据库行写 B2-补遗-2 —— 工具 51 → 53（读面 27 / 写面 26），`apiVersion` 1.10.0 → 1.11.0**：新增 `db.rows_write`（`pageId` ＋ `rows=[{rowId?（有=改，无=增）, title?, values:{列id或列名: 原始值}}]` ＋ `expectedRev`；**只支持简单表格原始列**，⛔ 关系/公式/汇总列；未知列/禁用列/类型不符/新增缺 title ⇒ `bad_args` 点名第几行第几列；写后可用 `db_rows` 读回）、`db.rows_delete`（按 `rowIds` 删行；不存在 ⇒ `not_found`）。两条都 **draft-mediate**（只产草稿等确认，`applied:false`），落库仍走 `src/lib/ai/apply.ts` 改页面 JSON 的 `db` 块（**零新写库入口**）；沿用 `expectedRev` / `dryRun` / `clientRequestId` 幂等 / 恰一条审计 / `spaceId` 跨空间门禁。
- **外部 AI（MCP）B2-补遗-1 —— 受控上传通道（系统文件选择框）＋ 工具 48 → 51（读面 27 / 写面 24）**：新增 `files.upload_to_page`（确认草稿后由**用户亲自在系统文件选择框选文件**；同名自动 `-N` 不覆盖；>10MB ⇒ `needs_confirm`；取消 ⇒ `cancelled`）、`import.docpackage`（用户选 `.shuyodoc`，复用 M1 `unzipDocument`+`openDocumentPackage`，**永远新建、不覆盖**，坏包错误原文）、`files.detach`（从页面摘除但保留文件；新增桌面命令 `detach_attachment`，`page_id=NULL`，已未整理 ⇒ `bad_args`）。⛔ **不接受任何 Agent 传入的路径**（只认系统选择框返回的路径）。前端新增 `src/lib/attachmentUpload.ts`（同名 `-N` 规则＋三种结果：ok/cancelled/needs_confirm）。**插件 API `apiVersion` 1.9.0 → 1.10.0**。判据：Rust 面（detach 置空且 sha/字节不变、重复 detach 拒绝、upload/import dryRun 不产草稿、页不存在 `not_found`、写面白名单 21→24）＋ 前端 vitest（选中/取消/超限/同名递增四例）＋ `check-agent-surface` 补 `import.` 前缀与 `check-web-commands` 登记 `detach_attachment` 均附真变异证据（sha12lf `afd484aea6a3` / `c4a4be5f91c5`）；全部门禁 0、`tsc` 0、`cargo check --lib --tests` 0。
- **外部 AI（MCP）附件与模板写 —— 工具 44 → 48（读面 27 / 写面 21）**：新增 `files.move` / `files.rename` / `files.delete` / `templates.apply`（全部草稿确认）。`files.delete` **先做正文引用检查**（正文仍含 `attachment://<sha>` ⇒ `bad_args` 并点名页面，⛔ 不静默删）；`rename` 沿用界面 mime 修复规则；`templates.apply` 永远新建、不覆盖。`expectedSha` / `dryRun` / `clientRequestId` / `spaceId` 全部沿用 B2-结构同一口径与同一张幂等表、同一处审计。**插件 API `apiVersion` 1.8.0 → 1.9.0**。⚠️ **本批明确不做**：`files.upload_to_page`（MCP 无受控原始字节入口）、`import.docpackage`（无受控文件入口）、`db.rows_write`/`db.rows_delete`（需新建数据库行写命令/写路径）—— 见报告降级与后续小批次。判据：写面白名单 17→21（多/少都红）；表驱动权限（files.* 缺 `write:files`、templates.apply 缺 `write:pages` ⇒ `permission_denied`）；引用检查拒绝并点名页面、去引用后可产草稿；`dryRun` 不产草稿不审计；`files.move` 目标页不存在/`templates.apply` 模板不存在 ⇒ `not_found`；`files.rename` 空名 ⇒ `bad_args`。
- **外部 AI（MCP）块级写 B2-块 —— 工具 41 → 44（读面 27 / 写面 17）**：新增 `blocks.patch`（整块替换；**块 id 不变**）、`blocks.insert`（在某块后插入，缺省页首；返回 `newBlockId`）、`blocks.delete`（删顶层块；不留空块、不许删最后一个块）。三条全部 `mediate:"draft"`（M2 口径：写能力先给用户确认；落库仍只有 `src/lib/ai/apply.ts` 一处，Markdown→块解析也仍只有前端那一份 —— ⛔ 没有新增第二写入口/第二套解析）。按**顶层块 id** 寻址（用 `doc_content::block_snapshots` 既有读法）；`expectedRev` 不一致 ⇒ `rev_conflict`，**返回 `currentRev` ＋ 当前 markdown（带 `<!-- b:… -->` 锚点）**（markdown 经前端桥 `markdown.render` 算；窗口没开时如实退回正文带锚点）。`dryRun` 不产草稿/不审计；`clientRequestId` 复用 B2-结构的幂等表；写 `spaceId` 跨空间 ⇒ `permission_denied` 点名 `write:all-spaces`。返回 `{drafted, applied:false, rev, changed/newBlockId}`（确认前 `applied` 恒 false）。**插件 API `apiVersion` 1.7.0 → 1.8.0**。判据：Rust 挂载级（写面白名单 14→17、多/少都红；无权限逐条 `permission_denied`；`spaceId` 跨空间点名）＋ 块级判据（冲突带 currentRev＋markdown、正确 rev 产草稿且 blockId 不变、insert 返回 newBlockId、delete 拒删最后一块、dryRun 不产草稿、成功调用恰一条审计、**确认前不落库**）；`check-capabilities`/`check-agent-surface`/`check-generated-artifacts`/`check-api-surface-version`/`check-mcp-*`/`check-web-commands`/`check-doc-facts`/`check-doc-links`/`check-hook-order`/`check-overlays` 全 0；`tsc` 0；`cargo check --lib --tests` 0。
- **外部 AI（MCP）写扩容 B2-结构 —— 工具 31 → 41（读面 27 / 写面 14；本批 ⛔ 不写块正文/附件/数据库行）**：新增 `folders.create`（建文件夹节点）、`nodes.move`（移动；**环检测**，移到自己的后代下面 ⇒ 拒绝；返回带反链数）、`nodes.rename`（只改标题，正文不动）、`nodes.delete`（**软删**进回收站；**非空节点 ⇒ 拒绝并点名 N 个子项**，⛔ 不递归删）、`trash.restore`（只恢复回收站里的节点）、`pages.revert`（**只能回退到仍在版本历史里的版本**；超出保留期 ⇒ `not_found`；⛔ 不删原写审计）、`tags.remove`、`properties.unset`；并把既有的 `tags.add`/`properties.set` 一并进写面。**全部 `mediate:"draft"`**（写能力只能是"先确认"这一类；落库仍只有 `src/lib/ai/apply.ts` 一处，新增 6 种草稿类型：create_folder/move_node/rename_node/delete_node/restore_page/revert_page，remove_tag/unset_page_prop 各一条）。写一致性（矩阵 §4.2）：全部支持 `expectedRev`（`updated_at:sha8`，不一致 ⇒ `rev_conflict` 带当前 rev）、`dryRun`（**不产草稿、不记审计**）、`clientRequestId`（**幂等：同 id 只落一次、只审一条**；进程内 10 分钟，重启后会再执行一次——如实说明）。`spaceId` 全部可选：省略/等于当前 ⇒ 当前空间；给别的空间 ⇒ `permission_denied` 并点名 `write:all-spaces`（「可写（全部空间）」档**默认关、本版无 UI 可开** ⇒ 跨空间写本批不可用，如实降级）。**插件 API `apiVersion` 1.6.0 → 1.7.0**（新增 8 条能力 ＋ `tags.add`/`properties.set` 进 AI/MCP 写面；重记 `_generated/api-surface.json`）。判据：Rust 挂载级（14 条写工具逐条 `permission_denied`＋点名权限；`spaceId` 跨空间点名 `write:all-spaces`；**写面白名单**：正好 14 条，多/少都红——旧的"零写"测试升级成白名单而不是删掉）＋ 数据级（非空文件夹删除点名 N、move 环检测与草稿父级、revert 版本校验与 `not_found`、dryRun 不产草稿不审计、同 `clientRequestId` 只落一次/只审一条、成功写恰一条审计、tags/properties 目标校验与数字类型校验）；`check-capabilities` / `check-agent-surface` / `check-generated-artifacts` / `check-api-surface-version` / `check-mcp-*` / `check-web-commands` / `check-doc-facts` / `check-doc-links` / `check-hook-order` / `check-overlays` 全 0；`npx tsc --noEmit` 0；`cargo check --lib --tests` 0。
- **外部 AI（MCP）前端桥（B3）—— 工具 28 → 31（读面 +3，写面不变；本批 ⛔ 不写页/写块）**：新增 `export_markdown`（`pageId` ⇒ 单页 `.md`；`spaceId` ⇒ 整空间 `.zip`（Markdown ＋ 附件，与界面两条导出同口径；⚠️ 整空间只支持当前空间）、`export_docpackage`（单页 `.shuyodoc`，格式仍由 `docPackWriter.ts` 那一份实现出）、`coverage_report`（索引覆盖率报告，**直接回 JSON**、不进句柄表）。三条的**唯一实现都在 TS**（Markdown/包渲染、抽取器注册表），因此新增 **Rust→前端请求/应答桥** `src-tauri/src/frontend_tool.rs`（事件 `mcp:frontend-tool-request` ＋ 回执命令；**方法白名单** 3 条、**默认 5 秒超时**；前端窗口挂载时用 `mcp_frontend_tool_ready` 报就绪 ⇒ **没挂载立刻 `frontend_unavailable`**、挂着但这次没回 ⇒ **`frontend_timeout`**，⛔ 不挂死、不返回空当成功、不重试不缓存）；前端监听在 `src/lib/mcpFrontendTools.ts`（主窗口 `useMcpFrontendTools` 挂载，独立页窗口不参与）。两个导出**复用 B1c 同一张句柄表**（`mcp_blobs`：128bit 随机/单次/TTL 120s/绑会话），落盘仍只经 `blobs_fetch` → `exports/`；>10MB 或 >20 文件 ⇒ `needs_confirm`。`coverage_report` 由「`host:"frontend"` ⇒ 不许进 MCP 面」**改判为正式进面**（M1 当时的理由"面里不许有调不通的工具"仍成立：现在它经桥真能调，前端不在时会如实报 unavailable）。`attachments`/`docPackageTransfer` 的既有口径抽成可复用函数（`plain_bytes_of` / `buildPageDocPackageBytes`），⛔ Rust 不重写 TS 的渲染/打包逻辑。**插件 API `apiVersion` 1.5.0 → 1.6.0**（新增 2 条能力 ＋ `coverage.report` 转正；按 `check-api-surface-version` 口径重记 `_generated/api-surface.json`）。判据：Rust 挂载级（工具面含 3 条新工具、零写页工具、权限门表驱动：两个导出缺 `export:files` 必拒 / `coverage.report` 缺 `read:files` 必拒）＋ 桥单元（往返/方法白名单/前端错误原样透出/**unavailable 立刻返回**/**timeout 用短超时注入且清 pending**）＋ 数据级（导出句柄单次/落盘字节一致、目标页不存在 `not_found`/文件夹 `bad_args`、整空间目标规则、`coverage.report` 与前端 JSON 逐字段一致且跨空间 `bad_args`、前端未挂载时导出立刻 `frontend_unavailable`）＋ 前端 vitest（`mcpFrontendTools.test.ts` 10 条：单页 Markdown 与界面同口径、`.shuyodoc` **往返能被 `openDocumentPackage` 读回**、覆盖率与前端适配器**逐字段一致**、目标/超限/未知方法失败面、监听装好才报就绪）；`check-capabilities` / `check-agent-surface` / `check-generated-artifacts` / `check-api-surface-version` / `check-mcp-*` / `check-doc-facts` / `check-doc-links` / `check-web-commands` / `check-hook-order` / `check-overlays` 全 0；`npx tsc --noEmit` 0。
- **外部 AI（MCP）只读扩容 B1c —— 工具 20 → 28（读面 +8，写面不变；本批 ⛔ 不写页/写块）**：新增 `versions_list` / `version_get`（历史版本：清单 `[{versionId, at, title}]`；`version_get` 与 `pages_get` **同一套**字符分页/块锚点口径，**只读不回滚**，版本不存在 ⇒ `not_found`）、`trash_list`（回收站软删清单 `[{pageId,title,deletedAt}]`，只读、⛔ 不恢复/不清空）、`files_stat`（附件元数据 `{attId,pageId,name,mime,size,sha256,spaceId}`，`sha256` 是真内容指纹）、`files_extract_status`（单文件抽取完整度：`extractors:[{extractor,coverage}]`，`coverage` 原样透出：未知 ≠ 完整）、`files_list_orphan`（`page_id IS NULL` 的未整理附件）、以及**导出/下载句柄** `files_download` / `blobs_fetch`（⛔ 只回句柄不回字节：128bit 随机、**单次**、**TTL 120 秒**、绑**当前会话**；`blobs_fetch` 只落进应用数据目录的 `exports/`，文件名清洗、**不接受任意目标路径**、落盘前复核 sha256，二次使用/过期/跨会话 ⇒ `not_found`；>10MB ⇒ `needs_confirm`，本批没有确认 UI ⇒ ⛔ 不静默下载）。句柄表纯内存（不落盘、不写日志），新增 `src-tauri/src/mcp_blobs.rs`；`attachments::attachment_bytes` 的明文口径抽成 `plain_bytes_of` 与界面**同一份**（密文/空壳/内容指纹校验不抄第二遍）。只读档授权面补 `read:versions` / `read:trash` / `export:files`（仍只由档位给，旧令牌快照起通道时自动补齐）。**插件 API `apiVersion` 1.4.0 → 1.5.0**（新增 8 条能力；按 `check-api-surface-version` 口径升版并重记 `_generated/api-surface.json`）。`export.markdown` / `export.docpackage` **本批不进** MCP 面（两者唯一实现是 TS：`src/lib/exportMarkdownBundle.ts` / `docPackWriter.ts`；Rust 侧重写＝两套实现会漂 ⇒ 需前端桥，留待后续）。判据：Rust 挂载级（工具面＝8 条可见＋零写页工具；权限门表驱动＝8 条 `permission_denied`＋句柄类缺 `export:files` 必拒）＋ 数据级（版本窗口/锚点/`not_found`、回收站含空态、附件元数据/抽取完整度/未整理列表、句柄单次/绑会话/落盘只在 `exports/`＋文件名清洗＋sha 一致＋任意路径被忽略、>10MB `needs_confirm`）＋ 句柄 TTL/清洗单元判据；`check-capabilities` / `check-agent-surface` / `check-generated-artifacts` / `check-api-surface-version` / `check-mcp-*` / `check-doc-facts` / `check-doc-links` / `check-web-commands` 全 0；`npx tsc --noEmit` 0。
- **外部 AI（MCP）只读扩容 B1b —— 工具 18 → 20（读面 +2，写面不变）**：新增 `db_schema`（数据库的**列/视图/关系列**：`{pageId, spaceId, views, columns, relations}`，与界面 `getDbColumns`/`listDbViews` **同一条查询**；公式列 `isFormula:true`、汇总列 `isRollup:true`，**只标类型、不计算**）与 `db_rows`（数据库**行**：`{pageId, spaceId, total, returned, rows:[{id, values}], truncated, note}`，**只给原始值**、⛔ 不重算公式/汇总 ⇒ `note` 明说可能与界面计算值不同）。`db_rows` 的**简单 `where`** 走白名单 `= != > >= < <= in contains is_null`（多条 AND，字段必须来自 `db_schema` 的列 id 或列名，**id 优先**；越界/未知字段/坏操作符/`in` 非数组 ⇒ `invalid_args` 并点名第几条，⛔ 不 500、不静默空）；`limit` 默认 100/上限 500、`offset`，**过滤与分页在 Rust（SQL）侧执行**（⛔ 不拉全表回 JS 侧再筛），响应体超 200 KB ⇒ 提前截断并 `truncated:true`；可选 `viewId` 套用该视图保存的标题过滤与排序。两条都可选 `spaceId`：跨空间需「只读（全部空间）」档（未开 ⇒ `permission_denied` 并点名 `read:all-spaces`）。默认关不变。**插件 API `apiVersion` 1.3.0 → 1.4.0**（新增能力 `db.schema` / `db.rows`；按 `check-api-surface-version` 口径升版并重记 `_generated/api-surface.json`）。判据：Rust 挂载级（工具面 ＋ 权限门表驱动）＋ 数据级（schema 与 UI 同源/公式列只标不算、无 where 行数与 total、单条件/AND、`in`/`contains`/`is_null`、坏输入逐条点名、`limit=2&offset=2` 切片、200 KB 截断、跨空间两档）＋ 应用内 AI 面 vitest 3 条；`check-capabilities` / `check-agent-surface` / `check-generated-artifacts` / `check-api-surface-version` / `check-doc-facts` 全 0；`npx tsc --noEmit` 0。
- **外部 AI（MCP）只读扩容 B1a —— 工具 13 → 18（读面 +5，写面不变）**：新增 `page_current`（当前页正文，与 `pages_get` 同口径；外部接入看不到界面「当前页」时**如实**回 `opened:false`，不编造页面）、`pages_count`（与 `pages_list` **同一集合**计数）、`tags_list`、`properties_list`、`pages_tree`（一次给出整棵空间树 `{spaceId, spaceName, nodes:[{id,title,kind,parentId,order}], total, truncated}`，超过 2000 节点如实标 `truncated`）。只读档即可用；带 `spaceId` 的五条跨空间需「只读（全部空间）」档（未开该档 ⇒ 明确 `permission_denied`）。默认关不变。**插件 API `apiVersion` 1.2.0 → 1.3.0**（新增能力 `pages.tree`；按 `check-api-surface-version` 口径升版并重记 `_generated/api-surface.json`）。`coverage_report` **不进** MCP 面（它 `host:frontend`，接 MCP 需前端桥，留待后续）。判据：Rust 挂载级（工具面 2 条＋权限门表驱动）＋ 数据级（只读档可调、`count == listPages.length`、树父子/kind/截断、跨空间两档、无当前页如实）；`check-capabilities` / `check-agent-surface` / `check-generated-artifacts` / `check-api-surface-version` 全 0；`npx tsc --noEmit` 0。
- **「关于」里能看到本机设备名** —— 关于窗在「版本 / 许可」两枚胶囊下面多一行「本机设备：<名字>」，就是「附近设备／已配对列表」里别人看到的那句；**只读**（改名字仍在「设置 → 账户」，那里现在也会直接预填系统名）。读不到就不显示这一行（⛔ 不编一个名字、也不显示设备号）。判据：`src/components/aboutDialog.test.ts` **11/11**（含"读不到 ⇒ 那一行不出现"）＋ 版本/许可仍是**两枚**胶囊（设备名不做成第三枚）。
- **撤销配对变成「双向自动」** —— 以前一方点「撤销配对」只断一半（它拉不动你了，你仍能拉它；对面也根本不知道你撤了）。现在：撤销那一刻记一条**待发撤回**，用**设备签名**（只认签名那一档，口令不行）送到对面的网格窗口 `GET /mesh/revoked`；对面**验签通过**后也把本机从它名单里删掉 ⇒ **双向都断**。对面离线 ⇒ 等它上线（公告 ≤30 秒）再送；等了 72 小时还没送到就如实放弃并记一行（可在对面手动撤销）；对面是**老版本**（没有这个端点）⇒ 记一行「只能手动撤销」、不再重试。已同步的页面/附件**不删**（撤销信任 ≠ 删内容）。
- **「原样恢复」（替换全部数据，重启生效）** —— 备份菜单里除「导入备份（合并）」外新增一条：把全库备份**整份替换**回来（全部空间 ＋ 附件 ＋ 元数据，含锁着的加密空间），**下一次启动**才生效；当前数据会先**整份另存**到应用数据目录的 `restore-prev-…/`（不删，可手动找回）。合并不动现有空间，替换才"备份时什么样、恢复后就是什么样"。
- **桌面局域网同步：新装/清过数据的用户不再"没有入口"（M2）** —— 第一次进入「局域网同步」页时自动备好设备身份／同步组名／监听地址（只补不覆盖、本机只自动跑一次），状态条给出真实监听地址，并带一枚可逆的「关闭局域网同步」。⛔ **不在启动时自动开**（桌面「用户不配就不广播」口径不变）；关闭只清监听地址，配对/信任关系保留。
- **移动端局域网多端同步（Android）** —— 手机与电脑在同一 Wi-Fi 下自动发现，配对一次后**双向**同步；手机首次启动自动准备设备直连、并在收到电脑公告后自动对齐「同步组名」（无需在手机上输入）。移动设置新增**空间切换器**、配对面新增**立即同步这个空间**，已配对设备也可以**重新配对**。
- **iOS 局域网发现前提** —— 构建脚本幂等注入 `NSLocalNetworkUsageDescription`。

### 修复
- **版本历史：展开后可以「与当前版本逐行对比」（P2，2026-11-02）** —— 以前展开只给整篇预览，恢复前要自己肉眼找差异；现在每版展开后有「与当前版本对比」按钮，按行做 LCS diff：`+` 是当前多出来的行、`-` 是这一版有而当前没有的行、其余是相同上下文；没有差异会明说。纯函数在 `src/lib/textDiff.ts`（4 条判据），大文本（>2e6 格）退化为"全删+全加"以避免卡死，不静默截断。
- **「恢复历史版本」以前可能被静默作废（F1/F2/F3，2026-11-01）** —— `restore_version` 只写盘上那份正文、**不碰这一页的 CRDT 状态**，而编辑器打开页面时是「有状态就载入」（`crdt/pageBinding.ts`）⇒ 恢复后 `bumpReload()` 一重挂，**旧状态赢回旧内容**，恢复等于没做（R155 在「外部写」那条路上修过同一件事，恢复这条路一直没接上）。现在恢复的顺序是：`restoreVersion` → `noteExternalWrite`（R150：先作废排队里的**陈旧待保存**，否则它约 0.4 秒后落库、把恢复的正文盖回去）→ **播种这一页的状态**（`crdt/seedPageState.ts`，与外部写**共用同一份**依赖实现，不抄第二份）→ `patchPageMeta`（恢复把标题也一起恢复了，页树/面包屑要跟着改；不在列表里就回退 `loadPages()`）→ `updateCurrent` → `bumpReload()`。**播种失败不许说成成功**：库已经恢复了、但状态没换成 ⇒ 弹「已恢复该版本，但状态同步失败：重启后可能回滚这一页」＋ `console.warn` 留痕，恢复结果本身照常生效（该重开的重开）。Web/PWA 壳按平台能力**不播种**，恢复仍然成功。判据：`crdt/seedPageState.test.ts` **5/5**（成功／失败留痕／平台不具备／能力判断自己抛错／与外部写同一份实现）＋ `historyPanelInspect.test.ts` ⑤–⑧（调用顺序 `restoreVersion→noteExternalWrite→savePageState→patchPageMeta→bumpReload`、种子字节里**真的含恢复后的文字**、`loadPages` 回退、失败提示可见且不再弹成功、Web 分支）——变异证据：删掉 `noteExternalWrite` 那一行 ⇒ ⑤ 当场红（`expected -1 to be greater than 1`）。
- **短视口下点「恢复 / 清空」像没反应：底部弹层的 `z-index: 1600` 盖住了确认框的 `1400`** —— `.history-popover.is-sheet` 与回收站/备份菜单/新建菜单写在**同一组**、原来写死 `1600`，而 `.confirm-overlay` 只有 `1400`（层级契约逐字：「1400 确认 / 输入对话框——由模态内部发起，必须盖住模态」）⇒ 短视口（≤768 宽 **或** ≤520 高，含横屏手机 792×360 与矮窗口）里弹层几乎占满屏，确认框正好落在它下面（现象是"点了没反应，按 Esc 才看见确认框"）。现在整组回到 `var(--z-popover)`（700，与搜索/回收站/同步同层）。判据：`historyPanelLayering.test.ts` ④（同组三个兄弟选择器都在、sheet 的数值必须 **< 确认框**；退回 `1600` 时当场红）＋ `scripts/check-panel-layout.mjs` 新增 **1280×800「版本历史 × 目录」** 夹具（重叠 276px 里 `elementFromPoint` 必须命中浮层、浮层不越出视口；并把 z-index 临时压回 `40` 做反向自证 ⇒ 改判目录，证明该判据不是假绿）：**66/66**（基线 61）。
- **应用退出原因现在有日志（诊断项，2026-11-01）** —— `tauri dev` 的日志里新增 `[lifecycle]` 行：`start`（带 pid）／`ready`／`second_instance`（另一个进程启动了同名应用，含 argv）／`window_close_requested`／`window_destroyed`／`exit_requested code=None|Some(n)`／`exit`。来由：owner 反馈「更新一篇笔记后应用自己退出了」，而旧日志只有 `[mesh]` 刷屏 ＋ `tauri dev` 的 `exit code: 1`，分不清是关窗、二次启动、程序化 exit 还是被外部终止。真机实测：发一条 `WM_CLOSE` ⇒ 日志依次 `window_close_requested → window_destroyed → exit_requested code=None → exit`，且 `tauri dev` **干净退出、不再报 exit code 1** ⇒ 之前的 code 1 更像**外部终止**（`taskkill`/别的会话重启），不是正常关窗。
- **导出 Markdown 丢 mermaid 围栏（owner 2026-10-31 报）** —— 2026-10-15 只修了「段落里恰好一个装饰节点」这一种形状；图块还在**引用 / 列表项 / callout / 同段文字**里时，`$convertToMarkdownString` 照样不走 `export` ⇒ 导出件里是一段**裸源码**、没有 ` ```mermaid ` 围栏（实测四种形状围栏数全是 0）。现在在导出前的同一次 `editor.update` 里，把这些**嵌套** mermaid 统一提到它所在的**顶层块之后**（文字与列表/引用的结构原样保留，图块以顶层围栏导出）⇒ 四种形状都出围栏。判据 `src/lib/exportMarkdown.test.ts` **10/10**（新增引用/列表/callout/同段混排 4 条＋原有段落嵌套 1 条）；另拿本机**全工作区 49 个含 mermaid 的真实页面**逐页对账：修复前后**都是 49/49 页围栏数＝图块数**（说明现有页面原本就没踩到，这次补的是边界形状）。
- **MCP 外部面三处会误导的行为（WorkBuddy 实测指出）** —— ① `pages_get` 对不存在的页以前回 `null`（"页不存在"和"页是空的"分不开）⇒ 改回**结构化 `not_found`**（点名页 id 与实际查的空间；跨空间必须带 `spaceId`，⛔ 不自动回落）；② `pages_search` 的信封补 **`truncated`**（`matched` 是本次返回条数、不是命中总数；被 limit 截断时为 true）；③ 前端桥事件出口失败以前被 `let _ = h.emit(...)` **吞掉**、只能等成误导性的 `frontend_timeout` ⇒ 现在**立刻**报 `frontend_unavailable: 原因`（真超时仍 timeout）。
- **块多选「⧉ 复制」以前没有真的复制到剪贴板** —— 它只是把块在**本文档里又插了一份**（duplicate），用户切到 VS Code 等外部应用粘贴是空的。现在拆成两个动作：**「复制」= 写系统剪贴板**（选中块文字按顺序拼成纯文本、CRLF 归一化、跳过空块）、**「复制一份」= 原文档内复制**；拖动把手菜单里的同名项改叫「复制一份」以免再误导。判据：`src/lib/blockClipboard.test.ts` 5/5；真机复现：普通选中文本 Ctrl+C 的剪贴板**有** `text/plain`+`text/html`（正常，非本次问题），块菜单那条为本次修复对象。
- **改 `CHANGELOG.md` 会把 `pnpm dev:desktop` 弄挂（vite 文件监听 `EBUSY`）** —— 编辑器的原子写会在仓根建 `.CHANGELOG.md.<pid>.<uuid>.tmpdir/…`，vite 监听到它报 `EBUSY` 后**整个 dev server 退出**（实测两次；日志只有一句 EBUSY，看不出是"另一个进程的一次性临时目录"）。修法：两份 vite 配置的 `server.watch.ignored` 都加 `**/.*.tmpdir/**` 与 `**/*.tmp`（桌面那份保留 `**/src-tauri/**`）。判据：`src/lib/viteWatchIgnore.test.ts` **2/2**（两份配置都含豁免、`src-tauri` 那条没被删）＋ 真机复现：dev 跑着时造一个同样的临时目录，dev **不再退出**。
- **「设置 → 账户」的设备名输入框现在直接预填系统名** —— 以前它空着，只给一句占位「留空 = 用系统名」，用户得自己猜这台机器叫什么。现在 `get_device_name` 回**生效名**（用户设的 ⇒ 否则系统名 ⇒ 否则「未命名设备」），输入框打开就是那个名字；文案收成一句「默认用这台电脑的系统名；改成别的就按你写的显示」。⚠️ 保存时**若没改**（就等于当前生效名）⇒ 存空串、继续跟随系统名，⛔ 不把系统名固化成用户设置；改了才落显式名。判据：`npx tsc --noEmit`；命令契约面**未变**（`get_device_name` 仍是 `string | null`，`check-api-surface-version` 绿）。
- **加密空间：配对后「一次性口令接入」向导** —— 以前 `pendingAdopt > 0` 时只显示一行灰字（对端还有 N 个加密空间没接入本机），**没有动作入口**。现在那一行右边多一颗「接入 N 个」：点开只问**一次**口令（输入框走遮点 `type=password`，⛔ 口令不落日志/状态 ✗），解锁成功后由后端既有的「依公开材料自动建空间」接管，界面随即重读 `space_sync_state`（`pendingAdopt` 归零、卡片从「没接入」变成「已解锁」）。失败如实带后端原文（如口令不对），空口令**不发请求**，重读失败也不改变「已接入」这个结论。判据：`src/lib/encryptedAdopt.test.ts` **6/6** ✓ ＋ 前端 **2466 用例全绿**（历史读数）（含 `inputDialog` 口令档遮点 2/2） ✓。⚠️ **未真机**：本机当前 `pendingAdopt=0`（空间都已接入）⇒ 该按钮在当前数据下不出现，真机只验到「面板无该行」这一半。
- **解锁后连接加回来了，却还显示「锁着」（真机 `diag served=true locked=true` 两种状态同时为真）** —— 锁着时 `mark_locked(proto)` 会记一笔；解锁后 `ensure_window` 走「已开」分支把连接加回来（`add_space` ✓），但**没人把 locked 摘掉** ⇒ 这个空间同时「在服务」且「锁着」⇒ `window_locked()` 会对一个开着的空间说「锁着」（面板/日志误导），`serves || locked` 的分支优先级也跟着含混。修法：**`add_space` 成功之后立刻 `locked.remove(proto)`**（失败不动它 ✓）。判据：`mesh::locked_mark_tests` **1/1**（先标锁着 ⇒ 加成功 ⇒ 立刻不再是 locked）；`-Filter mesh` **158 passed** ✓。
- **解锁了、封包却没补应用（真机）** —— `round` 里「补应用」原来只遍历**这一轮在线的对端**：对端一离线，「解锁后自动应用」就永远不跑（收了、存了、就是不用 ✗；真机读数：解锁后 `space_sync_state.pendingInbox` 仍是 **4**、保险柜页数不变）。修法：补应用扫**在线对端 ∪ `meta.mesh_inbox` 里出现过的 `peer_device`**（`drain_targets`，去重保序）⇒ **对端不在线也能补** ✓。判据：`mesh::drain_targets_tests` **1/1**（离线那台也在扫描面里；peers 空也要扫）；`-Filter mesh` **152 passed** ✓。
- **同步面板：加密空间同步那一块适配视觉体系** —— 它原来借的是设置页的语言（蓝条标题＋一行灰字），和上下两段「已信任／待配对」不是一家人。现在**用回面板既有的零件**：段标题＋数量胶囊（`加密空间同步 N 个`）＋ `sync-nearby-row` 卡片（空间名首字头像／名称／`已解锁·锁着` 胶囊／`N 条待应用`／状态点）＋ 锁着时头像走警示底色（`is-locked`）✓。判据：`syncPanelEncryptedStyle` **4/4**（源码形状：⛔ 不许再退回 `set-section` 那套）＋ 前端 **2458 用例全绿**（历史读数） ✓；真机截图读数：段标题有数量胶囊、卡片 class=`sync-nearby-row sync-enc-row is-locked`、胶囊=`锁着`、说明=`本机锁着：已收 4 条封包，解锁后自动应用`。
- **表格的空单元格点了不聚焦、打不了字** —— `ClickToEditPlugin` 把「空的块」当成**框选安全区**：空单元格里没有文字 ⇒ 判成空白 ⇒ `mousedown` 里 `preventDefault()` **把浏览器落光标那一步抢掉了** ✗；抬鼠标时那段「最近块落光标」找的是**顶层块**（表格本身），不是**格子里** ⇒ 用户看到的就是「点了没反应」。修法：**单元格（`td/th`，含格内空段落）一律不是框选安全区**，交回浏览器/Lexical 原生处理 ✓（别处的空段落框选照旧、文字区照旧、表格列宽手柄那条排除清单也不动）。真机读数：点空格子 ⇒ `selection.inCell=true`、`activeElement=.editor-content[contenteditable]`；随后输入 ⇒ 该格 `textContent` = 「空单元格能输入」✓；判据 `src/editor/clickToEdit.emptyCell.test.ts` **5/5** ✓。
- **锁着的那台永远拉不到（真机根因）**：锁态拉取走 `sealed_round`，它用**裸 meta 连接**签请求；而 `device_key::load_or_create` 里的 `get_meta_state` 读的是**限定名** `meta.sync_state` —— 裸连接上那是 `no such table`，被 `.ok()` **吞成 None** ⇒ 拿不到身份 ⇒ 请求**不带签名**发出去 ⇒ 对端一律 401。修法：新增 `get_meta_state_any` / `set_meta_state_any`（先读限定名，**只有它报错**才回退不带限定名；⛔ 不动全局那两格的口径 ✗ —— 空间库里自己也有 `sync_state` 表），`device_key` 改用它。**真机读数**：amd 入站日志逐字 `入站拉取：space=53d6dacb … ⇒ 401 ｜ diag: served=false locked=true pk_for_dev=false dev=`（`dev=` 空 ⇒ 根本没带签名头）；同一刻其余 12 个空间 `⇒ 200 ｜ … pk_for_dev=true dev=a6919f0d`（普通轮带签名 ⇒ 通）。
- **加密空间的同步不再是「黑箱」（owner：「一步到位」）**：① 同步面板新增「加密空间同步」一节：每个加密空间逐条给出**可分辨**的原因 —— 本机锁着／对端没在宣告（多半它锁着）／对端在服务可以拉，并显示「已收 N 条封包，解锁后自动应用」；② 锁着的加密空间**也照样宣告房间**（只发封包、不发明文），对端不会再因为「它不宣告」而 candidates=0；③ 开着的那一侧对「认得封包」的对端（`caps=sealed1`）**逐条封好再发** —— 原来它发明文、锁着那台又只收封包 ⇒ 一端锁着就永远拉不到。真机读数：重启后保险柜锁着 ⇒ 日志逐字「宣告 53d6…（**锁着**：只发封包、不发明文）」；面板逐字「保险柜 · 锁着 — 本机锁着：只能收封包（不解密）；解锁后自动补应用」。
- **打开 html 等附件时被当成二进制（系统弹出「BIN 文件 / 保存文件」）** —— 附件是**内容寻址**存的（`<hash>.<扩展名>`），而同步进来的那些扩展名是按 mime 推的，老表里没有 `text/html` ⇒ 落成 `<hash>.bin` ⇒ 系统当二进制、浏览器只问「保存」。现在：① 补上 mime→扩展名表（html/txt/md/csv/css/js/json/zip/office 等，仍不认识的照旧落 `.bin` —— 那是**如实**说「我不知道」）；② **交给系统打开前**按**原始文件名**落一份临时副本（`prepare_attachment_open`）再打开，盘上那份**一个字节都不动** ✗。真机：`prepare_attachment_open` 返回 `…ShuyoNote企业版-权限管理.html-…html`、`open_path` ⇒ `ok` ✓。
- **从侧边栏／文件管理器「打开」一个本机没有字节的附件时报 `Not allowed to open path`** —— 真因：`path` 为空时**照样**调了系统打开（对空串调 `open_path` ⇒ 插件把空串当「不在允许范围」）✗。现在「打开」与「在文件夹中显示」走同一条路：**本机没字节就先按需取回**，取不回就如实说，而不是抛那句英文。真机复现逐字：空串 ⇒ `Not allowed to open path `（带尾空格）；同一件**有字节**时 ⇒ `ok` ✓。
- **「在文件夹中显示」像是失效了（点了没反应）** —— 附件是**按需取字节**的：数据库里有行、盘上不一定有文件；三个入口（页面附件面板／文件管理器／页面树）原来遇到空路径就**静默 return** ⇒ 用户看到的就是「按钮坏了」。现在：**先按需取回字节再显示**（与页面里「打开」同一条通道），取不回（对面不在线／没有这份）就**如实说一句**并给出下一步（先在页面里打开它一次）。
- **配对码老是对不上（两台各显示一串不同的码）** —— 比对码 ＝ `f(双方公钥, 这一轮的 trust_ask)`；而"这一轮那串"是**两端各发一次**的，对方那串要等它的公告（30 秒一轮）才到本机。码原来**只在点「接入」那一下取一次** ⇒ 先点的那台用"只有自己那串"算、后点的那台用"两串都有、按 device_id 挑一遍"算 ⇒ **两串码永远不同**，而且屏上不刷新（重试也一样，每次看到那一刻算的码）。现在：对码屏开着时**每 2 秒 ＋ 每收到一次 `lan:changed` 重取** ⇒ 两端输入齐了会**自动收敛到同一串**；屏一关立刻停（不多发请求）。
- **备份里"有附件却恢复不出来"** —— 导出时附件条目**漏了 `attachments/` 前缀**（写成 `<空间>/<桶>/<hash>`），而解包侧按前缀判附件 ⇒ **包里明明有字节、恢复时被整体跳过**（真机：以为备份了，其实附件一直不在恢复范围）。现在：导出统一写 `attachments/…`；解包**同时认老包**（无前缀的 `<空间>/<桶>/<hash>`，按"文件名＝64 位内容指纹"识别）⇒ 以前的备份也能恢复出附件。
- **备份"全空间"打不全：锁着的加密空间被跳过** —— 拿不到钥匙时原逻辑记名跳过（自动备份在启动时跑，那时加密空间通常还锁着 ⇒ **它长期不在备份里**）。现在改为**按原始字节复制快照**（连 `-wal`/`-shm`），内容仍是密文、恢复后照样要原口令 ⇒ 「全空间打包」真的全了。
- **加密空间的附件「另存为／导出」得到乱码** —— 取钥匙用的是"当前连接自己那块库"的钥匙，而附件是按**空间目录**存的；活动空间与附件所属空间不一致（或该空间锁着）时拿到空钥匙 ⇒ 直接把**盘上密文**拷出去（真机：105,009 B，开头 `53 01`，不是 PNG）。现在：① 钥匙按**附件所属空间**取（另存为 / `attachment.localhost` 协议 / 同步落盘三处统一）；② 拿不到钥匙而盘上是密文时**明确报错**（"先在应用里解锁该空间再另存"）而不是交出乱码；③ 明文空间照旧是纯拷贝（不白读一遍大文件）。
- **图片块在另一台机器上显示破图（用户看到的是"这一页没同步完整"）** —— 附件字节曾被一次**0 字节的空响应**落成盘（加密后只剩 42 B 的空壳），而"盘上有没有这个 hash"是"按需取字节"的短路判据 ⇒ 这一件**永远不会再重取**、图片永久破图。现在（**彻底**）：① 下载到的字节**按内容指纹（sha256）对账**——0 字节、截断、串件、空壳的密文，任何"字节不对"都收不进来；② 本机盘上已有**空壳**时先删掉再取回（否则会跳过下载）；③ **服务侧不往外发坏件**：手上是空壳 ⇒ 404（说清是"空壳"、让对端去问下一台），指纹对不上 ⇒ 500；④ 读/列/取路径都把空壳当"缺失"，下一次渲染自动重取。真机：保险柜「濮阳数友企业支付宝」那张 PNG 从 42 B 空壳 → 从对端取回 104,967 B，图正常显示。
- **同步面板状态刷新不够快** —— 后端在「局域网读数**真变了**」（对端进/出、窗口宣告基址变）时推一次 `lan:changed`，面板立刻重读（5 秒轮询保留兜底：老构建/Web 取不到就照旧）；「已配对」名单改跟 `lan_status.mesh.paired` 走（原来只在挂载/切空间时读一次，另一台刚配对完那句会停在旧值）。
- **iOS 上宣告地址可能报成 VPN 隧道地址** —— iPhone 同时有 Wi-Fi 与 VPN 网卡时，同网段电脑会连到一个到不了的地址；现在优先真网卡（`utun*/ipsec*/pdp_ip*/tun*/tap*` 只降权、不排除）。
- **移动端「设备配对」屏在第一次真的发现设备时整屏报错** —— 一个既存 TDZ（`pairedIds` 声明在使用点之后）；过去附近 0 台时比较器不执行所以没暴露。
- **局域网同步面板的「监听地址／端口」显示未读到（窗口其实开着）** —— 读数用了**解析后的**空间号去判“设备级/逐空间”，个人档因此被当成团队档、读错了键；改回用原始 `space_id` 判设备级，现在显示 `0.0.0.0`＋真实端口（窗外可达地址仍由“报出去的是 …”那格给出）。
- **局域网同步撤销「一方配对成功就自动双向登记」**（owner 2026-10-26 拍 A，R208）—— 旧逻辑里同网段任何人发一条「想信任」广播，你的机器就会**在你没点任何东西**的情况下把对方加进「允许拉我内容」的名单；现在收到 ask **只提示、不登记**，必须**两边各点一次「接入」并核对确认**，双向才通。

### 变更
- **插件面 `api.pages.get` 不再返回 `null`** —— 不存在的页改为**抛结构化 `not_found` 错误**（与外部 MCP 面同一行为）；按 `=== null` 判空的插件要改成错误码/异常判断。文档与类型已同步（`docs/plugin-api.md`、`packages/plugin-types`）。
- **同步面板「收拢」一版（owner 2026-10-29：「感觉乱糟糟」）** —— 三处只动**版面**、不动任何读数与动作：① 状态条 ＋ 三格读数 ＋ 设备名 原来**三块各漂各的**（绿卡／一排胶囊／一个输入行）⇒ 收进**同一个状态卡**（`.sync-status-card`，卡里的绿条退成透明，不再"卡里套卡"）；② 0 台时的「已信任 / 待配对」两个**大虚线空盒**（各 24px 上下内边距）⇒ 收成**一行灰字**（段标题与 testid 不变）；③ 诊断长文（「本机已信任 N 台，但这一轮一台都没出现…常见原因 ①②③」）⇒ 收进 `<details>`，默认只留一行「为什么这一轮附近没有已配对设备？」，点开仍是**原文**（⛔ 一个字没删）。判据：`npx tsc --noEmit`；`src/components` ＋ `src/store` **641/641**；`syncReadoutWhy.test.tsx` **2/2**（默认收起但原文逐字仍在／没有原因就不留空 details）；既有 R176-A 三格判据与设备名判据照旧全绿。**第二版（同日，owner：「文本框尺寸不协调」）**：设备名输入框不再 `flex:1` 撑满整行，**定宽 220px**（高度仍走 `.sync-input` 的 44 命中区），圆角/底色改用 `--radius-sm` / `--surface`，与同卡那两排读数胶囊同一套视觉体系；判据 `node scripts/check-panel-layout.mjs` **61/61**。
- **「设置 → 账户」整页撤掉 —— 设备名搬进「同步面板 → 局域网同步」**（owner 2026-10-29 选 B）：团队 UI 删除后那一页只剩「设备名」一格，名不副实。现在设备名就在它真正影响的地方（**同网段的设备在「附近的设备」里看到你叫什么**）：一行「设备名 ＋ 输入 ＋ 保存」，读写仍走 `get_device_name` / `set_device_name` 同一条命令；保存口径不变（**没改 ⇒ 存空串、继续跟随系统名**，⛔ 不把系统名固化）。设置导航与 `SettingsTab` 类型里 `"account"` 一并移除。判据：`syncPanelDeviceName.wiring.test.ts` **5/5**（面板里有那一块／保存口径／设置里整页不再有／类型里没有 `"account"`／读的门槛与 `lan_status` 同一档）。
- **侧栏「新建」不再独占一行（界面优化）**：它原来在空间标题下面占一条 28px＋10px 的横带，而那一行只剩它一个按钮（同步/邮箱已收进左侧竖条）⇒ 左缘 ~20px，与树标题 ~56px、空间名 ~52px 都不对齐，视觉上像一条「错行的树行」。现在收进**空间标题行右侧**：与空间名同基线、贴右缘，图标 28×28（`title`/`aria-label` 仍是「新建」，文字标签仍在 DOM ⇒ 读屏可读）；点开仍是「页面／文件夹／数据库」三选一，`Ctrl+N` 不变。**树首行随之上移约 38px**。判据：`.sidebar-header-actions` 不再出现、按钮 28×28 右贴边、树首行紧接标题行、**弹出菜单右缘与按钮右缘逐像素对齐**（实测 279 == 279）；`npx tsc --noEmit` ＋ `check:overlays` / `check:hook-order` / `check:store-subscriptions` 全绿；折叠态（56px）与移动端 44×44 命中区不变。
- **屏上不再显示比对码 —— 只显示「设备名 ＋ 短标识」（R176-A）** —— 配对/信任那一屏原来要把 20 位比对码（5 组 × 4 位）摆出来让两边逐位核对，现在**整条撤掉**：屏上只显示对方的**设备名 ＋ 短标识**（唯一实现是 `src/lib/peerIdentity.ts` 的 `peerIdentityLine`，⛔ 不显示设备号 ✗）；对端**没报短标识**就如实写「对方没报短标识」，⛔ 不回落成设备号。信任靠**两边各点一次「接入」、再各点一次「确认」**（人没确认之前一个字节都不发）；桌面那颗确认仍叫「就是这台，确认」，动作与今天**完全一样**（`setDpPeer` ＋ `trustDevice` ⇒ `mesh_trust_begin`），移动端「首次配对」屏同步换成身份行。命令层（Rust）**一个字没改**，前端只是不再调 `api.pairingCodeReading` 与 `mesh_trust_prepare`（两条命令都还在，随时可回）。⭐ 这条**取代**上面那条「配对码老是对不上」的修法（那一屏连同 2 秒重取一并撤掉）。判据：`SyncPanel.trustDevicePanel.wiring.test.tsx` **40/40**（屏上**零「码」字**、**零连续 4 位以上数字**、身份行含设备名与短标识、对端没报短标识如实说、`mesh_trust_begin` **恰一次**、取消零调用、`pairingCodeReading`／`mesh_trust_prepare` **零调用**）＋ `syncPanelDevicePair.wiring.test.ts` **7/7**。
- **个人版局域网配对不再卡「同一空间」（2026-10-26）**：个人版信任本就是**设备级**；现在桌面「附近设备」在当前是个人空间时，即使对端服务的是别的空间也直接给「接入」，配对一次后**所有个人空间**自动同步；后端把设备公钥同时加给所有正在运行的个人空间门（团队空间仍按组织空间、仍需同空间配对）。提交 `d339efa5`。
- **移动端重设计（2026-10-26）**：首页从「最近 3 条」改成**当前空间的全部笔记**，顶部加**空间切换**入口（底部面板，切完回首页）；「我的」新增**设备名称**输入（不再显示「未命名设备」，手机默认 `Android 手机`／`iPhone`）；设备配对页新增**已配对列表**与**取消配对**按钮，附近设备保留「接入」；图标统一换成 SVG（不再用 emoji 当图标）。
- **「局域网同步」面板视觉重排**（不改动作与读数）：设备行改成「头像 ＋ 名字/短标识/状态 ＋ 右侧动作」三段式，长原因句收成左侧细线的信息条；段标题加数量胶囊；状态条的监听地址/端口/报出去地址改成小胶囊；主次按钮统一高度与配色。

## [2.0.0] - 2026-10-25

> **这一版把三条线收成一个可交付的版本：同一 WiFi 多设备直连、AI 经 MCP 读你的笔记（边界由你定）、跨网同步的订阅与许可证体系。**
> ⚠️ **跨网中继这条数据面不在本版的正式包里**（只编进 `--features relay` 的开发构建），
> 本版在"跨网"一档如实写着**下一阶段**，不提供入口、也不假装可用。

### 新增
- **同一 WiFi 多设备直连（LAN Sync）** —— 两台机器在同一网络里自动发现，配对一次之后自动同步；断网时各改各的，联网后合并。
- **外部 AI 接入（MCP）与五档权限** —— 不接 / 只读 / 只读（全部空间）/ 可写（每次确认）/ 可写（免确认）；每次调用留审计，写操作先出草稿；入口默认关闭，给哪个 AI、给多少由你定。
- **跨网同步的订阅与许可证体系** —— 许可卡（长期凭证）＋ 短期租约（≤30 天）两段式；到期**只停跨网**，同网与本机功能照旧；宽限 14 天。
- **同页并发合并（CRDT）** —— dev 线已接入（`page_crdt` / `page_crdt_pending` 旁路 ＋ 前端合并）；**双机验收仍在进行中**，本版不对外宣称"CRDT 协作已上线"。
- 设置面板：中继与订阅两格在**不含跨网的构建**里会说清"这个版本不含跨网（下一阶段）"，不再显示假状态。

### 修复
- **许可窗口只看裸数字** —— 有签名卡却仍判"读不到有效期"；现在先看验过的卡，验不过才拒（fail-closed）。
- **同步面板滚动** —— 弹层内容多时按视口封顶、自己滚；内嵌形态底部「高级」不再被裁掉。
- **侧边工具栏加宽** —— 48 → 52px（图标仍 24），点击区更从容；mac 那档 56 → 60。
- **配对码两端算不到一起** —— 两端各自生成 ask ⇒ 码必然不同；现在按设备号定死"挑哪一份 ask"，「确认」路径也不再重造。
- **配对秘密被空串静默覆盖** —— 重启后变成空值而排障行说成"从未配对过"；现在空串按「清掉」处理并留一行日志。
- **隧道服务侧静默失败** —— accept 循环四个 `else { return }` 全部改成带原因的日志（真机排障才走得下去）。
- **外部 AI 权限面板文案简化** —— 五档压短，"能做什么"改成读/写/审计/边界四行。

### 变更
- **跨网中继数据面**：链路已在开发构建里真机跑通（异网双向），但连接稳定性仍在校准，**不进本版正式包**。
- **CRDT 协作**：代码已接入，双机验收（D1–D6）未完成，对外不下结论。


## [1.92.25] - 2026-10-23

> **这一版修的都是手机上用着别扭的几处：打字时不再顶着底栏、图不会刷新就没、导出的空间包换台机器打开也还有图**

### 修复
- **快速记录屏不再挂底栏，左上补了「‹ 返回」** —— 键盘弹起时「笔记/搜索/我的」横在快捷工具栏上方，既挤掉输入区又容易点错；现在这一屏整屏专注，左上「‹」回首页（效果图本来就是这么画的）。
- **键盘弹起时底部那截死白与工具栏文字被切** —— 底栏摘掉后仍留着 64px 给它的让位，且工具栏没锁高度会被压扁；两处一起修好。
- **web 版插的图刷新后就没了** —— 以前正文存的是只活一次会话的 `blob:` 地址（字节其实还在本机）；现在按内容指纹存、渲染时再取，刷新后图还在。⚠️ **此前插的图救不回来**（正文里只有死链），重插一次即可。
- **手机 web 导出的空间包，导入桌面后图片打不开** —— 导出漏了「快速记录」存的附件字节（存的那一刻页还没建），且正文里的引用桌面读不懂；导出按正文引用兜附件、导入把引用落成本机真实路径。

### 其它
- CRDT 阶段 2：客户端「加密快照」上传切片（`sync_upload_snapshot`）—— 快照源是空间库密文，明文空间当场拒、Web 平台明确拒绝；**无用户可见入口**（自动时机要等配额/限流语义定了再定）。

## [1.92.24] - 2026-10-22

> **这一版没有用户可见的变化：只修了移动端的三根 Chromium 验收脚本（测试侧），产品代码未动**

### 其它
- **移动端三根验收脚本改点阅读屏返回键** —— 上一笔删掉「‹ 首页」浮标（`.mnote-home`）后，三根脚本仍在点这个选择器（点了个空 ⇒ 回不到设置屏 ⇒ CI 上两条新断言实测 `false`）；现改点阅读屏自己的 `.mread-back`（即 `goHome`），底栏 `[data-tab="home"]` 与 `.mhome` 兜底。只动 `scripts/` 下三份验收脚本，产品代码零改动。

## [1.92.23] - 2026-10-22

> **这一版：邮件正文终于能带上它自己的样式（脚本仍一行都跑不了）＋ 从 Web 导到桌面的空间包能正常打开了 ＋ 移动端能导入导出空间、阅读屏按块类型排版**

### 新增
- **移动端设置屏新增「空间」卡** —— 导出当前空间／导入空间包；**导入成功会自动切到新空间**（移动端没有空间切换器，不切就等于导完看不到）。卡底写明「大空间（> 50 MB）建议在桌面端」，并用一句话说明 Web 档为什么不提供多设备同步。
- **移动端阅读屏按块类型渲染** —— 标题分级、列表逐项、引用、说明块、图片占位各有自己的样子（原来所有块都排成同一个普通段落，列表还会粘成一行）。

### 修复
- **邮件正文改用沙箱 iframe 渲染** —— 邮件自带的 `<style>` 现在生效了（样式锁在 iframe 内，污染不到应用），**脚本仍全禁**（消毒白名单 ＋ sandbox 都不给 `allow-scripts`）。
- **邮件阅读区工具栏按真实溢出自愈收纳** —— 原来只靠隐藏测量行，量成 0／偏小就永远不收起 ⇒ 真机上工具栏溢出；现在按真实宽度收放，且只在宽度变化时重新展开（避免来回跳）。
- **ENVELOPE 解析失败的那一封按 UID 救回** —— Message-ID 里带未转义引号的信会让整条 ENVELOPE 响应解析失败，以前只把这一封跳过（**它在列表里永久消失**）；现在改走 UID ＋ 头部两条不带引号语法的路把它取回来。
- **Web 导出、桌面导入正常但打开时出错** —— 两侧 `changes` 的列名（`id`／`seq`）与 `workspaces` 的列数（缺 `created_at`／`updated_at`）漂移，而建表用的是 `CREATE TABLE IF NOT EXISTS`、列不会被纠正 ⇒ 导入成功却打不开。桌面侧对已有包做幂等改名／补列，Web 侧导出的 schema 已与桌面统一。
- **移动端 Web 档不再显示「设备配对与同步」卡** —— 配对／局域网／同步全是原生命令，Web 档里这张卡每一项都只会是"不支持"（假入口）；那句说明搬进「空间」卡脚注，如实告诉用户换设备请用空间包。

### 移除
- **删掉冗余的「‹ 首页」浮标** —— 各移动屏的回家路径已建齐，再用一颗全局浮标兜底反而看不出谁漏了；现在由新门禁 `check-mobile-exit-routes` 逐个屏钉住「回家的路」。

## [1.92.22] - 2026-10-21

> **这一版几乎全是"真机读数换来的修复"**：多端同步的两个真卡点（游标越界、配对秘密回落）、
> 三处编辑器/导出缺陷（mermaid 退格删块、多栏点不进去、多栏与 Excalidraw 导出），
> 以及「待取回的远端版本」那个**根本看不见的界面**

### 修复
- **多端同步：游标越界会"永久静默"** —— 服务端按 `device_seq > since` 过滤，一旦本机那格游标大于对端最大值，就永远返回空、**一个错都不报**（真机：我方 245 ＞ 对端 19 ⇒ 一页也拉不到）。现在服务端回报 `max_device_seq`；旧对端不带这格时用**冷探针**（问一次 `since=0`，十分钟冷却）判断"是不是越界"；判定越界后归零并**真的写回**（新入口 `reset_peer_cursor` 允许倒退，只给自愈用）。
- **多端同步：配对秘密回落** —— 设备级那格是空串、值在房间档那一格 ⇒ 每轮拿空串出示 ⇒ 对端 401。现在读路径回落，真机 `secret=有 · error=None`。
- **「按名字挑对端」回滚** —— 名字该管"并到哪个空间"，不该管"能不能说话"；上版用它挑对端，把能说话的对端筛掉（候选 0）。
- **mermaid 块里按退格会把整块删掉** —— 代码页是纯 DOM 的 textarea，退格冒泡到 Lexical ⇒ 整块被删。现在外层不可编辑 ＋ 键事件不冒泡（不 preventDefault，textarea 照常）。
- **分栏点不进去、没有光标** —— 分栏那一格被块手势判成"空白安全区" ⇒ `preventDefault()` 吃掉浏览器默认聚焦。已把分栏编辑器加进**唯一那份**块手势排除清单（一处生效于所有块手势）。
- **导出 Markdown：多栏与 Excalidraw** —— 多栏导出成 HTML `<table>`（一格多行不再粘成一行）；Excalidraw 导出成**内容寻址**的 `![drawing](attachment://<thumbHash>)` ⇒ zip 真的带上附件（旧写法是一个凭空的相对路径）。
- **「待取回的远端版本」界面根本看不见** —— 它藏在默认收起的「高级」里，而且清单**只在一轮同步之后**才读（刚开面板永远是空的）。现在挪到主视图、打开面板即读、读失败也**说一句真话**。

### 其它
- iOS 打包链仍缺一块（`n0-dns-resolver` 的 macOS 专属符号），**功能不受影响**，已按 owner 决定先放下；
- 「跨网同步订阅」的**扫码开通**仍不可用（订阅主体标识未定，界面如实说明）；
- 自动同步的后台轮次依赖面板活跃度，这条**尚未修**。

## [1.92.21] - 2026-10-19

> **修 1.92.20 安装包的一个硬伤**：连接器桥缺 `paths.mjs`，装了 1.92.20 的人按商店片段接线会直接 `ERR_MODULE_NOT_FOUND`；另把「跨网同步订阅」与中继两节收口成一处（中继只讲连接）

### 修复
- **1.92.20 的安装包缺 `mcp/paths.mjs`**：连接器桥在 10-18 改成 `import … from "./paths.mjs"`，而三份平台打包配置的 `bundle.resources` 只映射了 `index.mjs` ⇒ 桥**一行都跑不到**（无日志、无报错线索，用户只看到「连不上」）。已补齐三份配置，并新增门禁 `check-mcp-bundle-resources`：把桥的**递归 import 图**与三份配置逐个对上（漏文件／目标名不对／import 到不存在的文件，三种都红）。
- **「中继许可证」与「跨网同步订阅」两节重复**：中继是通道（连上没有），订阅是资格（能用多久）。现在中继那节**只回答连接**，所有卡/有效期读数、续期、停卡都收进订阅那一节；没配发卡站时整块**只留一行**说明（旧版把同一句话说了两遍）。
- **补上粘贴许可证的输入框**：旧文案让人「粘贴」，界面上却没有输入框。现在有输入框 ＋「校验并保存」，坏卡按原因说人话（版本不符 ≠ 读不出来）。

## [1.92.20] - 2026-10-18

> 个人版「跨网同步订阅」有了状态面板：卡的五态与剩余天数、续期换代、租约交给中继 —— 扫码开通**暂不可用**（订阅主体标识还没定，界面如实说明，不给假按钮）

### 新增
- **跨网同步订阅（个人版）**：同步面板里新增「跨网同步订阅」一节 ——
  · 卡的五态（有效／宽限／已过期／未生效／**已停卡**）与**真实剩余天数**（不含宽限期）；
  · **续期**：向发卡站换新一代卡（`rot`+1、`prev` 对得上），并把**中继租约写进中继配置**（先验签再落盘，只改 `token` 一格）；
  · 本机设备身份（ed25519，`dev` 由公钥派生；**私钥文件损坏时明确报错、不悄悄换新** —— 换了旧卡就续不了）；
  · ⚠️ **扫码开通暂不可用**：订阅主体标识（`sub`）在规格里仍是待定项，定下来之前不写进代码 ⇒ 界面只说明、不放假按钮；
  · 🔴 **停卡 ≠ 过期**：`cap` 为空时只停跨网，本机读写搜改**一律不受影响**，界面写「已停卡 · 只停了跨网」。

### 变更
- `check:release-state` 新增：**两个 Web 入口的 assets 逐条可达**（挡"`version.json` 对、页面却起不来"那一类，实事故驱动）；
- 新增 `scripts/license-e2e.mjs`：本机发卡站 → 真卡 → 真天数 → 真续期（⛔ 不注册进门禁；缺站 ⇒ 环境不具备，不算通过）。

## [1.92.19] - 2026-10-18

> 未输主口令时「全空间搜索」不再整次失败（能搜的照搜，并点名哪些空间未解锁）＋ 「通知」只在团队空间出现

### 修复
- **未输主口令时「全空间搜索」不可用**：内核旧写法是"任一空间打不开就整次报错"，而启动后每个加密空间都还没解锁 ⇒ 整次搜索直接失败、界面只显示「无结果」。现在**能搜的照搜、搜不了的空间跳过**，并在搜索框下如实写一行「N 个空间未解锁（…），结果不含它们 —— 输入主口令后可一并搜索」。

### 变更
- **「通知」只在团队空间出现**：个人空间里通知的数据面本来就是空的（它读的是团队侧"有人 @ 了你"），留着只会让人点开看一片空白。工具栏「⋯」菜单与「讨论」抽屉里的页签都按同一口径藏；「讨论」不受影响。

## [1.92.18] - 2026-10-18

> 索引的"失败"不再虚高（文件夹不算失败、明细不再重复计数、拒绝理由不再复读）＋ 能力面板的「看图识字（VLM）」可用了（接本机 Ollama，推荐 qwen2.5vl:3b）＋ WorkBuddy 连接器

### 修复
- **索引"失败 N 条"虚高**：三类都不再算失败或不再重复计 —— ① 文件夹（`folder` 节点）本来就没有正文，过去会被 `get_page` 拒成"该节点不是页面"并计入失败；② 失败明细与总数同一批被数了两遍（"失败 11 … 另有 11 条没成"读起来像 22 条）；③ 视觉与转写两条拒绝理由共用一个开头句，界面上像复读机。

### 新增
- **建议改用「看图识字（VLM）」需要本机模型**：能力面板里它从"还没上架"移到 **「需要本机模型（本应用不代下）」**，并给一颗「检查本机模型」——它会探本机 `127.0.0.1:11434`，如实告诉你有没有视觉模型、缺了要跑哪条命令（推荐 `ollama pull qwen2.5vl:3b`）。⚠️ 视觉抽取只允许本机端点（红线），所以本应用**不代下**模型。
- **WorkBuddy 连接器**：可从 `shuyo.cn` 直装 tgz（不依赖 npm 账号）；MCP 桥会自己找默认目录。

## [1.92.17] - 2026-10-18

> LLM Wiki 能「采用」了（草稿 → 只新增一页）＋ 外部 AI 接入新增「**只读（全部空间）**」档（能读别的空间、写仍被拒、不替你切空间）＋ MCP 配置片段自动填桥路径

### 新增
- **LLM Wiki 的草稿能「采用」了**：库地图里生成的那页草稿原来只有「不采用」一条路 —— 现在多了「**采用为页面**」。采用＝**只新增一页**（打 `llm-wiki` 标签，页脚保留「派生，非出处 ｜ 模型 ｜ 时间」，覆盖度与来源清单一起写进正文），**不覆盖、不改动任何已有页**；写失败如实报错且草稿不动。顺带把「生成／采用」两个计数落在本机，面板上直接显示**采用率**（只在本机，不上报）。
- **MCP 配置片段的 `args` 自动填好**：设置 →「外部 AI 接入」里那段 JSON 不再让用户自己找桥的路径 —— 后端把桥（`tools/shuyonote-mcp/index.mjs`）的绝对路径放进状态读数（`bridge_path`），面板直接填进 `"args"`；找不到时才退回占位文案，并说明可以用 `SHUYONOTE_MCP_BRIDGE` 指定。顺带把片段改成 `JSON.stringify` 生成 —— Windows 路径里的反斜杠（`C:\repo\...` 里的 `\r`）不会再拼出非法 JSON。

## [1.92.16] - 2026-10-17

> 设备直连配对修复（码能出来 ／ 一方配对成功就双向通 ／ 移动端「首次配对」屏）＋ 同名个人空间按名融合 ＋ 空间导出带上文件夹内容（文件夹里的附件按目录放）

### 新增
- **移动端「首次配对」屏**：20 格 · 5×4 比对码（后端算；`code: null` 如实显示原因）＋ 人确认之后才建立信任；从「设备直连」两个入口可到，不再是死屏。
- **同名个人空间按名融合（第 1 档接线）**：设备直连落库口先过融合闸 —— 两端都是**个人空间**、名称 trim 后**逐字相同** ⇒ 对面页面/附件并进本机同名空间（保留本机 `space_id` 与名字），记一笔融合账、重复接入幂等；团队／未分类一个字节不动。
- **MCP**：`pages.update` 整页替换（草稿确认，落库前补块身份）；`spaces.list` / `spaces.switch`（列空间 ＋ 切空间草稿）。
- 移动端「设备直连」底部虚线框（按 owner 参考图）。

### 变更
- **一方配对成功 ⇒ 双向通**：收到「想信任」的那一侧也会互相登记 —— ⛔ 不再要求两台各点一次；配对成功 toast 与信任状态文案同步改。
- 配对屏文案精简：提示并句、去掉过程叙述；「高级」折标题去掉括号说明。
- 空间导出：**文件夹里的附件放进那个文件夹的目录**（如 `设计效果图/工作台.html`）；挂在页面名下／「未整理」的附件仍走 `assets/`。
- 移动端：真机验收包（Mate 40）与商店素材清单落文档（阶段 3 前置）。

### 修复
- **配对码「点接入了也没有」**：点「接入」先开一轮比对（新命令 `mesh_trust_prepare`，⛔ 不登记信任）再取码；第二台点「接入」会**沿用**同一串（不另造）⇒ 两端能对上。
- **空间导出漏掉整个文件夹里的内容**：`get_page` 对文件夹节点会如实拒，收集时被当「读不出来」跳过；现在文件夹节点不调 `getPage`、直接收下 —— 目录层级与文件夹名下的附件都不再丢。
- **`device_pair_export` 文案与载荷不符**：原句「不含任何秘密」是假的（载荷里含明文窗口口令）⇒ 改成如实警告（含窗口口令，⛔ 不是可以随便转发的公开材料）。

## [1.92.15] - 2026-10-17

> 一键导出 Markdown ＋ 附件收口（页面树目录 ／ 全部附件 ／ 进度 ／ 导出对话框）＋ 侧栏记住展开与「上次那页」

### 新增
- **一键导出 Markdown ＋ 附件（zip）**：按页面树建目录（`父.md` ＋ `父/子.md`）；附件放进 `assets/` 且用**原文件名**（同名退 `-<hash 前 6 位>`，互不覆盖）；空间导出带**全部**附件（未在正文引用的也带走），并生成 `_attachments.md` 索引（原名 → 路径）。
- **导出进度**：导出前弹一条持久 toast「正在导出…（取附件 3/32）」，结束**同一条**替换成结果；取消 / 超限 / 失败都如实说。
- **导出对话框**：命令面板新增「导出当前页…」「导出本空间…」两个统一入口 —— 先给预估（篇数 ／ 附件数 ／ 已知体积 ／ 大小未知另说），再勾「附件 zip ／ 元数据 YAML ／ 纯 .md 平铺」；四条旧导出命令保留。
- **侧栏记性**：每个空间的文件夹展开/折叠、以及「上次看的那一页」都记在本机 —— 刷新、切走再切回回到原处（文档内滚动位置此前已按页记）。
- 同步载荷补「空间名」（`_space_name`）—— 同名空间融合第 1 档的第一格数据（ingest 接线在另一侧）。

### 变更
- zip 默认文件名带上空间名：`<空间名>-空间导出.zip` ／ `<空间名>-<页标题>.zip`（多空间各导一份时分得清）。
- 四条导出命令改名，一眼看出产出形态（单文件 `.md` ／ 平铺多个 `.md` ／ 打包 zip）；命令面板长标题不再被描述挤没。
- 一键导出加 **300 MB 上限**：超限就不打包、如实说原因（不冻主线程、不假装成功）。

### 修复
- **空间导出里的文件夹节点不再变成一个空 `.md`**：文件夹只作目录，子页落在 `文件夹/子.md`；数据库页照旧出 `.md`。
- **外部写入之后立刻播种 CRDT 状态**（R155）：MCP／插件写完落库就用 `stateForExternalWrite` 播种，并挡住旧会话在约 150ms 内的陈旧状态回写覆盖；独立页窗口不再应用外部草稿。
- 手机上「同步」入口命中区 40 → 44；移动端门禁里同步面板的定位改对（`.btn-sync` → `[data-testid=rail-sync]`）。
- 配对锁（NearbyPeer 必须 8 格）的判据已过期：8 → 11，`WIRE_VERSION` 那半不动。


## [1.92.14] - 2026-10-16

> 导出 Markdown 时，mermaid 图块恢复「代码块围栏」（此前会变成一段裸源码）

### 修复
- **导出成 .md 之后，mermaid 图块不再是裸源码**：只有「图块被包在段落里」的老内容会这样（导出件里围栏整个不见，粘到别的 Markdown 工具里渲染不出来），现在一律带围栏。
- 同一次修复顺手覆盖同类块级节点（公式块、分隔线等）：它们被包在段落里时同样会丢标记。


## [1.92.13] - 2026-10-15

> PDF 放大不再卡（只重画看得见的那块）＋ 一键导出 Markdown 文件 ＋ 移动端「设备直连」三档胶囊

### 新增
- **可以把一页笔记直接导出成 Markdown 文件**：编辑器工具栏「⋯」→「导出为 Markdown（.md 文件）」，自己选存到哪；命令面板（Ctrl+K）「导出」里也有同一入口。
- 原来那格「导出为 Markdown」其实只是复制到剪贴板，现在单列成「复制 Markdown 到剪贴板」，两件事分开。
- 移动端「设备直连」页：设备卡按三态**排序分组**；两颗状态胶囊（红＝钥匙不匹配 ／ 绿＝自动同步）；三颗筛选胶囊带**三档同源计数**，空档不占位。

### 变更
- 近网同步页的内容列保持 1120 上限，但改成**贴左**（原来超过 1120 就居中，右边那片留白看着大）。
- 「放大」的清晰度取舍换了口径：可见的那块**比整页更清楚**（最多到 4×），底图在大版面上会略糊 —— 换来的是那几档**一定能显示**（原来直接失败）。
- ⚠️ 一句给要核对的人：新增的「导出」按钮点下去弹的是**系统保存对话框**；取消时一个字节都不写。

### 修复
- **PDF 放大不再卡**：原来每按一下放大都要重画**一整页**，版面大时还会撞上引擎的像素上限、那一档直接显示不出来（"某档放大就白屏"）；现在底图倍率封顶 ＋ 按字节预算兜底，只把**看得见的那块**按真倍率补一张小图贴在整页之上，放大时不再重画整页。
- **巨幅页面放大后"看着没变大"**：页图像此前没有跟着页块拉伸（一直是自己的像素宽），现在随缩放真实放大。


## [1.92.12] - 2026-10-14

> 同步面板进内容区：附近设备分三段、钥匙变了可重新配对、未加密空间明文提醒、点一下取比对码

### 新增
- 同步面板搬进页面内容区：左栏常驻「同步」入口，带真实在线台数，不再从右侧抽屉盖住内容。
- 附近设备分三段显示：需要重新配对 ／ 已信任 ／ 待配对。设备换了钥匙会单独成段，并直接给「重新配对」。
- 点「接入」后两台各显示同一串 **20 位比对码**（5 组 × 4 位）：抬头看一眼一样不一样即可，不用念、不用抄。
- 本机有空间没开加密时，同步页主动提醒：这些内容会在局域网上明文传输。

### 变更
- 首次配对改由**人**确认：点「码对得上，确认」之后才登记信任；点「取消」则一个字节都不发（原来「接入」即登记）。
- 撤销信任前先二次确认，文案写明「解除后它会拉不动你的内容，想再连要重新配对一次」。
- 配对码提示改成实话：它不是一次性的，用完后建议换一次窗口口令。更短的 6 位码需要 PAKE，**已决定不做**。
- 同步面板照高保真效果图收口：主视图只剩状态卡与两段设备，「高级」收成**一张卡**里的几行；三段的顺序改为**已信任 → 需要重新配对 → 待配对**，其中「需要重新配对」是异常段，没有时不占位。
- 状态行改成**随状态变的一句话**（例如「已和 1 台设备配对；对方现在不在附近，出现就自动同步」），并写清"对方在不在附近"。

### 修复
- 修掉去口令之后新设备产不出配对码的回归：没设过窗口口令时会当场自动生成一份。
- 取不到比对码时如实说明原因（设备密钥没生成／对方公钥缺／这一轮没有比对码），不再显示任何编造的码。
- 同步状态改用**同步引擎**的真实信号：原来只看本机那一下，后台自动同步在跑时界面不变、「绿点」也不亮。
- 「报出去的是」改成显示**真正枚举到的地址**（原来那一格是**绑定**地址 —— 绑通配时会显示成 `0.0.0.0`，等于报了个假地址）。
- 同步关掉时状态行不再写「正在自动同步」（那是把"开关是开的"说成了"正在发生"），圆点同时变无色。
- 修掉左栏「邮箱」点了没反应的报障：邮箱面板组件、store 与按钮都在，却**没有任何地方挂载它**（点了只改了 store，屏幕上什么都不发生，也不报错），现在按开关挂载并补了判据；⭐ 挂载时还关掉了它**自带的那颗入口**（否则栏里会多出一颗、徽标糊到内容区边上）。


## [1.92.11] - 2026-10-13

> 同步面板进内容区：附近设备分三段、钥匙变了可重新配对、未加密空间明文提醒

### 新增
- 同步面板搬进页面内容区：左栏常驻「同步」入口，带真实在线台数徽标，不再从右侧抽屉盖住内容。
- 附近设备分三段显示：需要重新配对 ／ 已信任 ／ 待配对。设备换了钥匙会单独成段，并直接给「重新配对」。
- 本机有空间没开加密时，同步页主动提醒：这些内容会在局域网上明文传输。

### 变更
- 撤销信任前先二次确认，文案写明「解除后它会拉不动你的内容，想再连要重新配对一次」。
- 配对码提示改成实话：它不是一次性的，配对完成后建议换一次窗口口令。

### 修复
- 修掉去口令之后新设备产不出配对码的回归：没设过窗口口令时会当场自动生成一份。
- 面板文案不再出现 Markdown 星号；未加密提醒在读数拿不到时不显示（读不到不等于零个）。


## [1.92.10] - 2026-10-12

> 中继那两格改说真话 · 删除文件如实报条数 · 老格式 .doc 在入口说清出路 · 设备级网格与一键信任整线 · 三条「界面没跟着状态走」的缺陷

### 新增

**设备级网格与一键信任**
- **个人空间的网格设置改成「设备级」**：监听地址／配对暗号／口令一处填好、所有个人空间共用（团队空间口径不变）。
- **一键信任（「点一下就通」）**：一端点完就通（不再要求两端各点一次），信任状态在界面上读得到。
- **每台设备一把自己的钥匙（Ed25519）**：门的鉴权从「认那串口令的哈希」改成「验签 ＋ 按设备查名单」，为「逐台撤回」打底。

**跨网中继**
- **中继那两格接进用户面**：读配置／连接＋握手／许可窗口判定都成读数，「已连上中继 ／ 剩余 N 天」由后端出；读数还标出「来源」（验过／占位／拒收三态分得开）。

**设置**
- 新增「**设置 · 同步 → 高级**」，把设备直连与严格模式收进设置中心。

### 变更
- **老格式 `.doc` 在入口说清出路**：导入对话框与 Office 面板都写明「请先用 Word/WPS『另存为 .docx』再导入」（⛔ 不把 `.doc` 放进选择器 —— 那条链只解析 `.docx`）。
- **「码」收进「严格模式（高级）」**：主路径只留「附近设备 ＋ 信任这台设备」。

### 修复
- **中继那一格不再说假话**：「许可证状态未接线」改成「还没配置中继（读不到有效期）」，且同一条原因不再在界面上重复两遍。
- **删除文件如实报条数**：删不到那一行时不再谎报成功（幂等 ＋ 如实回「删了 0 条」）。
- **三条「界面没跟着状态走」的缺陷**：跨行菜单叠开／删文件谎报成功／移动后侧栏不刷新。
- **「点文件夹，文件管理视图不切换」**：真因是"吞掉尾随 click"的标记永久留真。
- **编辑区两处手势缺陷**：表格浮动工具栏按了没反应；拖拽态丢掉 mouseup 会永久卡住。


## [1.92.9] - 2026-10-11

> Word 文档导入整线：认标题 ／ 加元数据 ／ 右键转成笔记 · 侧栏筛选控件收干净 · 加密空间附件按空间各存一份

### 新增

**Word（.docx）导入整线**
- **「从导入文件创建…」现在也吃 .docx**：选一个 Word 文档，直接变成一页新笔记（原件同时按内容寻址入库）。Markdown 那条老路**一个字没动** —— 它仍是「替换当前页」。
- **附件右键多一项「转成笔记」**：侧栏文件行与文件管理的右键菜单都有；⛔ **只有 `.docx` / `.docm` 才出现**（别的文件根本转不成）。转出来的页挂在**该文件所属的那一页**下面。
- **导入的笔记顶部带元数据三行**：来源 ／ 转换时间 ／ 字数·图片·表格。作者那一栏**拿不到就不写**（⛔ 不写「未知」当事实）；字数口径 ＝ 去掉空白后的字符数。
- **Word 的标题认得出来了**：中文 Word / WPS 把内置标题写成**数字样式 id**（正文里是 `2` / `3`，真名字只在 `styles.xml` 里）⇒ 现在**按真名字认**。原文连样式都没用的（纯手工排版）走一条**保守启发式**：整段加粗 ＋ 字号明显大于正文 ⇒ 当标题，并且**报告里标明「这几条是猜的」**。

**加密空间的附件**
- **每个空间的附件各存一份**：给「保险柜」这类加密空间引用的**老明文**补上了加密副本（先核内容指纹，对不上就拒绝、不覆盖）。这一步做完才敢动清理。

### 变更
- **侧栏「筛选空间」控件收干净**：去掉外框与填充（静止、悬停都不显形，聚焦仍显形）、桌面高度 44 → 36（手机仍 44）、左右与下面的空间卡片对齐（各 9px）。
- **新页面引导去掉「导入 Office 文档（docx）」那一项**：功能并进「从导入文件创建…」，页面上少一个按钮。
- **设置面板去掉重复的备份入口**，并去掉「自动备份提醒」那一节。

### 修复
- **「忘记口令？」的说明在浅色主题下看不见**：那块卡片是白底、而文字写的是白字 ⇒ 整块只剩一个钥匙图标。根因是它用了**跟着主题走**的背景色，而它所在的锁屏是**永远深色**的 ⇒ 改成同族的深色。
- **右下角「导入 Office」浮标去掉**：它在 390 视口下只有 79×25，移动端「命中区 ≥44」那条一直判它不合格；**双击 .docx** 唤起应用那条路照旧。
- **下载完成的词库项自动移到「可用（已装）」**（原来留在「按需下载」里，看着像没装上）。

### 其它
- **「读不到空间」的提示改成点名**：说明是哪个空间、怎么把它打开、以及在你打开之前**一个字节都不删**。
- 文档与判据同步：新增只读的附件引用体检、机器事实块里的命令数、以及若干条钉住「不许自己再实现一遍」的接线判据。

## [1.92.8] - 2026-10-10

> 加密空间可以直接切过去（切完问口令）· 锁屏文案不再重复、不再露内部术语 · 网格直连整线 ＋ 08-a/08-b 同步线 · 空间管理面板四处 · 库错误不再直达用户 · 移动端

### 新增

**加密与锁屏**
- **加密空间可以直接切过去**：从明文空间切到一个**未解锁的加密空间**，现在会真的切过去、随后弹出输口令界面。原来它被一句「要先输入口令才能进去」直接挡住 —— 而那时**没有任何地方能输口令**，等于走进死胡同。

**空间管理**
- **「空间」面板四处**：去掉每行那串空间编号；同步地址不再显示成一串公网 IP（改成「已同步」，完整地址留在悬停里，排障仍可见）；新增一颗**看得见的「切换」**按钮（原来只有悬停才提示）；副标题补上「切换」。
- **加密空间有文字标识**（侧栏与设置面板**同一处映射**，⛔ 不只靠颜色）。

**连接与同步（网格直连整线 ＋ 08-a/08-b 同步线）**
- **设备直连修好一整条线**（这是本版最实在的一件事）：**个人空间从不广播**是"一轮都跑不起来"的真因（公告报的空间与窗口／网格不同尺）；直连改成**后台自主节拍 ＋ 面板打开时更勤**；**每轮把"看到了什么"落库**（候选数 ＋ 收到公告条数）；失败**限流**并**点名"哪一台拉不动 ＋ 它自己的错误原文"**（原来只写"见每一行的 error"，而那个 error 根本没进库）。
- **自动同步不再拿 `space_id` 当"要不要跑直连"的判据**（个人空间的它本是空串 ⇒ 原来被整批滤掉，一次都不发）。
- **远端页不再带"本地不存在的引用"**：裁决／合并与网格批量应用都不再撞 FOREIGN KEY。
- **08-a/08-b 同步线**：设备名读写命令；**随机短标识**的生成与持久化；**公告带上本机短标识**（协议版本不动）。
- **服务器标识不再把地址渲染成文字**：只留颜色点，地址进悬停／读屏。
- 支持**按空间名称融合**。

**移动端**
- 移动端布局／浮层／视图三条门禁与随之修的一批页面问题。

### 修复

**连接与同步**
- **空间名称那一格**：`kind` 补进数据流 —— 个人空间不再显示那个同步标识。

**库与数据安全**
- **库打不开的原始报错不再直达用户**（`file is not a database` 那类只进日志）；锁屏不再露出内部原文。
- **切到一个打不开的空间不再弄坏主连接**：**要么全成、要么全不动**（原来先换连接再上钥匙 ⇒ 失败后整条连接上每句 SQL 都报错，界面满屏「保存失败」）。
- **读不到「当前是哪个空间」时取保守态**：不再把它当成"没有活动空间"而放行 —— 原来会**不弹锁屏、还继续往那个读不出来的库里写**。

**加密与锁屏**
- **锁屏那句报错不再重复、不再露内部术语**（去掉 `SM4` ／ `HMAC-SM3` ／ `EtM` ／ "密文完整性校验"那类词，改成一句人话，并且**把"口令不对"与"这把锁被改过"两种可能都说出来**）；**详细原文仍然进日志**，排障时以它为准。
- **一个空间的口令不再锁住其它空间**（闸门按**活动空间**判）；锁屏上给出一条**换到明文空间**的出路。
- 锁屏出路按钮去掉「放弃打开它，」前缀；锁屏文案精简（四个要点压成一句，要点一个不丢）。

**空间管理**
- 修掉「新建空间」那条 7 列 `SELECT` 的**运行期错误**。
- 默认改成**系统标题栏**（自绘标题栏那两个键的默认值原来同时是关的 ⇒ 一条标题栏都没有）。

**界面（能力面板与设置）**
- 「还没上架」那条长说明不再被压成**一个字一列**（flex 里缺 `min-width` 那一坑）；那条说明**压到两行 ＋ 悬停看全文**（DOM 里仍是完整那句，一个字没少）。
- 去掉「单空间迁移」两张卡片顶上的图标（并把随之变成死规则的那条 CSS 一并删掉，留墓碑说明它不许回来）。
- 用户面那句去掉内部词（「待拍板」那类），只描述用户看得见的状态。

### 其它
- **发布流程与门禁**：移动端那三条验收脚本收敛到共用的 Chrome 启动逻辑（`scripts/lib/launch-chrome.mjs`）。

## [1.92.6] - 2026-10-07

> 设置面板分层与渐进式披露（五招）· 导出 PDF / HTML 的图形真正画出来 · 模板导入不再丢封面

### 新增
- **设置面板分层**：左侧 11 项平铺改成 **4 组**（素标题 ＋ 细分隔线），AI 面板三块并列改成 **Tab**（默认停在「AI 助手」），命令面板补「外部 AI 接入（MCP）」入口。默认**全显**，另给一个「隐藏高级项」的个人偏好开关（重启后仍在）——⛔ 不做"默认只给基础项"（默认藏 ＝ 默认找不到）。
- **设置项渐进式披露**：开关**关着**的功能，它的配置整块收起来（只留开关、一句说明和一个灰框）——原来关着也照样铺满一屏。
- **Markdown 表格导入**：列宽按**内容**给（原来各列等宽，短列与长文挤成一样宽）。

### 修复
- **设置 · AI 页**：全库索引那些卡片不再**只占左半列**（页签化之后还留着「两块并排」的模板 ⇒ 真 Chromium 实测那张卡 310px ／ 内容区 634px ＝ **49%**）；正文顶部那个与面板名重复的「AI 服务」小节标题**删掉**；Web 版打开这一页也不再调桌面专属命令（控制台少一条 error）。
- **导出 PDF / HTML 的图形**：mermaid 图块现在**画出来**（内联 SVG），不再印成一段源码。根因是 Lexical 的导出只走**同步**的 `exportDOM`，渲染被移到「生成 HTML 之后」的异步后处理里；渲染不出来时**退回源码**，不会印成空白。
- **设置面板打不开**：点「设置」就抛 React 错误、面板整块空白。真因是一个 hooks 排在 `if (!open) return null` **之后**；同轮把 `check-hook-order` 的漏报一起修了（它看不见带泛型实参的 `useState<boolean>(…)`）。
- **模板导入**：`.shuyo-template.json` 里的**封面（题头图）与图标**一起带上 —— 原来导出再导入一次就没了（不报错、不提示）。
- **Mermaid（mindmap）**：源文没有缩进时按「全部挂到根节点」渲染（**源文一个字不动**）；中心节点文字**真正居中**（真窗口实测偏心 +32px → 0px）。
- **时间复盘**：点条目跳转不再卡死（每次渲染前先让一帧给浏览器）；「从时间复盘里打开笔记打不开」也修了（DB 锁被按住 ＋ 复盘把目录也当成条目）。
- **打开笔记与复盘提速**：打开路径上的 4 条命令与 `activity_feed` 改成异步（原来同步跑在主线程上）。
- **表格不再超宽**：在宽窗口里量出来的绝对像素列宽，按比例收回内容区。
- **Markdown 导入**：围栏代码块的**缩进不再被吃掉**（mermaid 的层级、JSON 的缩进都靠它）。
- **编辑器「更多」菜单**：锚到那颗 ⋯ 按钮（原来写死视口右上角）；顶端「保存为模板」收进菜单。
- **侧栏拖拽**：移动／拖到文件夹后**顺手展开**目标文件夹（原来看到的是"目标文件夹下面没有对应条目"）。

### 其它
- **发布流程**：release job 补 `checkout` —— v1.92.5 的 Release 正文落到兜底文案，真因就是这一步缺了；找不到 CHANGELOG 段时改为打 warning（不再静默）。
- **「全库索引」面板**美化：卡片化、主次按钮分明、进度条类名化、缺口明细可滚。


## [1.92.5] - 2026-10-07

> 图片缩放从当前尺寸起步 · Mermaid 渲染改串行闸门（解「开发版正常、正式版报错」）· 报错提示改成一整句

### 修复
- **图片预览**：滚轮缩放**从当前显示尺寸起步** —— 原来预览一开是「适应窗口」（4000px 的图在 900px 窗口里只有 22%），而缩放值却从 100% 起算 ⇒ **第一下滚轮直接从 22% 跳到 115%**；现在永远在当前显示尺寸上乘，顶栏在适应窗口时也显示百分比，旋转也不再跳回 100%。
- **编辑器报错提示**：改成一整句（原来那串压缩报错**自己就被提示框截断**，既看不到原因也照做不了）；**完整报错仍然一个字不少地打到控制台**。
- **Mermaid 图渲染**：所有渲染改走**全应用唯一一条串行闸门**（初始化按主题一次、渲染一个接一个）。修的是「**开发版正常、正式版报错**」那一条：正式版会把动态 import 内联成**一个** mermaid 实例，而一屏十几个图块同时 initialize/render 会互相覆盖模块级全局状态 ⇒ 抛错（错从 Lexical 的 decorator 抛出来，所以显示成 \`Minified Lexical error #335\`）。

### 变更
- **更新声明随版本走**：GitHub Release 正文改成**本版 CHANGELOG 段**（原来每版都是同一段通用文字），应用内「检查更新」读到的提示也换成本版说明（原来只有一句 \`ShuyoNote vX.Y.Z\`）。

## [1.92.4] - 2026-10-06

> 判据修复：手机浮层验收与设计对齐 · vitest 本机带一次重试（用户可见行为无变化）

### 修复
- **自动验收**（不改变任何用户可见行为）：手机「浮层 / 弹窗」那条判据此前连续四版都红在「文件预览」上 —— ① 文件预览**故意让开**左侧竖条与侧栏（那是对的设计），判据却要求它铺满整个视口；② "至少锁到一个滚动容器"在"这一屏本来就没有可滚内容"时无法满足；③ `.note-scroll` 那条没照它自己注释里写的"若该视图有它"来做。三处都改齐了。

### 变更
- `vitest` 标为可重试：本机跑全量测试时偶发的"测试文件读不进来"（机器资源抖动，不是用例失败）不再需要人工重跑 —— **本机的 `pnpm verify` 带一次重试，CI 保持不变（仍 0 次重试）**，且重试次数会写进报告。

## [1.92.3] - 2026-10-06

> AI 设置的模型名与落盘 ＋ 桌面窗口滚动不再带着整页走

### 修复
- AI 设置里的「模型」以**测试连接探测到的可用列表为准**：填的名字不在列表里时自动换成可用的那个（并在提示里说明换了什么），不再让人对着一个调不通的名字发呆。
- AI 设置**失焦即落盘**：此前设置中心里只有「保存」一个出口，改完模型直接切走会静默丢掉。

### 变更
- 桌面窗口里滚动不再"接力"到整页：侧栏与正文各自滚到底就停住（`overscroll-behavior: contain`），并且把文档这一层钉住（`html/body/#root` 的 `overflow: hidden`）—— 彻底消除"滚侧栏、整页上移、底下大片空白"。

## [1.92.2] - 2026-10-06

> 语音输入实时显示半截话 · 修设置里那两颗开关（空胶囊）

### 新增
- 语音输入**实时显示半截话**：说话时那半截还没定稿的话会浮在**光标旁边**（贴到屏幕顶部就翻到下方；拿不到光标就退到话筒按钮那儿；一律夹在视口里），定稿才落进正文 —— 半截话随时会改，插进正文会留下"改了又改"的鬼影，所以只显示不插。

### 修复
- 设置 →「外部 AI 接入」的那两颗开关以前只剩一颗**空胶囊**：不是"开着"不会变色，就是没有圆钮（类名用了本仓不存在的 `is-on`、又漏了圆钮子元素）。现在改回设置页既有的那套契约（开 ⇒ 类名 `on` ＋ `.ui-toggle-knob` 圆钮），与其它开关完全一致。

## [1.92.1] - 2026-10-06

> 修复「用 AI 写作」的 400 · AI 报错带出上游原话 · 外部 AI 面板重做与文案精简

### 修复
- 「用 AI 写作」带工具时**必然请求失败（400）**：工具名用的是 `pages.get` 这种带点号的形态，而上游要求 `^[a-zA-Z0-9_-]+$` —— 现在出网前换成 `pages_get`、模型答回来时查表换回内部 id（内部 id、MCP 工具面与审计**都不变**）。
- AI 请求失败不再只显示「400 Bad Request」：会把上游的原话带出来（模型名不对 / 欠费 / 参数不支持 / 密钥无效……一句话说清）；上游返回 HTML 或纯文本报错页时也会压平成一句给出。
- 上游返回的 JSON 里没有可读 message 时**明说**这一点，不再什么都不说。

### 变更
- 设置 →「外部 AI 接入（MCP）」整块重做：改用设置页既有的行/分区样式（分区标题、令牌与配置各成一块、开关与标题对齐），文案里的 `**加粗**` 标记改成真正的加粗。
- 设置左侧导航里那一项的副标题精简为「外部 AI 读写 · 默认关闭」（原来 45 字、折三行）。


## [1.92.0] - 2026-10-06

> 外部 AI 接入（MCP）：读 ＋ 写（默认要你确认，免确认必留痕）＋ 设置里的开关

### 新增
- 外部 AI 接入（MCP）：Claude Code、DSH/WorkBuddy 这类支持 MCP 的助手可**只读**访问本机笔记库 —— 列页面／搜页面／看块与反链／读附件（7 个只读工具）；默认**关**、只绑本机 `127.0.0.1`、要会话令牌，关掉立即失效。
- 设置 →「外部 AI 接入」：开关、状态（在不在听、端口）、令牌（可复制／可换一枚）、以及一段**可以直接粘贴给 AI** 的配置。
- 外部 AI **写**能力：新建页面／追加内容 —— 默认**不落库**，会变成一条「待你确认」的改动，你点确定才写（拒绝就一个字节都不写）；「免确认」开关（**默认关**）打开后直接写，但**每一次写都留一行审计**（哪个外部会话、什么时候、调了什么、成功还是失败）。
- 编辑器顶部工具栏最左边新增**语音输入**话筒：点一下开始说话，识别到的文字插到光标处。
- 桥（`tools/shuyonote-mcp/`）与它的使用说明：怎么接 Claude Code / DSH、七个只读工具各能干什么、排错对照表。

### 变更
- 只读面清单改为**生成物**驱动，并新增**写面**清单；`host: "frontend"` 的能力（如索引覆盖报告）不再出现在 MCP 面上 —— 它在宿主面调不通，列上去只会让外部助手撞墙。
- 桥改成**客户端**（App 当服务端）：工具清单与权限校验都在 App 那一侧，桥只转发、不判权限、不碰库、不写审计。

### 修复
- 「未链接提及／反向链接／附件」现在跟随「内容宽度：自适应」一起铺开，并与正文左对齐（此前正文铺开了、它们还缩在 780px 的中缝里）。
- 流程图（Mermaid）导出：成功时也给一句提示（此前只有失败那条会说，成功时屏幕上一声不响）。
- 设置里关掉外部接入开关时，把开关**写进配置**（此前只停监听 ⇒ 「每个请求再核一次开关」那道闸门等于不存在）。
- 窄屏（≤480px）把「导入／模板」收进「⋯」菜单：语音输入那颗按钮加进来之后，320px 宽的机器上那一行会溢出视口。

### 其它
- 新增判据：`check-mcp-bridge-stdout`（桥的 stdout 只许协议消息）；Rust 侧三条（工具面随开关、外部写走草稿不落库、免确认写必留痕）；前端三组（语音输入通道、外部草稿分岔路、设置面板文案）。

## [1.91.31] - 2026-10-06

> 撤掉顶端工具栏 · 空页引导修好 · 记住位置 · 表格两处修复

### 新增

- **记住每一页的滚动位置**：翻到中间切走、或刷新/重开应用回来，都接着上次的位置，不再回到顶部。
  按页各记一份；没记录过的页仍显式回顶部。

### 变更

- **撤掉顶端工具栏那四颗（AI 助手 ／ 讨论 ／ 通知 ／ 目录）**：桌面标题栏那一截与手机顶部那一整行都去掉了。
  讨论 / 通知 的入口改到**编辑器工具条的「⋯ 更多」菜单**与**命令面板**（搜「讨论」「通知」）；
  目录本来编辑器工具条上就有一颗。装了声明常驻面板的插件时，那条工具栏只为插件入口出现。
- **空页引导更好用**：去掉「新手清单」那块五步待办列表；引导现在稳定出现（「点这里开始编辑」
  ＋ 三个起手式 ＋「创建为数据表格」一排），并且空白页上**只剩它一个占位**。

### 修复

- **刷新/重开之后回不到原来那一页**（「当前页面还是不能持久」）：启动时"打开哪一页"由两处赛跑——
  "还原上次那一页"与"兜底打开第一页"同时发出，后者还会把记住的页改写成第一页 ⇒ 记忆每轮都被自己抹掉。
  现在这个决定收口到 `loadPages` 一处。
- **空页面引导一闪就没**：旧口径把"一个空段落"判成"有内容" ⇒ 新建页面立刻不再显示引导。
  改成按**有没有真内容**判；只有图片/表格/嵌入的页面仍然算有内容（不显示引导）。
- **拖表格列宽时会误触发块选**（弹出「已选 1 块 ｜ 多选模式 ｜ 复制 ｜ 删除 ｜ 清空」）：
  块手势的排除清单原本被抄成三份、只补过其中一份，框选那条路漏了列宽手柄。
- **拖列宽之后表头丢背景色与加粗**：拖过列宽的表格会渲染 `<colgroup>` 并放在表格第一个子元素处，
  第一行不再是 `:first-child` ⇒ 表头那条 CSS 整条不再命中。改成按行类型取第一行。

### 其它

- 六处版本号同步；本机真 Chromium 复核 `mobile-layout` 66/0、`mobile-views` 315/0；
  新增判据：`lib/blankPage`、`lib/scrollMemory`、`editor/blockGestures`、`components/NewPageGuide`，
  以及 `check-panel-layout` 的表格表头三条。

## [1.91.30] - 2026-10-05

> 修两处用户可见缺陷：竖条模板中心文案 ＋ 从模板中心建页落回原视图

### 修复

- **左侧竖条「模板中心」的悬停提示/无障碍名显示成 `templateCenter`**（键名本身）：
  它的 `labelKey` 少了 `nav.` 前缀，文案表里根本没有这个键。现在正常显示「模板中心」。
- **从模板中心建页面/数据库后会落在别的视图上**：建完那一步还调了一次 `leaveTemplates()`，
  它会把视图**无条件**设回"上一个视图"——于是从「文件管理」进模板中心建库时，
  用户看到的是文件管理、新建的库不出现。同一个坑 2026-10-04 在另外两处修过，这一处漏了。

### 其它

- 六处版本号同步；另修三条移动端验收脚本（选择器与异步等待），本机真 Chromium 复跑：
  `mobile-layout` 66/0、`mobile-views` 315/0。

## [1.91.29] - 2026-10-05

> mermaid 图变成能用的看图器 · 表格行高 · 记得当前文档

### 新增

- **mermaid 图块变成能用的看图器**：鼠标移进图块，顶栏出现「图表 / 代码」两个页签；
  右侧是缩放（−/＋、点百分比回到 100%，0.25×–4×）、下载、全屏（Esc 退出）。
  「代码」页就是编辑面，改完保存自动回到图。
- **刷新 / 重开之后记得当前文档**：启动时把你上次打开的那一页自动接回来；
  那一页被删掉、或记住的是别的空间，就不还原。
- **表格行高变紧凑**：单元格里的段落不再吃正文那份块间留白（一行约 62px → 约 39px）。

### 修复

- **mermaid 图此前根本不显示**（打开旧页面只看得到代码块）：三处入口各缺一块 —— 导入/粘贴
  没转成图块、已存内容（含 CRDT/Yjs 平面里的）加载时不迁移、只读视图的渲染开关写反。
- **PNG 导出报 `Tainted canvases may not be exported.`**：mermaid 配置里 `htmlLabels`
  写错了位置 ⇒ 产出 `<foreignObject>` ⇒ 浏览器判定画布变脏。现在导出直接给 PNG，
  导不出才回落 SVG。

### 其它

- 六处版本号同步；CHANGELOG 新增本段。

## [1.91.28] - 2026-10-04

### 新增

- **个人空间也能用「附近设备直连」**（此前只有团队空间可以）。个人空间不经过服务器，
  所以它没有服务器上的组织空间 id —— 而网格（设备直连）原来要拿它「对暗号」。
  现在多了一项**「配对暗号」**：两台设备填同一个暗号，在同一个网络里就能直接互连，
  不经过服务器。`sync_profiles` 加了一列 `mesh_room`（含迁移）；团队空间不受影响
  （`space_id` 非空时仍以它为准）。
- **模板中心并进统一的视图体系**：它现在是 `AppView` 的第 7 个值，可从左侧竖条直接切换，
  也能用命令面板进入。
- **md / html / txt 文件预览**：md 支持源码与渲染两种形态，html 可切源码/沙箱渲染，
  并支持「转为笔记」；文件预览在桌面端与页面同级（不再盖住整屏）。
- **PDF 阅读器的两个侧栏（目录 / 批注）记住开合与宽度**：宽度改按**窗口比例**存，
  窗口拉大拉小时占比不变；旧的像素值只读一次做迁移。

### 变更

- **个人空间不再显示「服务器同步」相关内容**：服务器那一段只列团队空间，顶部那枚
  「已登录 / 未登录」胶囊对个人空间不显示（它不经过服务器），状态文案改成
  「附近设备直连」。
- **文件管理列表**：行距收紧（上下 10px → 4px）；日期列固定宽、文件名列吃掉剩余，
  右侧不再留一大片空白。
- **md 预览顶栏**改成无边框纯图标工具栏（尺寸统一，去掉文字，名字进 tooltip）。
- 侧栏、右键菜单、md 预览顶栏的图标统一收进 `components/icons.tsx` 一处图标源。
- 「设备直连」那一块的说明文案大幅精简（13 行 → 4 行）；按钮补上 44px 高度
  （与输入框齐，同时守住「可点控件 ≥44」那条规矩）。

### 修复

- **点侧栏里的文件夹打不开文件管理视图** —— 一句 `leaveTemplates()` 把刚设好的 view
  改了回去（模板中心并进 view 之后，那些「setView 之后再 leaveTemplates」的补丁
  从冗余变成了有害）。`openPage` 里同一形状的一处一并修掉。
- **个人空间下「设备直连」整块不显示**，且「设口令 / 保存地址」必然报「还没有 space_id」。
- `check-overlay-registry` 的一处误判（把 `//` 注释里的 `/*` 当成块注释开始）已修。
- 页面 / 文件夹 / 空间改名统一改成弹窗（原来有内联输入框）。


- **「本地出测试包」收成一个脚本（`scripts/android-test-apk.ps1`），并补上**两道签名守卫**。
  为什么值得收：真机验收（两台手机、局域网发现、网格交换、面板读数）出包的次数远多于发版，
  而每次真正会出问题的一直是**两件事** —— Android 工具链环境（NDK / OpenSSL / perl / make）
  与**签名**。脚本把 `docs/TESTING.md` 那条配方固化成一条命令：设好环境 ⇒ 构建 arm64 未签名包
  ⇒ `zipalign` ⇒ 用**测试钥匙**签（别名 `shuyonote-test`，与两台手机已装那把一致 ⇒
  `adb install -r -d` **就地升级、不丢数据**）⇒ 打印装机命令。产物落在 `tmp/android-test-apk/`
  （`tmp/` 已被 gitignore）。另给一个 `-UnsignedApk <路径>`：**不重新构建**，只把已有的未签名包
  重新签一遍（本轮清一个外部脚本的遗留就是用它）。
  ★ **两道守卫**（都是被真事故逼出来的）：① 每一步的**退出码**；② 签完**逐字比对指纹**
  （`98128a67…`）。事实现场（另一个 worktree 的脚本日志）：那份脚本把别名写成 `shuyonote`
  （密钥库里只有 `shuyonote-test`）⇒ `apksigner` 没签上、`verify` 报
  `Missing META-INF/MANIFEST.MF`，**而脚本照样打印"signed = …"并 exit 0** ⇒ 产物是**未签名**的：
  装到手机上要么失败，要么逼人卸载重装 —— **而卸载会连 App 数据一起删**。这类"报成功其实没成"
  正是本仓花最多代价去消灭的形状。
  实测：真跑一遍（`-UnsignedApk` 指 16:03 那个未签名包）⇒ `fingerprint OK`、产物落 `tmp/`；
  **变异**：把期望指纹改错 ⇒ 守卫开火；对未签名副本 `apksigner verify` ⇒ `exit 1` +
  `Missing META-INF/MANIFEST.MF`（两种坏形状都拦得住）。
  ⚠️ 两条使用边界写在脚本头里：`.ps1` **必须纯 ASCII**（`check-ps1-ascii` 扫全仓的 `.ps1`，
  含 scratch 目录 —— 本轮先用中文注释踩了一次、当场改回）；以及 `src-tauri\gen\android`
  是**所有 worktree 共用**的生成目录，两份脚本都按"取最新的 `*-unsigned.apk`"签名 ⇒
  **出包一次只在一个 lane 里跑**，否则会各自签对方刚产出的包。

- **丙-④ 落地：附件（图片 / 文件）也能**从网段里的对端**取回来，不再只认服务器**。
  这一片补的是丙的最后一块：附件的**内容寻址**早就在（按 sha256 找），缺的是"**该跟谁要哪一份**"。
  改动四件：
  ① 网格窗口新增 `GET /mesh/attachment?space_id=…&hash=…` —— 把**本机手上那一份**字节发出去
  （与 `/mesh/pull` 同一条口径：**只服务我有的东西**，没有账本、不代收、不去问别人）；
  ② 「按需取字节」那条命令变成**两个来源依次试**：绑了服务端先问服务端（甲那条**原样保留**），
  再按 `mesh::mesh_peers` 定下的顺序**逐个问对端**；一个都取不到时**如实说**是哪一种"取不到"
  （服务端报了什么 / 这个空间没绑组织空间 id / 网段里没人 / 有人但都拿不到）；
  ③ 回的是**读数**而不是一个数字（`size` / `source` / `peer` / `note`）—— 那句人话由 Rust 拼好，
  界面**原样显示**：从前两个调用点都写死"已从服务器取回"，而从对端取回时那句话是**假的**
  （网格这一档正是为"不连服务器"准备的）；
  ④ 「下载」这条路**仍然只有一份实现**：`sync::download_one_attachment` 从"自己发请求"改成
  "收一个已发出的响应"，于是甲（服务端）与丙（对端窗口）共用同一段落盘 / 加密 / 落库代码 ——
  这正是那份文件头注里"P6.3 不许再写第二份下载实现"要求的形状。
  ⚠️ 顺带一处**形状统一**：网格窗口的响应从 `(u16, &str, String)` 改成结构体 `Reply`
  （带内容类型 ＋ **字节体**）—— 给二进制另开一条发送函数会让"写头 / Content-Length / flush"
  变成两份实现，而两份里写错一处长度，症状是"偶尔截断"，最难查。
  判据：★ `an_attachment_comes_from_whichever_peer_actually_has_it`（真环回、两个窗口：
  第一台没有 ⇒ 404 且说清"这一台没有"、第二台有 ⇒ **字节逐字节相同**；另附 403/401/501/400
  四种"取不到"）· ★ `the_attachment_failure_note_says_which_kind_of_nowhere`（纯函数：四种成因
  分开说，且"没问过就不许说问了 N 台"）· `the_attachment_endpoint_is_a_route_not_a_not_yet`
  （新端点别被"这一档不支持"那条抢走）· 接线判据 `attachmentFetchSource.wiring.test.ts`
  （两个调用点都必须用 Rust 的 `note`；契约与 Web 侧同形）。
  **变异实测**：把发附件那一步换成"回空体" ⇒ 第一条当场红。

- **侧栏「同步」上多了一个数字角标：有 N 页等你裁决**（丙-⑤ 的收尾）。
  为什么是"角标"而不是"后台同步时弹一句话"：后台的自动同步（近实时 / 按间隔那两档）**不弹任何话**
  （静默设计），而"有页等你裁决"是**要用户动手**的事 ⇒ 它需要的是一个**持久**的去处，而不是
  一转瞬就没的提示。**只报要动手的那一件**：「待取回的远端版本」有就显示数字；"你输了但没丢"
  （已进版本历史）**不报** —— 那件事不需要用户做任何事，状态行里那句已经说清了。
  ⚠️ 角标读的是**库里那张队列表**（`listPendingRemotePages` 的 `total`），**不是**某一轮同步的
  临时读数 —— 后者转瞬即逝，而真机现场刚抓到过"读数说有、清单里没有"那类不一致。
  ⚠️ 它常驻挂载（就是侧栏那颗按钮）⇒ 弹层没打开时也在每 30 秒对一次账（"用户没打开面板"恰恰是
  最需要角标的时刻）。判据：`syncConflictSplit.wiring.test.ts` ⑤（钉"读队列 ＋ 有自己的定时刷新
  ＋ 不许跟着某一轮读数走" ＋ `.sync-badge` 样式在）。

- **新增门禁 `check-store-subscriptions`（Zustand 订阅粒度），并同批修掉 16 处**。挡住
  "组件对整个 store 订阅"这一种写法：`const { openPage } = useNotes();` 读起来像取几个字段，
  实际是**订阅整个 state** —— 任何一次 `set()` 都会把它唤醒，而它用到的 action 引用恒定、
  本来一次都不该被唤醒。复核状态管理选型评估时实测：213 个 store 调用点里这种写法占 39 处 / 32 个
  文件（其中 13 处**一个 state 字段都没读**），最重的是 `src/components/PageTree.tsx` 里的
  `TreeItem` —— 它是**每个可见树节点渲染一次**的组件却也整店订阅，叠加自动保存路径每次都全量
  重拉页面表 ⇒ 打一次字停 1 秒就会唤醒 N 个树节点实例，外加 `DatabaseView` / `FileManagerView` /
  `SyncPanel` 一起重跑 render。已改的 16 处：`PageTree` 三处（`TreeItem` / 批量工具条 / 树本身）
  改为字段级选择器，13 处"只用到 action"的与 `SyncPanel` 的 `useSyncStatus()` 改为动作走
  `getState()`。这类写法与 `check-hook-order` 同族：**不炸、不报错、测试全绿**，只是
  安静地多渲染。基线 `scripts/store-subscription-baseline.json` **只减不增**（与
  `check-doc-content-access` 同口径），且**按文件计数、不记行号** —— 第一版记了行号，当天就因为在
  一处订阅上方加了 8 行注释而误报"新增 1 处"（实际一处没多）；行内 `// gate-allow: <理由>` 可显式
  放行；已接进 `pnpm build` 与 `pnpm verify` 的 contract 组，自测
  `node scripts/check-store-subscriptions.mjs --self-test`。

- **其余 23 处整店订阅也全部收窄，基线清空（`{}`）** —— 门禁从"只减不增的存量清单"变成**无例外的硬规则**。
  本轮改的是 `FileManagerView` / `DatabaseView` / `GraphView` / `CommandPalette`（四个大组件：
  只订 `pages`/`currentId` 等真正渲染用到的字段，动作走选择器或 `getState()`，不再被
  `loading`/`searchQuery` 等无关字段唤醒）、`App.tsx` 的两处（`NoteEditor` / `AppShell`）、
  以及 `AiAssistantPanel` / `AiSettingsForm` / `SettingsDialog` ×2 / `PdfReader` / `FilePreviewDialog` /
  `FormulaEditorDialog` / `EmojiPicker` / `PluginViewOverlay` / `PluginViewPanel` / `PluginIndexPanel` /
  `InlineAiDraftBar` / `UnlinkedMentionsPanel` / `PageLinkSuggestPlugin`。**唯一保留的整店订阅是
  `PluginManager`**，用行内 `gate-allow` 显式放行：它要 `usePlugins` 约 30 个字段（其中 18 个是
  恒定引用的动作），拆成选择器只是把一行变成 18 行、零收益 —— 理由写在代码里而不是人脑里。
  顺带修掉 `FilePreviewDialog` 里那处**渲染期 `getState()` 快照**（`folderId` 变了组件不重渲染 ⇒
  "导入为页面"会落到旧目录），改成在点击时现取。

- **`check-hook-order` 补进门禁注册表**（`scripts/lib/gates.mjs` 的 contract 组）。它此前**只挂在
  `pnpm build` 链上**，于是本地一键验收与 CI 的 `checks` job 都**跑不到它** —— 同一个坑
  `mobile-views` 在 2026-09-22 踩过（`gates.mjs` 里那段注释就是为它写的）。只在 build 链上的门禁
  在 verify 路径上是隐形的，等于没有。契约组因此从 20 条变成 21 条。

- **新增门禁 `check-dead-code-receipts`：`#[allow(dead_code)]` 不许无名无期**。清死代码时查出的不是
  "几个小毛病"，而是**一整类没人管的东西** —— 豁免**不产生任何输出**，所以它过期了、挡住了什么，
  都不会有人看见：`sync.rs::IncomingChange.seq` 挂着豁免却**被生产代码读了 8 处**；
  `commands.rs::mupdf_compiled()` 的 body 就是 `cfg!(feature)`，唯一使用者是一条
  `assert_eq!(cfg!(f), cfg!(f))` 的**空转判据**；`security.rs` 一次"文档与属性留在上一个函数下面"的
  事故让一个夹具生成器**被 libtest 注册两遍**（跑两遍）、另一个彻底不可达；`build.rs` 里还留着一份
  搬走后的 `find_gm_marker_deprecated` 副本。门禁只做一件机器能做的事：每处豁免要么**删掉那段代码**、
  要么把"只服务判据 / 仿真夹具"的项门进 `#[cfg(test)]`（"产品里根本不存在"比"编进来了没人用"诚实）、
  要么带一句 `// ★ YYYY-MM-DD 收据：为什么留 ＋ 什么时候删`。它**不判**理由好不好（那要人读），
  只判"**有没有人会想起来它**"；命中必须**在代码里**（复用 `lib/rust-scan.mjs` 的区域掩码 ——
  仓里有十几处注释**在讲**这件事，grep 式扫描会把它们全算成违规）；生成物
  （`capabilities_gen.rs`，豁免由生成器统一决定）显式列进 `EXEMPT` 并每次打印。自测
  `scripts/check-dead-code-receipts.test.mjs` 14 条，含**三条变异实测**（抹掉真实文件里的日期 ⇒
  那一条当场红）。同批把编译告警从 `cargo check --lib` 11 条 ＋ `--lib --tests` 7 条清到 **0 / 0**。
  ⚠️ 顺带查出一处**真缺口**（不是死代码，所以留了收据而不是删掉）：**收侧没有 `observe`** ——
  对端时钟快时，"因果上更晚的改动"会判给远端。**已在同一天的另一笔里修掉**（见下面 `### 修复`
  那条"对端时钟快不该压住本机后改的那一版"）。

- **删掉一份重复的图标（清冗余文件）**：`public/icons/mark.svg` 与设计母版
  `design/logo/shuyonote-mark.svg` **逐字节相同**（`sha256 5D64933A…`），而 `manifest.webmanifest`
  与 `index.html` 列出的每一份图标里都**没有它** —— 「关于」对话框早就改成内联 SVG（理由写在
  `AboutDialog.tsx` 里：桌面端取不到那个绝对路径）⇒ 它只是那次改动留下的副本，而 `public/` 是
  整目录进产物的，每个用户白下一份。审计口径：把"没人按任何写法引用过"与"与保留文件逐字节相同"
  两条**同时**成立才算冗余（同类里 `signed-plugin-alt.zip` 与 `signed-plugin.zip` 也逐字节相同，
  但那是**有意**的 —— 同一份包被两把不同密钥各签一次，`tests/fixtures/README.md` 写着理由）。

- **新增门禁 `check-prism-components`**：**代码块高亮只许有一条装配路径**（`src/editor/prismSetup.ts`
  的模块化 import）—— `public/prism/` 下不许再有 vendored 组件、`index.html` 里不许再有
  `<script src="prism/…">`；另有只报告不判红的静态对账（选择器列了、而 `prismSetup.ts` 没显式
  import 的语言，今天 markdown / yaml）。它起于下面那条真事，自测 8 条含两条变异实测。


- **修掉"单向发现"：热点主机那台终于也能被它底下的客户端发现**（2026-09-26，真机现场抓到的）。
  现场：Mate 40（热点主机）看得见 MIX 2，而 **MIX 2 看不见 Mate 40**（`lan_status` 一边 `peers: 1`、
  一边 `peers: 0`）⇒ 网格只能**一个方向**拉（上一轮真机复验 §15.1 也是这个形状，当时只当成环境性质记下）。
  根因（代码里读出来的）：公告只发 `default_targets` 那两条 —— `255.255.255.255` 是**受限广播**，
  它按**默认路由**挑出口；而**热点主机**的默认路由是**蜂窝**（`network_type` 实测就是 `cellular`）
  ⇒ 那条广播发到蜂窝去了，热点底下的客户端**永远收不到**；客户端的默认路由就是 wlan0 ⇒ 它的广播
  主机收得到 ⇒ 于是**只有单向**。（`set_broadcast(true)` 与 MulticastLock 都救不了这一格：
  受限广播不是组播。）
  修法：公告目标**每一轮现算** ＝ 默认那两条 ＋ **已经认识的对端的单播地址**（去重、跳过解析不出来的）。
  客户端先被主机听见（它的表里就有了客户端的地址）⇒ 主机下一轮把公告**直接发回那个地址** ⇒
  反方向补上。⚠️ **代价如实写**：冷启动那一次表还是空的，只能靠广播 ⇒ 单向的那一半最多要等
  **一个广播间隔**（30 秒）才被补上；这不影响收敛，只影响"多久露面"。
  判据：★ `lan::tests::announce_targets_add_a_unicast_hop_to_every_peer_we_have_heard`
  （表里有对端 ⇒ 目标里就有它的地址；空表 ⇒ 老形状逐字不变；坏地址跳过；重复去重）＋
  `lan_state::tests::the_announce_loop_recomputes_targets_from_the_live_peer_table`
  （那条无限循环起不了本机判据 ⇒ 源码级钉"必须按活的表现算、不许退回循环外算一次"）。
  **变异实测两条**：`announce_targets` 退回只回默认两条 ⇒ 第一条当场红；循环退回循环外算一次 ⇒ 第二条红。
  ⚠️ 写第二条时踩了一个坑并留在这儿：`include_str!` 把**判据自己**也读进去了 ⇒ "不许出现"的那个模式
  必须**拼出来**（`format!("let targets = lan::{}(", "default_targets")`），写成字面量会自己命中自己
  —— 第一版就是这么**假红**的。

- **「同步方式」不再是空话：显示「近实时」时，那句"连不上退回每 5 分钟兜底"真的挂上了**（口径对齐）。
  真机实测（两台手机）读出来的现场：面板显示**近实时**、那句人话承诺"连不上时**退回每 5 分钟兜底一次**"，
  而机器上一次自动同步都不会发生。根因是**两个键只有一半被写**：「近实时」那个开关**默认就开**
  （`lib/nearRealtime.ts`），而"间隔"那个键**只有用户动过下拉框才会被写** ⇒ 从没动过的机器落在
  `{间隔: 没写(=0), 近实时: 开}`。⚠️ 而这个组合**本来就是判据里写死的坏设置**
  （`syncMode.test.ts` 把不变式写成谓词：`pollingStillMounted({autoMs: 0, nearRealtime: true}) === false`）
  —— 以前只有**写**那一侧守它（`settingsForMode("realtime")` 给 5 分钟），**读**这一侧没兑现，
  于是"轮询必须**无条件**挂着"这条不变式在默认设置下**并不成立**。
  修法：**行为侧唯一入口**改成 `effectiveAutoSyncMs()`（`App.tsx` 那条定时器读它）＝
  `f(间隔档位, 近实时开关)`；间隔写了就听间隔，没写而近实时开着 ⇒ 按 `SYNC_REALTIME_FALLBACK_MS`
  （与 `settingsForMode("realtime")` **同源**）；近实时关着而间隔是 0 ⇒ 真的是「关闭」，一个字不加。
  顺带补掉一个同族的洞：**有效间隔是两个键的函数，而写这两个键是两步** ——
  `setAuto()` 那次广播发生时近实时**还是旧值**，「近实时 → 关闭」会被算成"还开着 ⇒ 挂 5 分钟兜底"
  ⇒ 用户选了「关闭」却每 5 分钟自动同步一次。所以面板在两半都落定之后再广播一次
  （`broadcastAutoSyncChanged()`，事件名仍只写一处）。判据：`syncMode.test.ts` 新增 5 条
  （★ 承重那条把**真机现场的形状**钉住：两个键都没写过 ⇒ 有效值必须 > 0，且与那条不变式谓词一致）
  ＋ 接线判据 `useSyncStream.wiring.test.ts` ⑧ 改为钉 `effectiveAutoSyncMs()`（它守的还是那件事：
  **不许**变成"开近实时就不轮询"）＋ `syncControls.wiring.test.ts` ⑦ 钉"第二次广播必须在近实时那半之后"。

- **两边是同一页时，不再说"你本机那一版让给了远端"**（丙-⑤ 的收尾一刀）。
  真机收尾那轮读出来的：把两台手机的测试页都恢复成空白后（内容完全相同），读数照样说"你输了一版"。
  它**不算撒谎**（那一版确实在版本历史里，只是 `snapshot_before_save` 去重了），但一个字的
  new information 都没有 —— 而状态行里这种话多了，用户就会开始**不看它**，可这句人话的全部价值
  恰恰是"你输了，但东西在这儿"。修法：`doc_content::same_page(cur, page)`（标题 ＋ 正文按"同一份文档"
  比，**一处实现**）同时管两处 —— 覆盖前那一刀**不快照、不记账**，`stash_pending_remote`
  **不记「待取回」**（后者上一轮已落，这次把谓词收成同一个）。承重判据
  `a_stamp_losing_edit_that_is_the_same_page_is_not_a_loss`（**变异实测**：把守卫关掉 ⇒ 当场红，
  报 `["p1"]`）；反面那一半仍由"内容真的不同时才记"那条看着。

- **真机现场抓到的一处多报：一轮里"先输后赢"的那一页不该还挂在"等你裁决"里**（丙-⑤）。
  Mate 40 上一轮真机网格交换（拉回 5 条）的报告写着 `awaiting: 1`，而同步面板的
  「待取回的远端版本」**是空的** —— 通知与现场对不上，用户只会以为那一页丢了。根因：同一批里
  这一页**先**被页级保留本地（远端那一版进「待取回」），**随后**又被同一批里更晚的那一版盖过
  ⇒ `clear_pending_remote` 把库里那条清了，**却没把读数里的 id 去掉**（读数与库两处真相）。
  修法一句话：**读数里的每一项，落完库之后还得真的在** —— 清库那一步同时 `retain` 掉那个 id。
  承重判据 `sync::tests::a_page_that_wins_later_in_the_same_batch_leaves_no_pending_claim_behind`
  （同一批里先给一条更早的、再给一条更晚的，要求"库里没有 ＋ 读数里也没有"）；
  **变异实测**：去掉那句 `retain` ⇒ 当场红（`读数不该再提这一页：["p1"]`）。
  ⚠️ 这条**判据是人类先看见的、不是它先红的** —— 本机那两条（网格重放 / 假账）都没覆盖
  "同一批里同一页出现两次且胜负相反"这个形状；真机那 5 条恰好是它。⇒ 教训写在这儿：
  **"同一页在一批里被应用两次"要当成常规形状来想**（重放、多版本追赶、游标回退都会造出它）。

- **网格那一轮不再"静默换过"：你输掉的、以及等你裁决的那两件事都报出来**（丙-⑤ 第二片）。
  上一片让收侧在覆盖前把本机那一版存进版本历史，但**网格这一档没有服务端** —— 甲那条路靠
  `sync_workspace` 应答里那份 `conflicts` 告诉界面"有页出事了"，网格这条路**根本没有那个字段**：
  `mesh_sync_now` 只回 `(拉了几条, 水位)` ⇒ 一次"对端戳更晚、你本机那一版被盖掉"的交换，与一次
  "什么都没发生"的交换**长得一模一样**。这正是本项目付过账的那种静默。现在：
  ① `sync::apply_pulled_changes` 把"本机那一版让给了远端"的页**按页去重**记进 `superseded_page_ids`
  （只有**真存下了**才记账 —— 后面那句人话要对用户说"在版本历史里"，说了就得是真的）；
  ② `mesh::absorb_peer_batch` 的返回从 `(applied, tail)` 变成 `Absorbed { applied, tail, superseded,
  awaiting }`，`PeerPullReport` 逐台带上这两项（`awaiting` ＝ 远端那一版进了「待取回的远端版本」，
  **方向与 superseded 相反**）；
  ③ 新纯函数 `mesh::round_note` 拼那句人话，**老那两句逐字不变**（"拉了 N 台对端"／"其中 M 台没拉动"
   —— 它们是"没开／没人／拉不动"三件事的分辨器），只在真有事时追加"其中 N 页你本机那一版让给了远端
  （已存进版本历史，编辑器工具栏点「版本历史」能找回）"与"另有 N 页等你裁决"；
  ④ 面板在**网格那一轮之后**补刷页面列表与「待取回的远端版本」—— 那两份清单原先是在
  `try` 里（＝网格开跑**之前**）读的，不补这一下就是"刚说有 2 页等你裁决、那一段还是空的"。
  ⑤ 顺带修掉那两句人话**可能说谎的根**：`doc_content::stash_pending_remote`（两侧同一处收口）
  现在**不记"与本地逐字相同"的那一版** —— 那一版被记下来就是**假账**（用户点「采用服务端」是
  个 no-op，清单却永远挂着它，界面还会因此报"有 N 页等你裁决"）。它出现的时机很平常：
  **同一批重放**（收侧失败 ⇒ 水位没推 ⇒ 下一轮再拉同一批）＋ 老规矩"同一 `seq` 重放 ⇒ 保留本地"。
  比的是**用户看得见的那两样**（标题 ＋ 正文）；标题变了（正文一样）**照样记** —— 用户裁决的是
  "整页用谁的"；读不出本地那一行（刚被软删）⇒ **照旧记**（fail-open：宁可多一条痕，不许少一条）。
  判据：`mesh::tests::absorb_reports_what_the_user_lost_so_a_mesh_round_is_never_silent`（一轮里
  把两个相反方向各走一遍，并要求"报成 superseded 的页**真的**在版本历史里"）＋
  `the_round_note_says_what_the_user_lost_and_keeps_the_old_two_sentences`（含跨台累加与"没发生的事
  一个字都不许说"）＋ 两侧成对的假账判据 `doc_content::tests::a_stash_that_matches_what_is_already_local_…`
  ↔ `docContent.test.ts`「与本地逐字相同的那一版不记进清单」；接线判据 `syncPanelMesh.wiring.test.ts`
  ⑦⑧（人话来自 Rust、面板不许自己 `rep.peers` 再数一遍；两个刷新必须在网格**之后**）。
  **变异实测四条**：把 `superseded` 报成 0 ⇒ 第一条当场红；把 `round_note` 里那句
  `if superseded > 0` 关掉 ⇒ 第二条当场红；把两处"逐字相同就不记"的守卫关掉 ⇒ 假账那两条
  （Rust ＋ TS 各一条）当场红。
  ⚠️ **边界（如实写）**：后台的自动同步（`App.tsx`）**不弹**这句话 —— 那条路是静默设计，每轮都弹
  就成了噪声；但两份清单在**打开同步面板时**会重读，所以那两页找得到（待取回的在面板里、
  让给远端的在该页「版本历史」里）。⚠️ 另有一处**已知粗糙**（真机收尾那一轮读出来的，**没改**）：
  两边内容**一模一样**时那句"你本机那一版让给了远端"也会说 —— 它**不算说谎**
  （"已存进版本历史"为真，只是 `snapshot_before_save` 去重了），但也没带来新信息；
  要收紧只需在记账前加一句"两边**不是同一份文档**才记"（`same_document` 已经在手边）。
  详见计划文档 §16.2 第 5 条。
  ★ **真机复验已在 2026-09-26 做完**（两台手机、新包、走界面点「同步」）：面板红框原文里
  确实出现了这句人话，且服务端那条**失败**时网格照跑 —— 详见计划文档 §16.3。

- **戳判「用远端」时本机未推送的那一版不再凭空消失 —— 覆盖前先落进**版本历史（丙-⑤ 第一片）。
  `doc_content::apply_remote_page` **刻意不快照**（它的头注就写着"不是保存：不快照"），那条设计成立的
  前提是老路径的「**本地脏 ⇒ 保留本地**」——本机那一版**永远不会输**，所以不需要快照。**戳改掉了这条
  保证**：对端那枚戳更晚时，未推送的本机改动被直接盖掉，而"待取回的远端版本"里存的是**远端**那一版
  （只在保留本地时才存）⇒ 用户那一版**哪儿都没留**，裁决横幅上的「保留本地」于是成了**假选项**。
  修法是收侧在 `apply_upsert` **之前**补一刀：`stamp_wins == Some(Remote)` **且** 本机脏时才
  `versions::snapshot_before_save` 存一份；存失败**只留痕、不让这一笔失败**（与"本页戳写不进去"
  同一条纪律）。**只在真要覆盖时做**，`None`（远端不带戳）那条路**逐字不变** —— 由一对正反判据钉住：
  `a_stamp_losing_local_edit_goes_into_history_before_the_remote_overwrites_it` 与
  `a_remote_without_a_stamp_leaves_no_history_snapshot_because_nothing_was_overwritten`
  （把守卫改成 `if false &&` 变异实测 ⇒ 前一条当场红、反面那条**保持绿**）。同步面板的冲突横幅也随之
  **分两类说**：有「待取回的远端版本」的照旧给两颗按钮（且**只对这一类**生效 —— 对另一类调裁决只会
  报错，那正是"按钮看着能点、其实什么都没发生"的老毛病）；戳已判给远端的那类**不摆按钮**，改说
  "你那一版已存进版本历史，编辑器工具栏点「版本历史」能找回"（判据
  `src/components/syncConflictSplit.wiring.test.ts` 4 条）。
  ⚠️ 顺带一条门禁教训：`check-doc-content-access` 数的是**文本**，我为解释"别手写 SQL 捞正文那两列"
  而在**注释里**写了列名 ⇒ 它把注释算成 `sync.rs（2 处）` 新增访问而判红。生产面里连注释都别写列名
  （测试尾部被该门禁排除，那里写没事）。

- **拖动页面树时不再重渲染整个侧栏**。跟着光标走的那个拖影原先写在 `PageTree` 内部，而它订阅的
  `x`/`y` 是**每帧都在变**的（`treeDrag.cursor()` 在 `mousemove` 里写）⇒ **拖一次树 = 整个侧栏
  （1180 行，含空间列表与整棵页面树的 JSX）以 60fps 重渲染**。现拆成独立组件
  `src/components/TreeDragGhost.tsx`，每帧重渲染的只剩这 20 行；`PageTree` 本身不再有任何
  `treeDrag` 订阅（剩下的都在 `TreeItem` 里，是按节点按需的）。判据
  `src/components/TreeDragGhost.test.tsx` 5 条（没在拖时不渲染 / 标题与 +12+8 偏移 / 光标移动
  真的跟着更新 / 结束后消失 / 三种 kind 图标互不相同）。⚠️ 这类问题
  **`check-store-subscriptions` 看不到**——那几个订阅都是字段级选择器，在门禁眼里是绿的
  （它管"有没有整店订阅"，不管"谁在订阅"）⇒ 边界写在该文件头部，靠评审守。

- **自动保存不再全量重拉页面列表**。`App.tsx` 的保存路径原本每次都 `loadPages()`：它为一次标题改动
  重查整张 page 表，并触发 `set(loading)` + `set(pages)` **两次全量广播** —— 而这条路每停 600ms
  打字就可能走一次，`pages` 的订阅者里还有「每个可见树节点一个」的 `TreeItem` 与 `DatabaseView` /
  `FileManagerView` 这种千行组件。现在改为 `patchPageMeta()` **就地更新**列表那一条（标题 /
  `updated_at`；**一个字段都没变时不写 state**，连 `pages` 引用都不换）。三种情况仍回退到
  `loadPages()`：后端没回页面、本地列表里没有这一条、列表上次加载失败——最后一种顺带重试并清掉那个
  `error` 角标（旧代码正是靠这个副作用清的，走近路时必须显式保留）。判据 `src/store/notes.test.ts`
  6 条（含"同值不换引用"这条性能承诺）。`updated_at` 之所以必须一起补：它被 `FileManagerView` 的
  "更新时间"列、`lib/pluginViews.ts` 的"N 天前"排序与 `lib/mention.ts` 的打分读着，只补标题会留陈旧值。

- **三条移动端门禁在 CI 上假红：runner 的浏览器是 en-US**。`src/i18n` 按 `navigator.language`
  选语言 ⇒ 活动栏标题渲染成 `Notes` / `Files` / `Board`……，而门禁里到处是**按中文 title 找按钮**
  （`title^="笔记（编辑器）"` / `"文件管理"`…）⇒ 每个视图都"打不开"，最后抛
  `No element found for selector: .activity-group .activity-btn[title^="文件管理"]`。开发机浏览器是
  zh-CN，所以**本地永远复现不出来**。现在三条门禁（9 处页面）在导航前用产品自己的
  `shuyonote:lang` 键把语言钉成 zh-CN（`scripts/lib/pin-locale.mjs`）——钉的是**测试环境**，
  不是改产品去迎合断言。验证：本机把 `navigator.language` 改成 en-US 复现出 CI 那串英文标题，
  钉回 zh-CN 后标题恢复中文（`Notes` → `笔记`、`Files` → `文件管理`）。

- **窄屏（缩小窗口）时内置图片预览的控制按钮重叠了**（社区帖转入
  [issue #12](https://gitcode.com/shuyo-cn/ShuyoNote/issues/12)，Windows 11 / 1.91.26）。根因是
  **形状**、不是数值：提示胶囊与「旋转 / 查看原图」按钮组各自 `position:absolute`、都钉在
  `top:14px`，左边那个还按 `left:50%` ＋ `translateX(-50%)` 居中 ⇒ 360px 视口下两者**必然相交**
  （实测重叠 111.5 × 27px）。现在两者是**同一条 flex 行**（`.fm-img-bar`）的两半：左边那半放不下
  就在自己的盒子里截断（`min-width:0` ＋ 省略号），右边那组 `flex:none`；bar 自己
  `pointer-events:none`（空白处的滚轮缩放 / 拖动平移照旧落在图片上），只有按钮组把 `auto` 收回来。
  触屏那一档（**窄或矮**，与 App.css 自己的断点同源）不再显示「滚轮缩放 · 拖动平移」—— 它是
  **桌面手势**的说明，触屏上没有滚轮，留着只会被截成半句。判据两层：几何在
  `scripts/verify-mobile-overlays.mjs` 的 (6c)（三个手机视口 ＋ 1280×800 桌面：两组同容器、
  两两不重叠、都在层内、`elementFromPoint` 真的点得到），形状回退在
  `src/components/filePreviewImageBar.wiring.test.ts` 5 条（文本级，跑在默认 `pnpm verify` 路径上，
  不依赖 Chromium）。**变异实测**：把两组改回两个绝对角标 ⇒ (6c) 当场红，报的正是那 111.5 × 27px。
  ⚠️ 图片预览今天**只接了 wheel**（触屏放不大）—— 那是另一件事（捏合缩放），CSS 里留了那句
  "真接上时改成只显示百分比"的删除条件，不把"窄屏藏了提示"说成"窄屏故意没有缩放"。

- **代码块高亮本来有两条并行的装配路径，删掉其中冗余的那一条**（清冗余文件时翻出来的）。
  `index.html` 里 10 行 `<script src="prism/prism-*.js">` ＋ `public/prism/` 下 10 份 vendored 组件
  （**77 KB**，而且是**阻塞式** script），与 `src/editor/prismSetup.ts`（`Editor.tsx` 启动时 import：
  prismjs 核心 ＋ 16 个组件 ＋ `window.Prism ??= Prism`，注释自己就写着 "independent of the index.html
  plain `<script>` loading"）**做的事完全重合**。判据不是读注释，是**真 Chromium 里量**：把前一条
  整条去掉、重新加载，`window.Prism` 照旧能 highlight `json` / `rust` / `sql` / `go` / `markdown`
  （token 都出来了）、页面零 JS 报错 ⇒ 那 10 个文件与 10 行 script 是纯冗余，已删，并由新门禁
  `check-prism-components` 钉住"别再长回来"。
  ⚠️ 记一笔我自己的弯路：这条链我先按"文件在、没人加载 ⇒ 是漏接线"判过一次（甚至把
  `prism-json.js` 补回了 index.html），是运行期探针把它否掉的 —— **同一个能力有两条路时，
  "某条路上少一环"未必是漏，往往是那条路本身就该消失**；第一版门禁还写成"vendored ⇒ 必须被加载"，
  等于逼着冗余那条路继续存在。
  ⚠️ 同批查出一个**静态对账**（门禁只报告不判红）：语言选择器列了 18 种语言，其中 `markdown` /
  `yaml` 在 `prismSetup.ts` 里没有显式 import（运行期 `markdown` 实测可用 —— 静态看不到它从哪来，
  所以不下结论，只摆出来）。

- **对端时钟快，不该压住本机后改的那一版**（清死代码那轮查出来的真缺口，本笔补上）。
  HLC 那条"因果一定在序里"（`stamp(收) > stamp(发)`）**只由 `observe` 提供**，而收侧
  （`sync.rs::apply_pulled_changes`）此前拿到远端戳之后**只做 `verdict`、没把本机时钟推过它** ——
  于是对端的表快一小时时，本机随后的一次编辑会拿到**小于**刚收到那枚戳的新戳，
  `verdict` 反而把"因果上更晚的改动"判给远端：**那一错就是丢更新**。
  现在收侧**先 `observe` 再判胜负**（`sync::observe_remote_stamp`，与 `local_stamp` 共用同一格 KV
  ⇒ 跨重启单调那条保证照旧；写不进去只影响后续判序，绝不让已经落库的这一笔失败）。
  承重判据 `sync::tests::absorbing_a_fast_peers_stamp_pushes_the_local_clock_past_it`：
  造一个"表快一小时的对端"收下它的戳，再让本机改一次，要求本机那一版**赢** ——
  **变异实测**：把那一次 `observe` 去掉 ⇒ 当场红（本机时钟停在 `0:0:A`，对端那枚是
  `4600000:0:FAST`）。同批把 `hlc.rs` 上那条"还没接线"的收据**兑现删掉**（它的删除条件正是
  "收侧接上 observe ＋ 有这条判据"）。

- **网格（设备之间直接同步）在真机上"拉得动、却一条也换不过去"** —— 两台手机复验抓到的
  **id 混用**：窗口开库那一句用的是**远端组织空间 id**（对暗号用的那个），而库文件名用的是
  **本地空间 id**（`spaces/<本地 id>.db`）。真机上两者**不同名**（本地 `default` / 远端 `8be69ab5…`）
  ⇒ 窗口对着一个**按远端 id 新建的空库**在服务：HTTP 照常 200、`records: []`、**一个错都不报**
  （真机读数：另一台点「立刻交换一轮」回 `fetched 0 / applied 0`，刚新建的那一页过不去）。
  修法是**让两个 id 各司其职**：`ensure_window(本地 id 开库, 远端 id 对暗号, 设备号)`，
  `mesh_scope` 一次带出两个 id，发现层循环同样喂对。
  ⚠️ **为什么之前的判据没抓到**：那条 ★★（两台客户端走真回环、互换一笔改动、投影逐字节相同）是
  直接把**已经打开的连接**交给窗口，协议 id 与库名在测试里**恰好是同一个字符串** ⇒ 两个命名空间
  重合。新判据故意**让它们不同名**（本地 `default` ＋ 远端 `space-x`）并在**真库文件**上跑；
  **变异实测**：把开库那一格换回远端 id ⇒ 当场红，报的正是真机那句症状。再加一条源码级判据钉
  **调用点**（那两个命令是 `#[tauri::command]`，造 `State<Db>` 现场会踩"单跑红、全量绿"那一族）。

- **同步面板里「网格」那一块在窄屏上被挤成一团**（owner 手机截图）。根因是**复用了错的基础类**：
  `.sync-att` 是"说明文字 ＋ 一个复选框"的**横排**（`display:flex`，注释里写着），而网格那一块是
  "读数 ＋ 两行『输入＋按钮』＋ 一行按钮"的**竖排** ⇒ 四个孩子在 318px 里并排。真机实测读数：
  **输入框只剩 50px**（屏幕上就是 `192.` 两个字）、**按钮 44~50px 宽 × 64~112px 高**
  （「保存地址」被折成"保/存/地/址"一列）。修法：给这一块单独的竖排规则（`.sync-att.sync-mesh{display:block}`），
  每一行改成"**输入框吃掉宽度（`flex:1 1 auto` ＋ `min-width:0`）＋ 按钮不缩、不断行
  （`flex:0 0 auto` ＋ `white-space:nowrap`）**"，读数里的长 URL 允许按任意位置折行。
  ⚠️ 为什么**不**在移动端门禁里量：网格那一块在 `isDesktopPlatform()`（＝有没有 Rust 内核）后面，
  而 `verify-mobile-overlays.mjs` 跑的是 **Web** 平台 ⇒ 那里根本渲染不出来（写断言就是死断言）。
  所以这一格的两头是：**真机 CDP 量几何**（改前/改后都有读数）＋ **文本级判据**
  （`syncPanelMesh.wiring.test.ts` ⑥ 钉住那五条 CSS 形状不许回退）。

- **同步口径收敛（第一片）：自动同步只剩一条路，网格并进「同步」**。owner 的观感是"自动同步那一堆
  设置看着乱、能清吗" —— 查下来真正的乱在**同一件事有两套口径**：
  ① `hooks/useAutoSync.ts` 自带一条**固定 5 分钟**、且走**老的全局配置**（`api.syncNow()`）的循环；
  ② `App.tsx` 里那条按**面板间隔**（`shuyonote:autoSync`）、按**每空间档案**跑的定时器。
  同一个用户两份间隔、两套语义、还会互相叠加（`syncGate.ts` 当初就写着"两条路各写一份判断也迟早会漂"）。
  现在：**删掉 ①**（"启动后 3 秒先跑一次"并进 ②），自动同步只有一条路，并且它**顺手也跑网格**；
  面板里那个单独的「立刻交换一轮」按钮**删掉** —— 交换并进「同步」（原来同一个意图两个动作，
  用户得记两个按钮）。⚠️ "没配网格 ⇒ 一个字节都不动"这条 gate 仍然**只在 Rust 侧**
  （`mesh_sync_now` 自己早退），前端**不重判一遍**（两处解释同一件事迟早漂）。
  判据：`useSyncStream.wiring.test.ts` ⑧ 改钉"轮询无条件挂在 App 上（间隔 ＋ 启动后一次），
  且那条独立的 5 分钟循环必须已删"；`syncPanelMesh.wiring.test.ts` ① 改钉"**`syncOne` 那段里**
  有 `meshSyncNow`"（不再只是"面板里出现过"）、①b 新钉"**自动同步那条路也跑网格**"。
  **变异实测**：把自动同步里那一步网格去掉 ⇒ ①b 当场红。

- **同步口径收敛（第二片）：「同步方式」一个下拉，地址只说一处**。接着上一片继续收：
  原来这块面板上有**六个**控件管同一件事（自动同步四档 ＋ 近实时开关 ＋ 只在 Wi-Fi 下）。
  现在：
  · **「同步方式」一档三选**（关闭 / 按间隔（每 30 秒）/ 近实时），映射与那句人话都在
    `src/lib/syncMode.ts`（**唯一一处**，面板不再各写一遍）；
    ⚠️ 「近实时」那一档**仍然保留轮询**（每 5 分钟兜底）—— 流通道"能连上才有"，断了要能自己找回来；
    本仓有一条判据专门钉"轮询必须**无条件**挂着"，所以这一档不是"关掉轮询"而是"把间隔拉长当兜底"
    （判据 `syncMode.test.ts` 里那条不变式；**变异实测**：把兜底间隔改成 0 ⇒ 两条用例当场红）；
  · **「只在 Wi-Fi 下」保留**（它是网络闸门，不是频率旋钮）⇒ 一共**两个**控件。
  · **地址只说一处**：网格的"窗口在哪、别人拉不拉得到"（`lanStatus.mesh.note`）并进上面那行
    「局域网直连」；网格那一块**只管设置与开关**。并把那一行的门槛放宽成
    `lanRowBound || mesh.enabled` —— 否则**只开网格、不绑服务端**的空间（丙 的目标配置）连读数都没有。
  · ★ 顺带修掉一个**控件不生效**的真问题：面板改档只写 localStorage，而 `App.tsx` 那条定时器是在
    **自己的渲染**里读它的 ⇒ 面板改档、App 不重渲染，**定时器不会重挂**（"我选了按间隔，可它没动"）。
    现在写档位走 `writeAutoSyncMs()`（顺带广播），App 订阅 `AUTO_SYNC_CHANGED_EVENT` 并放进 state。
  判据：新增 `src/lib/syncMode.test.ts`（9 条，含不变式与落盘广播）＋
  `src/components/syncControls.wiring.test.ts`（7 条：一个下拉、旧四档消失、近实时复选框消失、
  `mesh.note` 只出现一次、网格块不再说地址、门槛两者都认、改档要让 App 重挂）；
  同时按新形状更新了三条**旧形状**判据（`useSyncStream` ⑧、`syncPanelMesh` ②④）——判据守的事没变。

## [1.91.27] - 2026-10-04

> 真机验收一轮：网格与裁决收口 ＋ 四道新门禁（订阅粒度／hooks 顺序／死代码回执／高亮单路径）

### 新增

### 变更


## [1.91.26] - 2026-09-23

> 修「社区文章存进笔记后，属性区不能及时看到，需重新打开才有」

### 修复

- **社区帖存成笔记后属性区不及时刷新**（用户实测）：属性区是**自己拉** `api.getPageProps` 存进
  本地 state 的（`useEffect(load, [pageId, tick])`），而这条路是**先建页、后写属性** —— 建完页才用
  `set_page_prop` 这类**命令**写 来源/作者/发布于/存于，不经过属性区那条写路径 ⇒ 面板挂载时拉到的
  是"还没属性"的那一份，之后再没人通知它重拉。现在写属性的一侧会 `bumpProps()`，属性区把它放进
  加载依赖里重拉（标签那边本来就有同款信号，属性这边一直缺）。**任何绕过属性区写属性的地方**
  都该照这个约定 bump，注释里写清了。

### 其它

- 本版还带上 `dev` 上并行推进的 **AI 覆盖 / 正文抽取**那一批（数据库块与绘图块的结构文本、
  覆盖度落库并读到读侧、`partial`（搜得到但没抽全）这一类报告项等）—— 各自的判据随提交在仓里。

## [1.91.25] - 2026-09-23

> 修 1.91.24 里「社区链接存笔记」与「Markdown 导入为页面」在**打包后**崩掉（Lexical #365）

### 修复

- **「从社区链接存一篇笔记」存不进去**（用户实测：`存进笔记失败：Minified Lexical error #365`）：
  `lib/mdPreview.ts` 的 Lexical 节点表写在**模块顶层**，而它处在一个循环 import 里
  （`mdPreview → editor/nodes/ColumnsBlockNode → store/notes → store/filePreview → mdPreview`）。
  dev / vitest（原生 ESM）里 import 求值顺序**必然**先把那个类初始化好，所以单测与 CI 全绿；
  而**打包产物**把模块拼平后数组字面量先跑 ⇒ `nodes[9]`（`ColumnsBlockNode`）是 `undefined`
  ⇒ `createEditor` 当场抛错。改成函数**惰性取值**后与求值顺序无关。同一个函数还有第二个调用方
  **「Markdown 导入为页面」**，那一处也一并好了。

- **文件管理器的默认封面 404**：`row.cover` 存的是 **CSS 值**（`url("covers/…")`），而网格缩略图
  把它直接塞进了 `<img src>` ⇒ 浏览器去取 `/url(%22covers/default-cover.jpg%22)` ⇒ 404
  （默认封面那张必现；桌面版同样中招）。现在先剥掉 `url(...)` 外壳再当 URL 用。

### 变更

- **web 产物验收多一条判据**（`scripts/check-web-build.mjs`）：产物里
  `createEditor({ nodes: … })` 的实参必须是**调用/内联**，不能是"模块顶层那个数组标识符" ——
  正是上面那个 bug 的形状（单测抓不到它：ESM 下永远绿，所以判据只能钉在产物上）。
  顺手把这条流水线的语言钉成 zh-CN（CI 的 runner 是 en-US，按中文找入口会假红）。

## [1.91.24] - 2026-09-22

> 发布链修复（第三刀）：Windows 的**产物级断言**把正常的包判红了 —— 是断言自己挑错了那条 link-search

### 修复

- **三条移动端门禁在 CI 上假红：runner 的浏览器是 en-US**。`src/i18n` 按 `navigator.language`
  选语言 ⇒ 活动栏标题渲染成 `Notes` / `Files` / `Board`……，而门禁里到处是**按中文 title 找按钮**
  （`title^="笔记（编辑器）"` / `"文件管理"`…）⇒ 每个视图都"打不开"，最后抛
  `No element found for selector: .activity-group .activity-btn[title^="文件管理"]`。开发机浏览器是
  zh-CN，所以**本地永远复现不出来**。现在三条门禁（9 处页面）在导航前用产品自己的
  `shuyonote:lang` 键把语言钉成 zh-CN（`scripts/lib/pin-locale.mjs`）——钉的是**测试环境**，
  不是改产品去迎合断言。验证：本机把 `navigator.language` 改成 en-US 复现出 CI 那串英文标题，
  钉回 zh-CN 后标题恢复中文（`Notes` → `笔记`、`Files` → `文件管理`）。

- **`check-crypto-backend` 在 Windows 上假红**（1.91.23 的 Windows 档：Linux 已全绿、安装包也真的
  编出来了，却卡在这一格）：那条断言从 SQLCipher 的构建输出里取"最后一条外部 `rustc-link-search`
  目录"当作"实际链的 OpenSSL 目录"，而**真 CI 的产物里 OpenSSL 那条在前、MSVC 工具链自己的一串在后**
  （末尾是 `…\VC\Tools\MSVC\…\atlmfc\lib\x64`）⇒ 对着一个完全正常的包喊红。
  现在把**全部外部候选**一起核对：只要其中**有一个**与声明的前缀（`SHUYONOTE_EXPECT_OPENSSL_DIR`）
  对得上就算过；一个都对不上仍然是红（另加两条判据守住这点）。本机用
  `src-tauri/target/*/build/libsqlite3-sys-*/output` 的真实读数复现了这个形状。

- **1.91.21 / 1.91.22 / 1.91.23 都没有产出安装包**：前两版断在"冷 registry 上没有 SQLCipher
  源码"，1.91.23 补上了 `cargo fetch`（Linux 档已绿）但 Windows 又断在上述断言 ⇒ 对外的桌面安装包
  与更新通道仍停在 1.91.20。**1.91.24 预期是第一个全绿出包的版本**（Linux/Android 已在 1.91.23 验过）。

## [1.91.23] - 2026-09-22

> 发布链修复（第二刀）：`cargo fetch` 要放在**更早**的位置 —— Linux 那一格自己就会找 SQLCipher 源码

### 修复

- **`cargo fetch --locked` 的位置**（1.91.22 的 Linux 档仍然红在这一处）：上一版把它加在
  「★ 库级国密」之前，但 **Linux 的 `Linux system deps` 那一格自己就会调
  `sm-library-build --print-env`**（要拿 `OPENSSL_DIR=/usr` 的多架构目录翻译结果），而那一格更早
  ⇒ 打补丁那一步看到的仍是"registry 里没有源码"。现在它放在 `Setup pnpm` 之后、
  `Linux system deps` 之前，**一次覆盖 Linux 与 Windows 两条调用路径**，并在注释里写清这两个
  调用点（免得下次又被挪下去）。本机拿空 `CARGO_HOME` 实测过：跑完就有
  `registry/src/<registry>/libsqlite3-sys-0.38.2/sqlcipher`，正是那一格要找的目录。

- **1.91.21 与 1.91.22 都没有产出安装包**（Windows / Linux 的 Release 构建都断在这一步）
  ⇒ 对外的桌面安装包与更新通道仍停在 1.91.20；**1.91.23 是第一个能出包的版本**。
  Web 版不受影响（已随 1.91.22 上线，两个入口都是 1.91.22）。

## [1.91.22] - 2026-09-22

> 发布链修复：1.91.21 的桌面安装包没能产出（冷 registry 上打不了国密补丁）

### 修复

- **桌面安装包在冷 registry 上打不了国密补丁**（1.91.21 的 Windows / Linux 两档都红在这一步）：
  那一步要去 `$CARGO_HOME/registry/src` 里那份 SQLCipher 源码上打补丁，而 CI runner 在此之前
  从没跑过 `cargo fetch` ⇒ 那个目录是空的（本机拿一个空 `CARGO_HOME` 跑同一条命令，一秒复现
  同一句报错）。现在打补丁之前先 `cargo fetch --locked`。**用户可见后果**：缺了这一步就没有
  可用的安装包 —— 1.91.21 因此没能发布（对外的 Web 版与 tag 都在，安装包为空）。

- **两条移动端门禁在 CI（Linux）上假红**：`mobile-views` 原来用固定 `sleep` 等应用外壳就绪，
  CI 冷启动慢 ⇒ 整轮"打不开任何视图"（本机 6 秒内起得来，所以本地永远看不到）；`mobile-layout`
  那条"六个页签必须溢出才算能横滑"在 Linux 更窄的字体下恰好放得下（362 = 362）⇒ 恒红。
  前者改成轮询等就绪，后者改成"放得下就直接显示 / 放不下就必须能横滑"，
  "滑到底后最后一个页签可点"那条判据保留（那才是真正的可切换性）。

## [1.91.21] - 2026-09-22

> 移动端适配落地 + PDF 阅读器这一轮打磨 + 一键发布到社区

### 新增

- **一键发布到社区**：桌面端编辑器工具条「⋯」里多一枚「发布到社区」，把当前笔记（整篇正文 ＋ 标签）发到
  `community.shuyo.cn`，作者区显示「来自 ShuyoNote」。**不收用户密码**（设备码授权：用户在自己浏览器里
  确认一次，客户端只拿一把 180 天、可撤销、只能发帖的令牌）；**发布前给你看清单、点了才发**（没有定时、
  没有自动同步）；本地图片先传社区再替换引用；**同一份内容重发不会多发一篇**（幂等键是内容指纹）。

- ⚠️ **真机未验**：带令牌的那条链路只有**真环回 HTTP 的假社区**判据。发版前人工走三条：连接 →
  发一篇带图笔记 → 同一篇再发一次（应说"这一份内容已经发过"，且社区没有第二篇）。

- 判据 `community_publish::` 15 条 / 对话框 33 条；设计与取舍、已知边界（含"幂等窗口只有 24 小时"）
  见 [方案文档](docs/plans/2026-09-20-shuyonote-publish-to-community-plan.md)。Web 版不支持（命令层如实报错）。


- **主视图移动端验收脚本**（`scripts/verify-mobile-views.mjs`，`pnpm test:mobile-views`）。
  此前移动端只有两块门禁，中间**缺了一整类**：`verify-mobile-layout.mjs` 管**布局外壳**
  （竖条 / 侧栏抽屉 / 遮罩 / 模板中心入口），`verify-mobile-overlays.mjs` 管**浮层**
  （设置 / 存储 / 命令面板那 19 层），而"**`.main` 里的整视图**"（笔记 / 看板 / 关系图 /
  文件 / 数据库）谁都没量过——它们是 `.main` 的直接子元素，不是浮层也不是外壳。
  2026-09-22 冲刺里量到的 6 个问题**全部**落在这条缝里（见下面「修复」）。
  判据三层，都是量出来的、且都对应一条产品口径：
  A. **越界**——可见控件的 `left/right` 必须在视口内；在可横滑祖先里的不算（"滚得到"），
  整块停在屏外的收起态抽屉只记 note；SVG 画布内容不算（关系图是块可拖动/缩放的画布，
  但它的**控件**是 HTML，照旧在范围内）；
  B. **命中区**——高度一律 ≥44，宽度只对"没有文字"的图标控件要求 ≥44（文字 chip 38 宽正常），
  `pointer-events:none` 的纯指示器不算；
  C. **控制带高度**——常驻控制条各有预算（`CHROME_BUDGET`），对应"**不要让控制按钮过多占用
  有限空间**"这条口径：把"占版面"变成可回退的数字，超了就红。
  另外每个窄屏视图都断言**桌面形态没被改掉**（竖条仍 40×40、工具栏仍 28×28、文件操作行仍带
  文字、右侧悬浮条仍是 41px 窄条）——断点类改动最容易的翻车方式就是把桌面一起改了。
  数据库视图**8 个模式逐个量**（画廊/看板/列表/日历/时间轴/目录/甘特图都要"切得过去"：
  点页签后 `.db-view-active` 必须落在它身上，再量越界与命中区）。
  实测 **116/116 通过**（390×844 / 320×568 / 1280×800）。

### 变更

- **「时间」属性（`attr_type = datetime`）的控件换成与「日期」同风格的原生控件，不再加多余按钮**
  （2026-09-22，owner："页面时间属性的控件采用和日期一样风格的控件，不要再额外加按钮"）。
  改前这一格是**手输框（显示 `2026年9月20日 11:29:02`）＋ 一枚日历图标按钮**，按钮再去开一个被藏成
  1px 的原生选择器——同屏的「日期」属性却是一个干净的原生控件，两者并排看着就是两套东西。
  现在它就是 `<input type="datetime-local" step="1">`（一个控件、零个额外按钮），与「日期」属性
  （`<input type="date">`）同一个风格；**数据库视图那一列本来就是这么渲染的**，两处终于一致。
  清除语义与数据库视图对齐：框被清空 ⇒ 写空串（有意删除该值），不是"非法输入"。
  ⚠️ 代价说清楚：原生控件**不接受手输中文格式**（「2008年5月9日 15:30:00」）——那条路是
  2026-09-21 那一轮加的、这次按要求去掉。值层没跟着删：`lib/dateTimeValue` 的容错解析
  （`parseDateTimeInput`）与显示格式化（`formatDateTimeDisplay`）连同单测都还在，
  哪天要恢复"手输框 ＋ 点一下开选择器"的折中，解析不用重写。
  顺带清掉随之失效的东西：`.prop-datetime` / `.prop-datetime-pick` / `.prop-datetime-picker`
  三条 CSS 规则（那层 wrapper 当年还带着旧行布局的 `max-width: 75%`，是"值列留 25% 死空白"
  那条旧 bug 的现场），以及"日历按钮方框要与行尾三按钮逐项相同"那条 CSS 级断言
  ——它钉的东西已经不存在了。`DatetimeValueEditor.test.tsx` 整个重写成新控件的判据
  （10 条 → 10 条：**只有一个控件 / 没有任何按钮 / 没有 text 输框** / CSS 里不许再留
  `.prop-datetime*` 规则 / 值互转 / 清空 / 坏值显示成空 / 外部值更新 / 标题，
  所以 vitest 总数不变），`verify-mobile-views.mjs` 的「时间」行判据改成钉
  **`type=datetime-local` ＋ 这一行除行尾三按钮外没有别的按钮** ⇒ views **307/0**
  （baseline 305 → 307）。

- **两侧的"拖拽竖线"统一成同一条**（2026-09-22，owner："pdf阅读器左右侧边栏的拖拽竖线粗细要一样"）。
  一共四处：左/右侧栏 × 展开/收起。现在规格只有一个：**3px × 44px、垂直居中、`--border` 色、
  hover 变强调色**，而且两侧的抓取条都**完全落在各自面板内**。
  根因：右侧那条 resizer 写的是 `left: -3px`（跨在边界上），而 `.pdf-sidebar-col` 是
  `overflow: hidden` ⇒ 露在面板外的那 3px 被裁掉，抓取条只剩 3px（左侧是 6px）⇒ 展开态 hover 的
  高亮一边 6px、一边 3px，这就是"粗细不一样"；收起来时那两条 `::after` 虽然都是 3px，但一条贴
  `left: 2px`、一条贴 `right: 2px`，位置也不镜像。现在四处共用同一组规则
  （实测：四条抓取条的**可见宽**都是 6px，四条竖线都是 3×44 同色）。
  顺带：展开态那两条 resizer 现在**也画出那条 3px 竖线**（原来只有 hover 才有底色、平时完全看不见）
  ⇒ "这里能拖"在开/合两种状态下长得一样。

- **状态组「无文本层 / 朗读 / OCR / AI」四个字面对齐（补：盒子也做成一样高）**（2026-09-22，owner：
  "朗读、OCR、AI三个按钮要跟前面的「无文本层」水平对齐"）。上一轮已经把它们写死成
  `font-size: 12px; line-height: 18px`（实测四个文字矩形中线散布 0px、文字高都是 15px）；
  这一轮再把「无文本层」那一格的上下内边距也做成与右边按钮一致的 `4px 0` ⇒ 桌面档四块盒子都是
  **26px** 高，结构一致而不只是文字中线相同（它没有底色，看不出这 8px）。
  ⚠️ 窄屏不追求盒子等高：那三个按钮是 44px 命中区，而「无文本层」是状态标签、不接点击
  ——"命中区与视觉尺寸分开"是本仓既有纪律，不为数字整齐把标签也撑到 44。
  `verify-mobile-views.mjs` 补 2 条判据（四处竖线规格 + 颜色完全一致；四条抓取条可见宽都是 6px），
  并把"字面同线"那条扩到桌面同时钉盒子等高 ⇒ views **305/0**（baseline 303 → 305）。

- **批注状态组「无文本层 / 朗读 / OCR / AI」四个字面对齐**（2026-09-22，owner 截图："这几个按钮似乎
  不在一个水平线上？"）。量出来的原因是 `line-height: normal`：行盒高度**按脚本取字体度量**，
  同一个 flex 行里三者居然各不相同 —— 实测「无文本层」17px、「朗读」（汉字）25px、「OCR」「AI」
  （拉丁）23px。盒子中心虽然都对齐在 75.5，但「朗读」的字面比旁边低 **1px**，三块 hover / active
  底色也大小不一，看上去就是"没排齐"。
  改法：状态组两边都写死 `font-size: 12px; line-height: 18px`（原来那 11.5px 一起去掉）——
  行盒恒为 18、盒子中心 = 文字中心 ⇒ 四个字面同线、四块底色同高。实测文字矩形**中线散布 0px**、
  四个文字高都是 15px。
  `verify-mobile-views.mjs` 补 1 条判据（用 `Range` 量文字自己的矩形：中线散布 ≤ 0.5px 且四个文字高
  完全一致；桌面量行内那一份，窄屏量「⋯」菜单里那一份）⇒ views **303/0**
  （baseline 同步 300 → 303）。

- **PDF 阅读器顶部系统工具栏：不得换行、放不下收进「⋯」，关闭按钮除外；高度写死**（2026-09-22，
  owner："pdf 阅读器顶部系统工具栏任何时候不换行，空间狭小时收起来，除了最右端的关闭按钮" /
  "pdf 阅读器的系统工具栏高度也要固定，不能被撑得更大"）。
  · 头部原来是 `flex-wrap: wrap`（上一轮的改法："不裁 = 每个按钮都真的能按到"），代价是窄屏
    2~3 行：390 实测 **115px**、320 实测 **165px**；现在**任何时候都是 `nowrap`**，
    放不下的项按 `tail（最大化/批注栏/提问/护眼）→ 导出 → 缩放 → 翻页 → 目录` 收进头部自己的「⋯」，
    **关闭按钮永不收**并 `margin-left:auto` 顶在最右端；
  · **高度写死**（`height` 而不是 `min-height`）：桌面 50px、窄屏 66px。这一条是"正文空间每一屏都要用"
    的直接兑现 —— 它一变高，正文就少一截，而且往往是在"点了某个按钮 / 某条命令在跑"的时候变。
    页内工具条同理：桌面 50px、窄屏 65px；
  · ⚠️ 顺带修掉一个**真隐患**：`.pdf-annot-ocr` 的忙碌文案「识别中 3/12」**里面有空格**，
    窄一点就会折成两行 ⇒ 按钮长高 ⇒ 把工具条撑破（而且是"量宽 → 收起"的输入之一，
    会自己把自己锁在折行态）。现在 `.pdf-annot-ocr` / `.pdf-annot-layer` / `.pdf-reader-page` /
    `.pdf-reader-pct` 全部 `white-space: nowrap`，文件名继续走省略号；
  · 结构上把 `.pdf-reader-controls` 那一层**拆掉**：它是"翻页 + 缩放 + 四个视图开关"的包裹层，
    留着就没法只收缩放、留翻页。现在每一项都是头部的直接子元素（量宽公式也因此很短）。
  实测：1280（列宽 992）⇒ 一件都不收、高 50px；1280（两侧面板都开）⇒ 同样一件都不收（文件名吃掉富余）；
  390 ⇒ 头部一行 66px、收 `tail export zoom nav`，[目录][文件名][⋯][×]；320 相同；
  792×360（横屏）⇒ 收 `tail export zoom`；「⋯」菜单在 390/320 也不再从左边跑出屏幕
  （包含块从「⋯」那一格改成头部本身）。
  `verify-mobile-views.mjs` 补 27 条判据（头部：`nowrap` / 一行 / 无溢出 / 没有按钮被挤出 /
  **高度=声明值且换一态不变** / 关闭可见且在最右端 / 菜单里的项可达 / 菜单不出视口；
  页内工具条：高度=声明值 / 没裁到内容 / 换一态高度不变）⇒ views **300/0**；
  `verify-mobile-overlays.mjs` 把"窄屏允许换行 + `.tools-open` 收起"那几条 CSS 级断言换成新机制
  （头部基础规则 `nowrap` + 没有规则改回换行 + 五个 `data-collapse` 规则 + **关闭不在其中** +
  `has-more` 才放出「⋯」+ 矮视口不许给头部开横向滚动），并把合成 DOM 探针改成量新结构 ⇒ overlays
  **1010/0**（baseline 273 → 300、979 → 1010）。

- **PDF 批注工具条：那十几枚图标换成同一套**（2026-09-22，owner 截图："这几个按钮都使用统一风格的
  svg 图标"）。原来它们是**各写各的**：同一个 `viewBox="0 0 24 24"` 却混了两套 `strokeWidth`（1.8 / 2）、
  三种渲染尺寸（16 / 15 / 13），而且「高亮」与「画笔」是两支几乎一样的斜笔（并排看几乎分不出）。
  现在全部走 `src/components/icons.tsx` 那一套 `Icon` 包装（24×24 / `strokeWidth` 1.7 /
  `stroke="currentColor"` / round 线帽与线接 / 一律 16×16），形状也换成一眼分得开的一组：
  选择 = 鼠标指针、高亮 = 荧光笔（平笔尖 ＋ 基线）、画笔 = 画刷（笔杆 ＋ 刷毛）、便签 = 折角便签纸、
  撤销 = 回转箭头、导出 = 下载箭头、「⋯」= 三点；选中之后的 摘录成块 / AI 帮读 / 编辑 / 复制引用 /
  删除，以及文本层那枚勾 / 警告三角，也一并归到同一套。
  `PdfSidebar` 里每条批注的「删除」原来是**同一枚图标另写了一遍**（斜体粗描边），现在共用 `TrashIcon`
  —— 同一个动作在同一屏上不该有两种画法。
  `verify-mobile-views.mjs` 补 1 条判据（工具条里每一枚 `<svg>` 的 viewBox / stroke / 线帽 / 线接 /
  **线宽** / **尺寸**必须完全一致，实测 7 枚：`0 0 24 24`、`currentColor`、1.7、16×16、round）
  ⇒ views **273/0**（脚本当前总数以门禁基线为准，baseline 同步 270 → 273）。

- **PDF 页内批注工具条：任何时候都不换行，放不下就收进「⋯」**（2026-09-22，owner："pdf 页内工具栏
  任何时候不换行，空间狭小时，可以收起来，不截断"）。改前这一行是 `flex-wrap: wrap`：正文列一窄
  （1280 把目录 + 批注栏都开着时列宽只剩 ~492px）就**折成两行**，选中一条批注再多出操作组、折得更狠；
  窄屏则靠 `.pdf-annot-tools { overflow-x: auto }` 把按钮推出屏外 —— 折行白吃正文高度、推出去等于看不见，
  两种都不是"收起来"。现在：
  · 行本身 `flex-wrap: nowrap`（新的 `.pdf-annot-toolbar-row`）⇒ **只可能是一行**；
  · 放不下时**量宽**后按优先级收进「⋯」菜单：`状态组（文本层 + 朗读/OCR/AI）` → `撤销 / 导出批注`
    → `工具文字标签（退成图标态）` → `选中后的操作组`；收起来的项**在菜单里照样点得到**
    ⇒ "收起来"不等于丢功能；
  · 收不收是**量出来的宽度**说了算，不是按视口猜断点：每个候选先临时显示、读 rect、再恢复
    （都在同一个 `useLayoutEffect` 里同步走完，浏览器不会在这中间画一帧），而且每次都从"全展开"
    重新推导 ⇒ "要不要收"是纯函数，不会"收了又放、放了又收"（第一版写成条件渲染 ⇒ 收起来之后
    量到 0 宽、两边互相触发，React 直接 `Maximum update depth exceeded`）；
  · 行内另留 `overflow-x: auto` 作兜底：真到极限（≈230px 以下）还能滑 —— **绝不裁切**；
  · 顺带：`.pdf-annot-status` 不再是"独占一行 / 吸顶"的状态条（`width:100%` + `position:sticky` 那套
    是双行时代的产物），它现在是行内普通一格；头部那枚「⋯」也不再兼管它，开合交给工具条自己的「⋯」。
  实测：1280（两侧面板都开、列宽 492）⇒ 一行、收 `status undoExport`；关掉面板（列宽 992）⇒
  一件都不收、状态组**自己回到行内**；390 ⇒ 一行 316px；320 ⇒ 再退成图标态、一行 246px；
  1280 选中一条批注 ⇒ 仍一行、操作组进「⋯」。
  `verify-mobile-views.mjs` 补 15 条判据（三档视口各钉"行内 1 行 / 没有按钮被推出 / 「⋯」菜单不出视口"，
  另钉"窄屏收起来的朗读/OCR/AI 在菜单里可达"、"头部「⋯」不再动状态组"、"列宽够时自动回来"）
  ⇒ views **270/0**（脚本当前总数以门禁基线为准，baseline 同步 255 → 270）。

- **PDF 状态组「朗读 / OCR / AI」＋ 右侧栏漏斗／筛选胶囊一起扁平化**（2026-09-22，owner 第二张截图：
  "这几个按钮也进行扁平化处理"）。上一轮把阅读器控制按钮改成了扁平（无边框 + 无底色），但同一屏里
  还剩两类"描边 + 浅底"的胶囊，并排时是两种语言：
  · `.pdf-annot-ocr`（朗读 / OCR / AI）原来是 `border: 1px solid var(--border)` ＋ `background: var(--surface)`；
  · `.pdf-sidebar-filter-toggle`（漏斗）与它展开后的四枚 `.pdf-sidebar-filter-btn` 同样是 1px 描边。
  现在统一成与 `.pdf-reader-btn` 同一套：**无边框、透明底**，hover 给 `--hover`、按下给 `--hover-strong`，
  选中/激活给 `--accent-soft` 底 ＋ 强调色文字（原来"选中"是靠边框变强调色，扁平之后必须换成底色）。
  ⚠️ **AI 视觉识别按钮的区分从"强调色描边"换成"强调色文字"**：它原来是靠 `border-color` 变蓝来区分
  普通 OCR 与 AI 视觉的，扁平之后没有边框可用 —— 这条区别必须换一种表达，不能顺手丢掉。
  尺寸、命中区、布局都没动：窄屏那两条对 `.pdf-annot-toolbar button` / `.pdf-sidebar button` 的
  `min-width/min-height: 44px` 照旧命中这几个按钮；状态组宽度 221 → 215px（三个按钮各少两圈 1px 描边）。
  `verify-mobile-views.mjs` 补 2 条判据（朗读/OCR/AI：`border=0px none` ＋ 透明底，且 AI 的文字色与
  朗读不同；漏斗与非选中胶囊：`border=0px none` ＋ 透明底，选中胶囊只靠底色）⇒ views **255/0**
  （脚本当前总数以门禁基线为准，baseline 同步 251 → 255）。

- **PDF 阅读器控制按钮全部扁平化 + 去掉批注工具栏的外框勾线**（2026-09-22，owner：
  "控制按钮全部改成扁平类型按钮，进一步压缩占宽" / "去掉批注工具栏的外框勾线"）。
  · 阅读器按钮原来是"**描边 + 浅底**"的小方块（`border: 1px solid var(--border)` ＋
    `background: var(--block-hover)`）：一长排方块自带拥挤感，间距也不敢压。现在 **无边框、无底色、
    只有图标**（`--text-dim` 一档），hover / 选中才给底色（新增 `.active` 与 `:active` 两态 ——
    原来"选中"是靠边框变强调色表达的，扁平之后必须换成底色）；
  · 尺寸仍是 28×28（`border-box` 下去掉 1px 边框不改外边距盒 ⇒ 布局不跳），窄屏 44 命中区的规则照旧；
  · 边框没了 ⇒ 组间距一并压：head `10→8`、控制组 `14→8`、翻页/缩放组内 `6→2`，head 左右内边距 `14→12`；
  · 批注工具栏（`.pdf-annot-tools` / `.pdf-annot-actions`）**去掉那圈 1px 外框**，只留极浅底色做分组
    —— 分组交给 `.pdf-reader-sep` 那条分隔线。
  实测（1280）：桌面控制组 **441 → 393px（−48px）**，head 仍 49px / 1 行；390 上 head 仍 115px / 2 行、
  按钮 44×44 不变。`verify-mobile-views.mjs` 补三类判据（按钮 `border=0px none` + 透明底；
  工具条 `border=0px none` 且有底色；桌面控制组宽度 ≤ 420px）⇒ views **251/0**
  （脚本当前总数以门禁基线为准，baseline 同步 244 → 251）。

- **PDF 阅读器两侧侧栏：鼠标拖拽即可收起 / 展开**（2026-09-22，owner："要可以通过鼠标拖拽收起展开"）。
  原来只有两条路：head 上的开关（只能"点"）＋ 拖 resizer 调宽（**拖不没**，最小也留 160/220px）。
  现在把"拖拽"和"开合"合成同一个手势：
  · **拖到阈值以内 ⇒ 收起**（目录 <120px、批注栏 <160px）。判据用**未夹的原始宽度** —— 先夹到 min
    就永远小于不了阈值，收不起来（第一版就是这么写的）；
  · **收起后面板不在 DOM 里 ⇒ 没有可抓的 resizer**：在同一条边上留一条 6px 抓取条
    （`.pdf-edge-drag`，中间一小段 3px 竖条当"这里能拖"的提示），拖动即打开、宽度**跟手**（绝对位置
    而非增量，"拉出来"的手感）；拖不够（< 阈值）松手 ⇒ 不误开；**双击 ⇒ 默认宽度**打开；
  · 拖回去又不够宽 ⇒ 再次收起（手势两边对称）。
  ⚠️ 右侧手柄的位置是**量出来**的：`.right-rail`（桌面常驻悬浮条，`--z-bar: 30`）正好浮在阅读器右侧
  中段（实测 41×112），而阅读器浮层在 `--z-content: 1` 层 ⇒ 手柄放最右边会被它截走指针事件
  （`elementFromPoint` 在 y=425 返回 `div.right-rail`），只有上下一小段能拖。修法：给悬浮条宽度
  提了个变量 **`--rail-w: 41px`**，右侧手柄 `right: var(--rail-w)` 避开它 —— 不把阅读器抬到应用栏
  之上（那会夺掉"阅读时仍能用 AI / 聊天面板"这件事，而现有的 z 分层是刻意的）。
  **顺带发现一处既有问题（本次未改）**：批注侧栏打开时，它最右边 41px（正好落在悬浮条那条
  41×112 的带里）被悬浮条压着（实测 `probeRight4 = div.right-rail`、往里 60px 才是 `.pdf-sidebar`）
  ⇒ 那一段的列表内容/滚动条点不到。两条候选修法（① 阅读器右侧预留 `--rail-w`；② 阅读器打开时让
  悬浮条让位）都需要你拍板，我没动。
  `verify-mobile-views.mjs` 用**真实鼠标拖拽**补 5 条判据（两侧各：拖过头 ⇒ 收起 + 手柄出现；
  拖不够 ⇒ 不误开；拖够 ⇒ 面板回来且宽度 ≥ min），现为 **244/0**（baseline 同步 239 → 244）。

- **PDF 批注侧栏顶部的四枚筛选胶囊改成"平时收起"**（2026-09-22，owner："右边侧栏顶部的四个按钮
  平时收起来"）。`全部 / 高亮 / 便签 / 画笔` 四枚胶囊原来常驻，加起来 ≈236px —— 而侧栏本身才 ~260px，
  等于顶部一整条全被筛选占掉；而它们只在"标注多到要按类型筛"时才用得上。
  改法：常驻只剩 **一枚漏斗开关**（`.pdf-sidebar-filter-toggle`，带 `aria-expanded`），点开才展开四枚；
  展开状态记进 localStorage（点开过就一直开着，不用每次再点）。两个分支（**空列表 / 有批注**）
  共用同一份筛选条 —— 原来那段 JSX 是**抄了两遍**的，这次抽成一个 `filterBar`。
  ⚠️ 收起状态下有个必须处理的细节：筛选**不是"全部"**时，图标会高亮并把当前类型写在旁边
  （`高亮`），否则"列表怎么变短了"没有任何解释。
  `verify-mobile-views.mjs` 补 3 条判据（默认收起 = 1 开关 + 0 胶囊；点开 = 4 枚；选 `高亮` 再收起
  后仍能看到当前类型），现为 **239/0**（baseline 同步 236 → 239）。

- **顶部工具条（PDF 阅读器 head）整体收紧 + 「导出带批注副本」改图标**（2026-09-22，owner：
  "现在的太占地方" / "把顶部工具条整体优化一下"）。量到的两个问题：
  · **导出按钮是整条 head 里最占地方的一个**：`导出带批注副本` 是自适应宽的文字按钮，
    1280 下实测 **102×28**，而旁边那排图标都是 28×28；
  · **窄屏 head 是 4 行 215px**（占 844 高的 **25%**）：DOM 顺序是
    `[目录][文件名][控制组][导出][⋯][×]`，而控制组（362×94）在中间 ⇒ 它一换行，后面的
    `⋯`/`×` 被推到第四行 —— 而"更多/关闭"恰恰是最常用的两个入口。
  改法：
  ① **导出 → 图标按钮**（文档 + 向下箭头，与邻居同规格 28×28 / 窄屏 44×44）；
     完整说法进 `title` + `aria-label`，导出中才显示紧凑的 `3/12`（原来写"导出中 3/12"）。
  ② **窄屏用 `order` 重排视觉顺序**（只动顺序、不动 DOM，桌面不受影响）：
     第一行 = `[目录][文件名][导出][⋯][×]`，视图控制组（翻页/缩放/面板）排到后面；
     导出图标**从「⋯」里提出来常驻**（它是图标了，只占 44，藏起来不值当）。
  ③ **分组分隔线** `.pdf-reader-sep`：把"翻页/缩放"与"面板/视图"两族在视觉上分开（窄屏隐藏：
     那里按钮已是 44 宽，再加分隔只会挤掉正文宽度）；head 间距 12 → 10。
  ④ 窄屏把控制组内部间距收紧（14/6 → 6/4）+ 页码指示器 `min-width` 72 → 64：
     翻页组+缩放组原来差十几像素就能并成一行，收紧后 390 上由 2 行变 1 行。
  实测：**390 上 head 215 → 115px（4 行 → 2 行）**；320 上 215 → 165px；1280 上 head 仍 1 行 49px，
  而导出按钮 **102×28 → 28×28**（省下的 74px 给了文件名：334 → 390px）。
  `verify-mobile-views.mjs` 新增 head 预算（390 ≤130px / 320 ≤175px）、导出图标规格（≤32 / ≥44 命中区）
  与"图标必须带 title+aria-label"三条判据，并把 `⋯` 默认收起名单从 5 个改成 4 个；现为 **236/0**。

- **PDF 阅读器的三个页面级命令并入工具行，不再独占一行**（2026-09-22，owner 截图 + 拍板「1+2」）。
  `朗读本页 / OCR 识别本页 / AI 识别` 与文本层 chip 原来是一条 `width: 100%` 的"状态条" ⇒
  **任何列宽都必然独占一行**（1280 下实测两行：`tools@56` / `status@105`，状态组 472×27）。两步收拢：
  ① **短标签**：`朗读本页→朗读`、`OCR 识别本页→OCR`、`AI 识别→AI`，chip 的整句建议收成
     `无文本层 / 有文本层`；**完整说法一律进 `title`**（`OCR` 那个此前连 `title` 都没有，一并补上）。
     组宽 **472 → 221px**。
  ② **宽屏不再独占一行**：`@media (min-width: 769px)` 把那层 `width: 100%` 解开
     （`width: auto` + `position: static`），它就成了工具组的**同行兄弟**，并被 `space-between`
     推到工具行**右端**。列宽不足时仍按 flex 正常换行 —— 这是对的（把按钮藏进横滑比多一行更糟）。
  实测（1280）：目录+侧栏关掉（正文列 992）⇒ 工具条 **89 → 52px、两行 → 一行**，状态组右缘 1270
  （工具条 1280）；面板全开（列宽 492）⇒ 仍两行（`454+221>492`，预期）。窄屏不变：整行仍收在「⋯」。
  `verify-mobile-views.mjs` 补判据（含"**短标签必须带 title**"这条前提），并把阅读器那一节抽成
  `assertPdfReader()` 让**桌面档也真跑一遍**（此前那几条只在手机循环里、桌面走不到 ⇒ 死断言）；
  该门禁现为 **225/0**（脚本当前总数以门禁基线为准）。

- **删掉 PDF 批注工具条里那句说明**（2026-09-22，用户要求）：`先在页面选中一条标注，即可摘录、
  复制引用或删除`。它只在"当前页没选中标注"时显示，白占工具条一行；上一轮冲刺已经先把它在**窄屏**
  隐藏，这次**桌面也一并删掉** ⇒ `PdfAnnotTopToolbar` 的 JSX 分支改成 `null`，`.pdf-annot-tip`
  的两条 CSS（基础规则 + 窄屏隐藏规则）随之删除，门禁里那条"窄屏不再占一行"的 **CSS 级断言也一起删**
  （标记与规则都没了，没有对象可钉——**不是**把它改成永远通过，删掉时留了注释说明）。
  未选中标注时那一行现在什么都不显示；选中之后那一组动作按钮（摘录成块 / AI 帮读 / 复制引用 / 删除）
  照旧出现。实测：overlays **996/0**（比之前少一条＝删掉的那条）、views 186/0、layout 66/0、smoke 363/0、tsc ✓。

- **「允许跳转到外部项目网站」变成真正的总闸**：此前全应用 6 处会开外部网站，只有「关于」查过它
  （"总闸"实际只盖住 1/6，其余照样能把人送出去）。现在全部走**唯一出口** `src/lib/openExternal.ts`，
  关掉时**不再静默无反应**（说清是设置拦的、怎么开）；本地文件与离线功能不受影响。

- 判据：`links.test.ts` 7 条 ＋ `openExternal.wiring.test.ts` 4 条（扫生产源码钉"只许一个出口"、
  本地文件仍照旧开）；冒烟 ＋6 条。


- **「关于」里加「产品官网」、去掉「文档」**（2026-09-22）。外链的唯一来源是 `src/lib/links.ts`
  （刻意不散落硬编码），所以只改那一个数组：**产品官网** `https://shuyo.cn/`
  （README「在线试用」里那条自托管主站的域名）/ 项目主页 / 发布 / 问题 —— 仍是四条、仍不带
  `utm`/`ref`。
  **为什么去掉「文档」**：那一条指向仓库的 `tree/main/docs`，是**给贡献者看的源码目录树**
  （README 里的用法、发布流程都在里面），对"刚装上这是什么、能干什么"的普通用户没有用；
  仓库本身仍在下一个链接（项目主页）里，贡献者一步可达。
  连带更新（都在同一轮里查过、没有别的引用点）：`scripts/smoke-web.mjs` 的断言——
  原来"**每条**外链都在 `gitcode.com` 上"这条现在必须**排除官网那一条**，改成分开钉
  「官网是自家域名」「除官网外仍指向项目仓库」「`docs` 已移除」；
  `src/lib/guide.ts` 内置指南里那句"可访问项目主页 / 文档 / 发布 / 问题"；
  `docs/free-site-export-guide.md` 的链接清单（并写明改动的理由）。
  `verify-mobile-views.mjs` 另补 **3 条界面级**断言（打开「关于」量 `.about-links` 的实际文案：
  有「产品官网」、没有「文档」、仍是 4 条）——smoke 只钉**数据源**，界面渲染单独钉一遍，
  免得出现"数据改了、UI 没跟上"。
  实测：**smoke 353/0 · views 186/0 · layout 66/0 · overlays 997/0 · vitest 1045**。

### 修复

- **PDF 批注工具条上挂着一枚"空壳胶囊"**（2026-09-22，owner 截图圈出）。`.pdf-annot-actions` 这层容器
  自带 `background` / `border` / `border-radius: 9px` / `padding: 4px 6px`；上一轮把那句
  "先在页面选中一条标注…"的说明删掉之后，**容器还在、样式还在** ⇒ 没选中标注时它就渲染成
  一枚 **14×10 的小白胶囊**挂在工具条上（还白占 flex 一格）。
  修法：容器**只在有内容时渲染**（`{st.selected && (<div className="pdf-annot-actions">…)}`）。

  ★ 顺手把这条**钉进真 DOM 门禁**：此前阅读器只做得到 **CSS 级**断言（"要一份真 PDF 才渲染内部"
  是当时的结论）——这轮发现能**在浏览器里把夹具喂进去**：web 平台的 `dialog.open` 走隐藏
  `<input type=file>`，用 `waitForFileChooser` + `chooser.accept()` 即可。⚠️ 必须**先挂 chooser 再点**：
  那个 input 建完就点、随后被清理，`waitForSelector('input[type=file]')` 等不到（实测踩过）。
  于是 `verify-mobile-views.mjs` 新增一节"**PDF 阅读器（真 PDF）**"：上传 `scan.pdf`（无文本层）→
  从「⋯ → 阅读并标注」打开 → 量：**空壳容器 = 0**、`⋯` 收起/展开**真的生效**（默认 5 个低频控件
  全不可见、点开后全可见）、状态行窄屏默认收起而点开出现、批注工具行一行（54px）、无横向溢出。
  同时把这条门禁本身补进 `scripts/lib/gates.mjs` 的 **mobile 组**（它此前只挂在 `package.json`，
  `pnpm verify` 跑不到它）＋ `tests/baseline.json` 登记（`mobile-views: 210`）。
  实测：views **210/0**（原 190）· `test-report` 不变量 11/11 · tsc exit=0。

- **「时间」属性在值列里留一条死空白**（2026-09-22，owner 截图圈出）。`.prop-datetime` 这层 wrapper
  （手输框 ＋ 📅 按钮）带着旧**行布局**时代的 `max-width: 75%`，而值列早已改成网格的 `1fr` ——
  于是同一列里文本输入框顶到了行尾按钮，日期控件却短一截、后面空掉 25%（390px 上约 57px）。
  改法与旁边 `.prop-value` 那条同口径：值列宽度归网格管 ⇒ `.properties-body .prop-datetime { max-width: none }`。
  实测该行「值控件右边缘 → 行尾按钮」的空隙 **8px**（改前 ≈ 值列宽的 25%）。
  `verify-mobile-views.mjs` 同时补了判据：夹具多造一条**时间**类型属性（走界面把 `.prop-add-type`
  选成 `datetime`），并按**这一行自己**的空隙量 —— 别的行是裸 `input`、网格天然顶满，量不出这个 bug。
  现为 **190/0**；`check:panel-layout` 40/0、日期控件单测 10/10、tsc 0。

- **桌面端 AI 调用被权限系统整体拒掉**（缺陷 #9 根因，用户报「PDF 阅读器 AI 识别出错」）：
  `capabilities/default.json` 里只写了字符串 `"http:default"`，而该插件自带的 `default.toml` 写明
  *"does not allow explicitly any origins to be fetched"* ⇒ **作用域为空 = 一个源都不许发**（失败关闭）
  ⇒ 桌面端**所有**走 `coreFetch` 的跨域 AI 调用（视觉 / 对话 / 摘要 / 嵌入）一律被拒，Web 版不受影响。
  修法：给 `http:default` 显式作用域 `https://**` ＋ `http://**`（服务商是**用户自己填的**，固定白名单会作废这条承诺）；
  判据 `http_plugin_scope_allows_user_configured_endpoints`（运行时读文件，变异验证过）；⚠️ 边界：只证**配置形状**，真机待复验。

- **文件表"藏列"的范围收窄到手机档（≤480）**（2026-09-22）。移动端冲刺里我把「类型 / 日期」两列的
  隐藏挂在了 **768** 档上，于是连 `scripts/check-panel-layout.mjs` 在 **560px** 档保护的既有设计
  （"表格保住列宽、横向滚动只留在容器里"）一起盖掉了——那条门禁在 dev 上是红的：
  `✗ 「类型」列不竖排（0 行）`（元素被 `display:none`，行数当然是 0）。
  ⚠️ 根因是我推之前**漏跑** `pnpm check:panel-layout`：那次我只跑了移动端三件套 + smoke + tsc，
  它不在我惯用那一组里（同批扫过 12 个 check 才把它揪出来，其余 11 个绿）。
  现在：**手机（≤480）藏列，560 及以上保留列、由容器横滚**——用仓库已有的 CSS-only 额外档先例
  （720 档），不碰 JS 断点（`useMobile.ts` 仍是 768）。
  实测：`check:panel-layout` **40/0**（改前 39/1）· views 186/0 · layout 66/0 · overlays 996/0。

- **关系图不再"抖几秒"**：打开时布局是**首帧就稳定**的。原先的停止判据（`maxSpeed<0.03`）实测
  **永远达不到** ⇒ 每次都跑满 500 帧（60fps 下 8.3 秒，120Hz 屏 4.2 秒，墙钟还随刷新率变），
  而且它根本没在收敛 —— 每帧位移到 600 帧都降不到 1px，500 帧后只是"冻在抖动里"。
  现在给力加了**退火**与**单帧位移上限**、按"每帧位移 <0.2px"判稳：250 节点 108 帧收敛，
  同步预热约 96 ms（首帧之前跑完）。**拖拽也会唤醒邻居让位**（原先循环停手后拖一个节点，其余不动）。

- 判据：`src/lib/graphLayout.test.ts` 7 条（收敛帧数 ≤160 / 预热 ≤250ms / 同输入逐字节可复现 /
  单帧位移上限 / 兜底不超帧数 / **布局质量**：最小间距 >15px 且铺开 >55% 画布）。
  ⚠️ **后续更正（2026-09-23 第 49 轮）**：其中「预热 ≤250ms」这条**紧墙钟**在满负载全量跑里假红过 5 次
  （260/276/310/315/347ms；单独跑 30–34ms），已改为「**读数**（跑 3 次打印最快值）＋ **1500ms 数量级兜底**」，
  并做了变异实测（每帧塞 15ms ⇒ 红 1622ms）。原因与读数见 `docs/TESTING.md` 的「计时类判据」条。


- **聚合邮箱的「删除」会永久删信、绕过回收站**（2026-09-20 用户实测：用客户端删了 `zhaizy@qq.com`
  的上百封邮件，QQ 的「已删除」里却是空的 —— 那批信在 IMAP 层面已经**无法恢复**）。
  根因是 `delete_one` 的最后一条回退：MOVE 到回收站失败后，它打 `\Deleted` 再跑
  **`session.expunge()`** —— 那是**整箱 EXPUNGE**，清的是本文件夹里**所有**带 `\Deleted` 的信，
  而且**完全绕过回收站**。QQ 的回收站不叫 `Trash`/`Deleted Messages`，旧代码的候选名字一个都
  不中，所以"删除"在 QQ 上等于永久删。
  改法：**删信路径里不再有任何"就地永久删除"**：① 知道回收站且服务器支持 MOVE ⇒ `UID MOVE` 进去；
  ② 不支持 MOVE ⇒ **先 `UID COPY` 进回收站**（这一步才是"进回收站"的保证），再打 `\Deleted`，
  能 `UID EXPUNGE <uid>`（UIDPLUS，只清这一封）就顺手清掉原件，拿不到 UIDPLUS 就**留着**；
  ③ 连回收站都定位不到 ⇒ **拒绝删除并如实报错**（宁可"没删"，也不做收不回来的删除）。
  配套：列表里**不再列**带 `\Deleted` 的信（②这条路走过时原件还在服务器上，列表里再显示一次
  就像"没删掉"）。
  判据：`email::tests::delete_path_never_does_a_mailbox_wide_expunge`（**源码哨兵**：`delete_one`
  里一旦再出现 `.expunge()` 就红，且必须含 `uid_copy`）—— 这种"服务器配合着把信弄没"的行为本地
  mock 复现不了，只能钉住源码；`pick_trash` 那条 ④（名字全不中）的注释同步改成"拒绝删除"。
  **真账号探针已跑通**（`probe_batch_delete_round_trip_on_a_real_account`，`#[ignore]`，
  用 `zhaizy@qq.com` —— 就是丢信的那个邮箱）：`moved=Ok(1)`、`in_inbox=false`、
  `trash=Some("Deleted Messages")`、**`in_trash=true`**，即"删掉的那封**确实躺在回收站里**"。
  这次跑同时暴露了 QQ 的两个脾气，探针为此改过一轮（不再用 `UID SEARCH` / 整箱 `FETCH 1:*`）：
  · **QQ 的 SEARCH 索引看不见 APPEND 进去的信**（APPEND 回了 `[APPENDUID … 9769]`、
    `UID FETCH 9769` 立刻拿得到，而 `UID SEARCH SUBJECT "shuyo-probe-"` 过 60 秒仍是空）
    ⇒ 改走**序号尾段 FETCH**（`STATUS` 之后拉最后 20 封）按主题认领；
  · **QQ 广告 `MOVE` 与 `UIDPLUS`**（`CAPABILITY` 实测）⇒ 回收站那条路走的就是 `UID MOVE`，
    COPY + `UID EXPUNGE` 也都在支持范围内。
  另外探针现在会先清掉**以前跑挂留下的探针信**（尾段 FETCH + 主题前缀，不靠 SEARCH），
  这次一口气清掉了 9 封遗留。


- **PDF「AI 识别」的浮层写着「OCR 识别结果」，正文还在讲语言包**（2026-09-20 用户截图：
  「ai 识别的弹窗标题和文案不合适吧？」）。`pdf-ocr-popover` 是「OCR 识别本页」（本机 Tesseract）
  与「AI 识别」（视觉大模型）**共用**的浮层，而标题与文案硬编码成 OCR 那一套 ⇒ 点 AI 也写
  「OCR 识别结果」；识别中的正文讲的是"模型随包分发／语言包按需下载"（**打包方式**的内部权衡，
  而且 AI 那条路根本没有语言包）；**AI 失败时更要命**：复用了 OCR 那段话，直接让人去下 30 MB
  语言包，把人带沟里。顶部按钮同理 —— `ocrBusy` 一为真，「OCR 识别本页」就无条件变成「识别中…」，
  点 AI 时是 OCR 那个按钮在替它表态。
  改法：文案抽成纯函数 `src/lib/pdfOcrCopy.ts`（`ocrPopoverTitle` / `ocrPopoverCopy` /
  `ocrBusyButtonLabel`），由「这次是谁跑的」（`OcrMode`，同时进 `PdfPageState`）决定说哪一套；
  正文只放"此刻该知道的"，**排查线索降级成更淡的第二行**（`.pdf-ocr-tip-hint`）。
  判据 `src/lib/pdfOcrCopy.test.ts` **13 条**：AI 那条路的标题与全部状态文案不许出现 OCR／语言包／
  Tesseract；AI 失败必须指向「支持图像的模型」；OCR 失败必须给出"首次联网下语言包（约 30 MB）"这一步
  并与"识别阶段失败"分开说；正文不许出现内部术语（随包分发／按需下载／`VITE_`）。另加 4 条**接线判据**
  （读组件源码）钉住标题确实走 `ocrPopoverTitle(ocrMode, …)`、且旧句子不许回来。
  变异验证（两条都实测红）：忽略 mode ⇒「AI 那条路的标题不许出现 OCR」红；组件退回硬编码 ⇒ 接线判据红。

- **AI 助手页眉的齿轮（设置）按钮偏心了**（2026-09-20 用户截图：「设置按钮偏心了」）。
  根因是**类名撞车**：按钮写的是 `ai-header-btn ai-settings`，而设置**弹窗容器**也叫 `.ai-settings`
  （下面那条 `width: min(840px,…); aspect-ratio; border; border-radius; background` 的规则）。
  两者同名，弹窗那条后写、权重又一样 ⇒ 把按钮自己的 `display: grid; place-items: center`
  与 `.ai-header-btn` 的 `border: none` **一起顶掉**：按钮变成 `display:flex; flex-direction:column`，
  图标被丢到左上角（24px 按钮里偏上 3px；窄屏 `min-height:44px` 时偏上 13px），
  还白拿了一圈描边、白底与一个圆形轮廓（`--radius-lg` 在 24px 盒子上被夹成 12px ＝ 正圆）——
  用户截图里那个"偏心"的圆就是这么来的。
  修法：按钮类名改成 `.ai-settings-btn`（弹窗容器保留 `.ai-settings`，两边不再同名），
  组件与样式两处都写了注释说明**不许改回去**。
  判据：`scripts/check-panel-layout.mjs` 加 3 条**几何**断言（真实 Chromium ＋ 真实 App.css）：
  夹具里放与组件同构的页眉（**必须写对类名**，写错这条判据就永远绿），量「图标中心 − 按钮中心」
  的偏移（容差 1px），并钉住按钮实际拿到的 `display:grid` / 圆角 6px / 描边 0。
  变异验证：把夹具与样式改回旧类名跑一遍 = 红（实测偏移 y −13.0px、描边 1px、圆角 16px）；
  改后 `check-panel-layout` 40 通过 / 0 失败。基线 `tests/baseline.json` 的 `check-panel-layout`
  随之 25 → 40（工具本来就在喊"基线只有读数 63%，抬到实际值"），`docs/TESTING.md` 的表同步。
  ⚠️ 这类毛病单测看不见（happy-dom 不做布局，`getBoundingClientRect` 全是 0）、类型检查也看不见。


- **桌面端 AI 调用被权限系统整体拒掉**（用户报「PDF 阅读器 AI 识别出错」，缺陷 #9）：
  `capabilities/default.json` 里只写了字符串 `"http:default"` —— 而 `http` 插件自带的 `default.toml`
  写明它 *"enables all fetch operations but **does not allow explicitly any origins to be fetched**.
  This needs to be manually configured before usage."* ⇒ **作用域为空 = 一个源都不许发**（失败关闭）。
  于是桌面端**所有**走 `coreFetch`（= `@tauri-apps/plugin-http` 那条 native 路）的跨域 AI 调用
  —— 视觉识别 / 对话 / 摘要 / 嵌入 —— 一律被拒；而 Web 版走浏览器 `fetch` 不受影响，
  所以它表现成"只有桌面端 AI 不好使"，且用户只看到一句笼统的「AI 视觉识别失败」。
  修法：给 `http:default` 显式作用域（`https://**` ＋ `http://**`）—— 服务商是**用户自己填的**
  （官方 HTTPS 端点，或局域网/回环上的自建模型服务走 http），固定白名单会把"填自己的地址"这条承诺作废。
  ⚠️ 边界：判据只能证明**配置形状**（作用域存在且覆盖 https/http）＋ 构建期 schema 校验；
  "打包后的桌面端真的能发出去"仍需真机复验。


- **主视图在手机上"点不到 / 占版面"六处**（2026-09-22 冲刺）。按"控制按钮不许占掉有限空间"
  这条口径重做，全部有量测依据（改前 → 改后）：
  - **文件视图的操作行 390px 上就 `right=392`** ⇒「上传 / 视图切换」在屏幕外（320 上溢出 72px）；
    表格 **673px 宽**而外层只有 `overflow-y` ⇒ 类型/大小/时间/操作四列**被裁掉且滚不到**；
    工具条里的 **180px 搜索框**在 320 上 `right=365`。修法：头部拆两行、操作行窄屏变**一排图标
    按钮**（命中区 44、字形 18、无边框无底色，文字标签留在 DOM 给读屏用，**桌面像素不变**）、
    表格外层补 `overflow-x` 让它**真的能横滑**、隐藏类型/时间三列与那行统计、行尾六个 20px 小按钮
    换成一个 `⋯`（动作面板补齐了移动/版本/阅读并标注，少一项就等于"手机上某个动作消失了"）。
    常驻控制带 **193px → 129px**（320px 上那是 37% → 23% 视口）。
  - **关系图的控制面板挂了一半在屏幕外**：那一条总宽 ~650px 且锚在 `right: 14px`，
    390px 视口上左边有 **274px 在屏外**。**右锚定不会溢出右边**，所以只查"右边越界"的断言
    永远看不到它——这一轮特意补了**左越界**检测才抓到。修法：窄屏换行 + 命中区 44。
  - **数据库视图的 8 个页签（表格/画廊/看板/列表/日历/时间轴/目录/甘特图）排成一行 582px**，
    而 `.db-view-switch` 是 `flex: 0 0 auto`（自己不换行也不缩）⇒ 390 上 `right=606`，
    「日历 / 时间轴 / 目录 / 甘特图」**根本切不过去**。修法：页签**单行横滑**，筛选框与右侧动作
    挤一行，单元格里的小控件（`＋列` 25 / 行标题 27 / 输入 26）补到 44；另外 5 个模式的条目按钮
    也一并补到 44（列表展开箭头 20×20、列表/时间轴/目录的标题 20~28、看板分组选择器 31、
    日历翻页 26）——逐个模式量出来的，越界 0 处、差的只有命中区。
  - **常驻 chrome 的命中区**：竖条按钮 40→44、回收站触发器 40→44（它的基础规则是
    `.activity-bar .btn-trash`（0,2,0），只写 `.btn-trash` 会被压回去）、侧栏头「同步/新建」28→44、
    编辑工具栏 28→44、右侧悬浮条 30→44（**外框只长 5px**：41→46，因为加宽就是直接吃掉正文列）。
  - **窄屏切视图后侧栏抽屉盖在刚切过去的视图上**（`ActivityBar.pick` 无条件
    `setSidebarOpen(true)`）：点「看板」看到的是侧栏抽屉，视图还在它后面，得像"点了没反应"。
    窄屏改为不自动展开（想开抽屉有专门的入口）。
  - **首次进入空间时，后台预置「使用指南」会把用户当前页一页页顶掉**（**不是移动端专属**，
    是这一轮查"数据库模板建库后不跳转"时挖出来的）：预置走 `notes.createPage()`，而它默认
    **选中新页并切回笔记视图**——于是那 20 多页异步建完之后，用户在这几秒里点开/新建的任何
    页面都被最后一句 `set({ currentId })` 抢走。修法：`createPage` 增加 `opts.select`
    （默认 true，保持"用户点了新建"的语义），`openGuide` 的两处建页传 `{ select: false }`
    （要不要打开由它末尾按 `opts.open` 决定，本来就有一句 `openPage`）。
    实测：修前"从模板中心建数据库页"5/5 失败（当前页变成「使用指南」里某一页），修后正常。


- **PDF 阅读器窄屏上"控制按钮把正文挤没"**（2026-09-22，用户真窗口截图）。窄屏一屏顶部堆了
  **8 行**：头部 4 行（标题 / 上一页下一页+缩放 / 目录·批注栏·提问 / 导出带批注副本）
  ＋ 批注工具 4 行（工具 / 导出批注 / 说明语 / 文本层提示+朗读·OCR·AI），正文第一页被顶到
  屏幕下半部分。收法与本轮其它页同一条口径（**常驻只留必需的，低频的进 `⋯`**）：
  · 常驻 **3 行**：`[目录][文件名][⋯][×]` / `[上一页][页码][下一页][−][缩放][+]` /
    批注工具（**单行横滑**，不再折行）；
  · 进 `⋯`（`.pdf-reader-more`，由 `toolsOpen` → `.tools-open` 放出）：最大化 / 批注侧栏 /
    提问 / 护眼 / 导出带批注副本，以及整条批注状态条（文本层提示 + 朗读 / OCR / AI 识别，
    经 `PdfAnnotTopToolbar` 新增的 `showStatus` 控制）；
  · 说明语 `.pdf-annot-tip`（"先在页面选中一条标注…"）窄屏不显示——它是**说明**不是动作，
    选中标注后那一组动作按钮照旧出现。
  **没有丢功能**：每一样都在一次点击之内；桌面一个像素没变（`.pdf-reader-more` 的基础规则
  就是 `display:none`，`tools-open` 那几条只在窄屏生效）。
  验证：阅读器**要一份真 PDF 才渲染内部**（测试工作区里没有），所以与仓库既有的 PDF 断言同一口径，
  走 **CSS 级 + 探针节点几何**：`verify-mobile-overlays.mjs` 新增 12 条（历史增量；脚本当前总数以门禁基线为准）——五个低频控件的默认收起、
  批注工具行 `nowrap + overflow-x`、说明语隐藏、桌面那两条基础规则（`⋯` 在桌面 `display:none`，
  这条必须在**桌面视口**里测，第一版写在窄屏循环里三个档全假红）；几何用一份"只带类名"的复刻量：
  **`⋯` 收起让头部矮 50px**（一行），**批注工具行压到 280px 容器仍是一行（39px）且横滑**。
  ⚠️ 两条自己踩的坑写进注释了：① 探针把容器设成满宽，则"排得下"证明不了"不换行"——要**压窄**
  才验得到横滑；② 792×360 这种"宽而矮"横向放得下，收起与否都只占一行 ⇒ 那条"至少省 40px"
  在它上面是**假红**，改成按内层宽度分支。三个门禁现为 **180 / 66 / 997，全 0 失败**。


- **属性名跑到最右边（整块面板错位一格）**（2026-09-22，用户桌面截图）。上一轮把属性表改成
  "父级 grid + 行 `display: contents`"时漏了一条约束：**每行的孩子数必须与列数（3）对得上**。
  「标签」那一行只有 2 个孩子（名字 + 标签块，它没有行尾按钮），于是网格的自动放置把
  **下一行的名字**填进了同一行的第 3 列 ⇒ 从此**每行都错位一格**：
  值在第 1 列、`⋯` 在第 2 列、**属性名在第 3 列（最右）**——正是截图里那个样子。
  修法两条（各有用处，都留着）：
  ① `.properties-body .prop-name { grid-column: 1 }`——把名字钉死在第 1 列，对**任何**短行都成立；
  ② `.properties-body .prop-row-tag .prop-tag-value { grid-column: 2 / -1 }`——标签块吃掉剩下两列，
  否则它只拿到第 2 列、第 3 列那 ~58px 空着，标签一多就提前换行。
  同时把那条 CSS 的注释补全：**将来恢复拖拽**（会多出 `.prop-grip` 这个孩子）时必须把
  `grid-template-columns` 改成 4 列（或把 grip 并进名字格），否则会再次错位。
  **门禁为什么没抓到**：原来的断言是**逐行**取 `.prop-name` / `.prop-value` 量位置——错位之后
  元素照样取得到，只是"名字跑到了值的右边"，而当时没有任何一条判据看**左右顺序**；
  而且那一段**只加属性、不加标签**，压根没有"短行"在场。现在补了三类断言（移动端 + 桌面各一组，
  桌面那组正是用户看到的那一屏）：
  ① 所有 `.prop-name` 的左边缘一致；② 每行 `name.left < value.left`；③ 行数 ≥ 5
  （4 条属性 + 「标签」行，**不许静默跳过那一行**）。并且**做了变异验证**：把两条修复都去掉后
  门禁如实变红（`作者:321<30` 等 6 条一起红），确认新判据真的会亮，而不是新增一盏不会亮的绿灯。


- **`scripts/check-sys-deps.test.mjs` 的端到端那组会"偶发红"，而且每次红的不是同一批**（2026-09-22）。
  实测同一份代码在一台机器上连跑三次：**红 5 条 / 红 2 条 / 红 3 条**，
  "本仓默认跑"、"变异②"、"变异④"、"--json 可解析" 都轮流出现过。根因不是判据而是**超时**：
  那组每条都**真的 spawn 一次脚本**（带假 PATH / 假 dpkg），Windows 上这一趟实测 **~6.2s**，
  而 vitest 默认单测超时是 **5000ms** ⇒ 卡在边界上抖（报错是 `Test timed out in 5000ms`，
  不是断言不等）。**脚本本身没问题**：直接 `node scripts/check-sys-deps.mjs` 是 `exit=0`，
  1 秒内跑完（这也解释了它为什么看起来像"环境问题"——不同负载下过/不过）。
  修法：给那个 `describe` 显式放宽到 30s。**不改任何断言的语义**——只是不再把"慢"记成"缺包"；
  真出功能问题仍然会红（红的是断言，不是超时）。改后该文件 **11/11**，整套 **1045 通过 / 1 跳过**。
  排查路径记一笔：先看失败集合是否固定（这里三次都不同 ⇒ 不是功能问题），
  再看报错是 `timed out` 还是断言（这里全是前者），最后单独跑真脚本确认判据本身是绿的。


- **属性行尾的三个 18px 图标按钮 → 窄屏收成一个 `⋯`（44×44）动作面板**（2026-09-22，接上一轮
  那个"取舍"拍板：选了保功能的那条路）。三个按钮各自补到 44 就是 **132px**，而 320px 上整个属性
  行只有 230px（名字 39 + 间距 16 + 值列）——补完值列只剩 ~43px，等于把用户真正要看的值挤没。
  现在：窄屏 `display:none` 那三个、只留一个 `⋯`，点开是**贴底动作面板**（上移 / 下移 / 移除属性，
  带遮罩，禁用态与行内一致），**功能一点没少**；桌面原样（有鼠标、值列也宽裕，三个 18px 照旧）。
  实测值列宽度：390 **231px**、320 **161px**（"三个都补到 44"的话要少 60px）。
  ⚠️ 面板状态存的是 **`attr_id` 而不是下标**：面板开着时用户可能刚点过「上移」，`orderedProps`
  当场就换了序——存下标会指到**另一条属性**上去（"点了上移，面板里变成别人的名字"）。
  ⚠️ 另一个坑：`.prop-ctx` 一开始只蹭了窄屏那条 `is-sheet` 几何，而那条**不写 `position`**
  （`.fm-ctx` 的 `position: fixed` 在它自己的基础规则里）⇒ `.prop-ctx` 是 `static`，既没贴底也没定位，
  顺着文档流落在属性卡后面（实测 t=841/b=1037，视口只有 844 ⇒ **整个面板在屏幕下方看不见**）。
  修法：盒子基础规则改成 `.fm-ctx, .prop-ctx` 共用。
  `verify-mobile-views.mjs` 的属性那一节补 6 条断言（`⋯` 是 44×44、那三个不再常驻、面板三项齐全
  且有遮罩、面板完整在屏内、点「上移」**真的换了序**且不丢行），现为 **172 / 0**。


- **窄屏里"开关 / 色板 / 色点"被那条"按钮一律 44 高"拉变形**（2026-09-22，用户截图：
  「关于」里的开关变成 **44×44 的扁方疙瘩、圆钮贴在角上**）。根因是尾块 §5 那条
  "弹层里的按钮统一给够高度"（`min-height: 44px`）——它是给**普通按钮**写的，
  却把**开关的轨道**和**色点**也一起拉高了，同族一共三处（都实测过）：
  · `.ui-toggle` 38×22 的胶囊 ⇒ **44×44**（圆钮贴在左上/右上角，就是截图里那个）；
  · `.set-swatch` 30×30 的圆 ⇒ **30×44 的椭圆**（设置 → 外观的强调色板）；
  · `.tag-color-pick` / `.tag-color-custom` 20×20 的色点 ⇒ **20×44 的椭圆**。
  修法：这几类**视觉保持设计尺寸**，命中区改成**向外扩一层透明层**（`::after` 撑到 44×44 居中覆盖）
  ——"视觉尺寸是设计值，命中区是手指的事"，两者分开。实测：开关 38×22、色板 30×30、色点 20×20，
  而它们中心上下/左右各 21px 处取点**仍然命中自己**（= 命中区真的到了 44）。
  ⚠️ 两条踩过的坑写进 CSS 注释了：
  ① 这一节**必须留在 §5 那串规则后面**——`button.ui-toggle` 与 `.about button` 同为 (0,1,1)，
  靠"后写的赢"。我第一版插在 §5 中间，被后面那条"图标类按钮宽度也要够 44"反压回来，
  量出来仍是 44×44（**同特异性下位置就是胜负**，别靠 `!important`）；
  ② `.tag-color-custom` 是 **`<label>`**（里面套 `input[type=color]`），所以那一支按**容器**
  限定特异性（`.tag-picker …` = (0,2,0)），不能写 `button.…`。
  `verify-mobile-views.mjs` 新增"小控件不走形"一节（开关 / 色板 / 色点，各钉"盒子没变形"与
  "命中区到了 44"），现为 **156 / 0**。


- **属性表的"名字↔值"留白太大、窄屏上值被挤没**（2026-09-22）。根因是一个写死的
  `120px`：`.prop-name { width: 120px }`。真窗口/真机量到的两处症状：
  - 桌面 780px 窗口：「标签/作者/来源/存于」只有 2 个字，却占着 120px 的列
    ⇒ 名字与值之间空出一大片（用户看到的就是这个）；
  - **390px 窄屏**：一行只有 230px，120px 名字 + 58px 行尾按钮 + 间距之后，
    值只剩 **36px**（一个日期都放不下）。
  修法：`.properties-body` 改成网格 + 行 `display: contents`——列宽由**所有行里最宽的那个名字**
  决定，短名字不再留白、长名字不再被截断，值列吃掉剩下的全部宽度。
  实测：名字列 **120 → 39px**、名字→值的空隙稳定 **8px**、所有值的左边缘**对齐（差 0px）**，
  值列 390px 上 **36 → 217px**、320px 上 **47 → 147px**。
  顺带治了同一个病根的另一处：**`--doc-pad` 在窄屏仍是桌面的 52px**，320px 屏上它左右各吃掉
  52px（正文/标题/属性卡只剩 216px，33% 的屏宽没了）⇒ 窄屏收到 18px。
  ⚠️ `display: contents` 让行**失去盒子**，行级的 hover / 拖拽落点指示（`.prop-row.drop-before::before`）
  会失去定位父级——那属于**当前已停用**的手工拖拽（`DRAG_MOVE_ENABLED=false`，代码里写着"临时停用"），
  要恢复得把指示器改挂到网格单元上，不能直接翻那个开关（注释里写明了）。
  已知取舍：行尾「上移/下移/移除」三个按钮仍是 **18px**（桌面/窄屏同一套，本次未动）——
  补到 44 就得把它们收进一个「⋯」动作面板，否则值列会被挤回 100px 上下。


- **窄屏的右侧工具条改成"默认收起 + 右下角唤出"**（2026-09-22）。它是一条**常驻**浮动控制条
  （AI / 评论 / 目录 / 插件面板），窄屏上压在正文右缘；而它那四个入口本来就是低频动作。
  现在：`useActivity` 新增 `rightRailOpen`（**不持久化**，与 `railOpen` 同一条口径），
  窄屏默认不渲染那条工具条，改由右下角一枚 **44×44** 的圆钮唤出（拇指区，与左下角的
  「展开工具栏 / 同步」对称），点任意入口或遮罩即收起；桌面**完全不变**（仍常驻、仍 41px 窄条）。
  ⚠️ 这条的显隐是 **JS** 决定的，所以 CSS 用的断点必须与 `useMobile()` 是**同一个数**
  （`max-width: 768px`），**不能**跟着浮层那套写成"窄**或**矮"——否则横屏手机
  （792×360）会出现"CSS 把它藏了、唤出按钮却没渲染"的死角。


- **文件网格视图在手机上选不中任何东西**（2026-09-22，同一类"触屏没有 hover"）：图块右上角
  那个勾选框桌面上靠 `:hover` 才显形，而触屏没有 hover ⇒ 它**始终 `opacity: 0`**，还是 15×15；
  图块本身的点击是"**打开文件**"⇒ 手机上进网格模式后无法选择、批量删除/移动全都够不到。
  修法：外面套一层 44×44 的 `label`（点 label = 点 input，原生行为），窄屏常显、视觉 20px，
  并把命中区交给 label（`pointer-events: none`）；桌面那层 label 不设样式，不影响布局。


- **两个移动端门禁跟着改**（右侧工具条不再常驻 + 新增覆盖）：`verify-mobile-layout.mjs`
  ① 打开 AI/评论/目录之前先点右下角的唤出按钮（**这反而更接近用户真实路径**）；
  ② "抽屉遮罩挡住右侧工具栏"改成——工具条不在 DOM 里就跳过（没什么可挡），
  **唤出按钮在就必须被挡住**（z-index 45 < 遮罩 55，否则抽屉开着还能从右下角戳出别的面板）。
  `verify-mobile-views.mjs` 另补两组断言：**属性表**（名字列 ≤80px、空隙 ≤16px、值列
  ≥100/90px、值左边缘对齐、无溢出）与**窄屏右侧工具条**（默认不渲染、唤出按钮 44×44 且
  与左下角那枚不重叠、展开后完整在屏内、点入口自动收起）——属性那组**走界面点「添加属性」**
  而不是 `import` store，就是为了绕开"动态 import 撞上开发服务器 `?t=` 缓存键 ⇒ 拿到第二个
  store 实例 ⇒ 假红"这个坑（`verify-mobile-overlays.mjs` 吃过一次）。三个门禁现为
  **66 / 979 / 146，全 0 失败**。

- **`verify-mobile-overlays.mjs` 的"偶尔红、重启就好"修到根上了**（2026-09-22）。
  它靠 `import("/src/store/xxx.ts")` 直接拿应用的 store，而 Vite 在源码改过之后会给模块
  URL 挂 `?t=<mtime>` 缓存键 ⇒ 裸路径解析成**另一个模块实例**（一个新的 zustand store）：
  脚本在它上面 `setSidebarOpen(true)`，界面上那份毫不知情，症状就是
  **"opened=true 但元素不在 DOM 里"**。实测证据：那份 store 里 `pages.length === 0`
  而 DOM 里有页面树；只影响**依赖 store 的层**（插件管理 / 文件预览 / 同步面板），
  792×360 反倒不红——那个宽度侧栏不是抽屉，用不着靠 store 打开。
  本轮它先后假红 6 条与 2 条，都发生在"我刚改完源码"之后。
  修法：**按 app 实际加载过的 URL** 去 import（resource timing 里就是那个带缓存键的地址，
  取最后一个），拿不到再退回裸路径。已在**故意不重启、HMR 已脏**的服务器上复跑验证：
  **979 / 0 全过**（改之前同样条件下必红 2 条）。
  ⚠️ 这段代码是 `page.evaluate` 送进浏览器跑的，那三行必须**内联**在函数体里——
  抽成外部帮助函数会 `ReferenceError`（本轮 `CHROME_BUDGET` / `tag` 都踩过同一个坑）。


- **模板中心在手机上不可用**（2026-09-22）。`TemplateCenterView` 是 `.main` 里的一个**整视图**
  （`App.tsx` 的 `templateOpen` 那一支），不是浮层，所以它此前只有桌面样式。在 390×844 上量到
  两处**功能不可用**（都不报错，只是"看得见、点不到"）：
  - `.tc-head` 是一行 flex：面包屑 + **固定 240px** 的搜索框 + 导入 + 关闭。可用宽只有
    390 − 32×2 = 326px，而这几项加间距要 ~368px ⇒ 横向溢出 42px，**「关闭」被推出屏幕**
    ——手机上关不掉模板中心（与 `.set-dialog{min-width:640px}` 是同一类坏法：固定宽度压过可用宽度）；
  - `.tc-tabs` 六个分类加起来 ~420px ⇒ 「健康 / 我的模板」落在屏外、**切不过去**。
  还有一条更不显眼的：卡片操作（导出 / 删除）只在 `:hover` 时 `opacity: 1`，而**触屏永远没有
  hover** ⇒ 自建模板在手机上**删不掉也导不出**，且那两个按钮是 22×22，本就低于仓库那条
  "触屏命中区 ≥44"。
  修法（`src/App.css` 新增一段窄屏块 + 一条 `@media (hover: none)`）：头部换行成两行、搜索框
  独占第二行；分类页签单行横向滚动（每个仍 44 高）；卡片两列（下限取 140px——320px 上 2×140+12
  正好等于可用宽 292，写 160px 会退回"一张卡占满整屏"）；底部留 72px 让开左下角那两颗浮动按钮。
  触屏那条是**两轮**才定下来的，记下来免得再走一遍：第一版改成"卡片底部一行常驻按钮"——
  功能对了（点得到），版式错了（每张自建模板多出一条 54px 的行，没有操作行的卡片又被网格
  `stretch` 拉到同高、底下空出一块带边框的白）。**移动端版式要简洁**，所以第二版回到"悬浮在
  封面右上角"（`position: absolute` ⇒ 卡片高度与桌面一致，网格不必让步），并把
  **命中区与视觉尺寸拆开**：按钮对外仍是 44×44（仓库那条"触屏 ≥44"不是可选项），
  圆用 `radial-gradient` 只画 30px —— 看着是两个小圆，摸着是够大的按钮。
  这是唯一不用在"简洁"与"点得到"之间二选一的写法；代价只是封面右上角那一小块不再等于
  "点卡片建页"。桌面形态另在 1280×800 上复核（搜索框仍 240px、卡片 3 列、操作仍是悬停显形的
  22px 浮标）。`scripts/verify-mobile-layout.mjs` 补 23 条断言（390 / 320 / 桌面各一组），
  实测 **66/66 通过**；其中"不占版面"是**量出来的**而不是看出来的——把两张同款卡片放进
  一个块级容器（不是 grid，否则 `stretch` 会把高度抹平），带操作行的那张必须与不带的一样高
  （实测 171px = 171px）。顺带修掉该脚本里一处**假绿**：`.activity-group-end .activity-btn`
  实际只有三个（回收站触发器是 `.btn-trash`，不带 `.activity-btn`），原来按序号 `[2]` 点"设置"
  其实点的是"关于"——断言照样绿，但验的不是想验的那个；现在一律按 `title` 选。

## [1.91.20] - 2026-09-21

> 关系图打开就稳定 · 日期按钮换 SVG · 安卓图标书缩小

### 变更
- **关系图打开就是稳定的**：以前每次都要跑满 500 帧（约 8.3 秒）而且**是在平衡点附近永久抖动**
  （每帧最大位移降到 600 帧仍 >1px），中间还每 2 帧重渲染一次 React。现在首帧同步预热
  （100 节点 17 ms、250 节点 96 ms）＋退火 ⇒ 打开即稳；更大的图超出 60 ms 预算才继续在后台跑。
  顺带修好**拖拽时其余节点不让位**：拖拽期间跑一段局部松弛（约 1.7 秒），邻居会让开。

### 修复
- **「时间」属性的日期按钮换成与属性行其它图标同一套画法**：原来那枚是 `📅` emoji ——
  字号/行高由字体决定，既跟 13×13 的线性图标不搭，盒子也跟「上移/下移/移除」那三个 18×18 对不齐。
  现在同画法、同方框（判据直接读 `App.css` 把两者的盒子属性逐项对比）。
- **安卓桌面图标里的书缩小**：自适应图标原来把"整枚图标（蓝底＋书）"当前景，书跟着蓝底一起顶满，
  被启动器裁切后显得更大。现在拆成**背景层（满幅蓝）＋ 前景层（只有书，缩到 76%）**：
  书占画布 53.9% → **41.0%**（可见区内约 77% → 55%）。

### 其它
- **Windows 本机出安卓包打通**（工程侧）：perl 用 CPAN 补模块、工具链路径走正斜杠、Gradle 那条
  `node tauri …` 显式化 —— 配方见 `docs/TESTING.md`；**发版包仍由 CI 产出**。
- 主站部署的 runbook 补了一条"清单必须是 LF"的坑（当天真踩到：清单是 CRLF ⇒ `comm` 把线上
  416 个文件全判成多余删光，网站空了 3 分钟；备份 ＋ 本地产物使其 3 分钟内恢复）。
- 判据：`graphLayout.test.ts` 7（新）· `DatetimeValueEditor.test.tsx` 10（+2）·
  `android-icon-art.test.mjs` 5（新）· `patch-android-buildtask.test.mjs` 5（新）。


## [1.91.19] - 2026-09-21

> 外链总闸名实相符 · 安卓桌面图标换 logo · 安装包瘦一圈

### 修复
- **「允许跳转到外部项目网站」现在是真总闸**：以前它只管「关于」页那四个链接，其余 5 处（社区原帖、
  发布到社区、插件索引、网页书签、正文里的链接）关掉后照样把你送出去。现在 6 处都听它，
  而且**拦下时每次都会说清"是设置拦的、去哪儿开"** —— 以前是点了没反应、一个字都不说。
  关于页那句说明也改成与真实范围一致（本地文件与离线功能不受影响）。
- **「时间」属性一行只留一个输入框**：以前原生选择器和手输框并排两个、装着同一时刻，看着像出了 bug。
  现在只留手输框（显示「2026年9月20日 11:29:02」这种给人看的形态，可直接改，失焦或回车生效），
  右侧一枚 📅 按钮开原生选择器 —— **两条输入路径都还在**。
- **「从社区链接存一篇笔记」的正文预览默认渲染**：以前把 `> 来源：…` / `---` 这类 Markdown 源码
  原样糊一屏；现在渲染成"存进笔记后的样子"，想看逐字源码点一下「看 Markdown 源码」。
  **存进去的仍然是那份 Markdown 原文**，一个字没改。
- **安卓桌面图标换成品牌 logo**：此前一直顶着 Tauri 的默认图标（那团蓝橙色漩涡）。
  仓库里早有那套品牌图标（含自适应图标），只是没有任何步骤把它铺进生成的安卓工程。
- **正文载荷不再重写字段名**（`createPage` 的类型从 store 派生）：CI 的 `check-doc-content-access` 回绿。

### 变更
- **邮箱面板副标题去掉「（桌面版）」**：只留「聚合收件箱 · 邮件即笔记」。Web 端在「设置 → 邮箱」
  仍有「邮箱功能为桌面专属」那类提示，信息没丢。

### 其它
- **安装包瘦一圈**：桌面版不再编译 MuPDF（PDFium 之外那套旧渲染引擎），exe 小约 6.7 MB（45.42 ← 52.14）。
  要回滚到 MuPDF 渲染只需用 `--features mupdf-rollback` 重新构建；没编它的构建里
  `SHUYONOTE_PDF_ENGINE=mupdf` 会**明确告诉你**该怎么做，不会静默换引擎。
- 全应用的外链出口收成一处（`src/lib/openExternal.ts`）：判定、白名单、平台调用、被拦提示都在那里，
  6 个调用点各自那份静默 `try/catch` 删掉；`opener.openUrl(` 只许出现在出口那一个文件里（判据扫源码）。
- 安卓那条"本机 Windows 出包"的老拦路石少了一条：MuPDF 的 `make` 不再参与默认构建（还剩 perl 一条）。
- 判据：`links.test.ts` 7 · `openExternal.wiring.test.ts` 4 · `DatetimeValueEditor.test.tsx` 8 ·
  `communitySaveDialog.test.ts` 16 · `android-app-icon.test.mjs` 8 · Rust `pdf_engine_tests` 5（+1）；
  冒烟 `smoke-web` 358 passed / 0 failed。


## [1.91.18] - 2026-09-21

> Windows 安装器的**默认安装目录**从 `%LOCALAPPDATA%\ShuyoNote` 改到 `%LOCALAPPDATA%\Programs\ShuyoNote`。
> 起因是用户截图问「程序的安装地址不专业啊？」—— 截图里那条其实是**本机记住的上一次测试安装位置**（不是产品默认），
> 但真正的默认值也确实少一层 `Programs`，于是照 VS Code 那套写法补上。

### 变更
- **全新安装的默认目录 = `%LOCALAPPDATA%\Programs\ShuyoNote`**（即 `C:\Users\<用户名>\AppData\Local\Programs\ShuyoNote`）。
  Tauri 没有"自定义默认安装目录"的配置项（`bundle.windows.nsis` 只有 `installMode`，上游 feature request：
  tauri-apps/tauri#11015），所以 **fork 了上游的 NSIS 模板**：`src-tauri/nsis/installer.nsi` 与
  `tauri-bundler 2.9.4` **逐字节相同、只改 1 行**（`$LOCALAPPDATA\${PRODUCTNAME}` → `$LOCALAPPDATA\Programs\${PRODUCTNAME}`）。
  **仍然是 currentUser**：安装与自动更新都不弹 UAC。
- **老用户不受影响**：模板的 `RestorePreviousInstallLocation` 会读 `HKCU\Software\shuyo\ShuyoNote`
  记住的上一次安装位置并沿用它，只有全新安装才落到新目录（这也意味着**不会被"搬家"**）。
- **为什么没改成 `perMachine`**（那才是 `C:\Program Files\ShuyoNote`）：perMachine 的注册表根是 **HKLM**
  （`SetShellVarContext all`），看不见老用户写在 **HKCU** 的安装位置与卸载项 ⇒ 会装出"两份并存"；
  而 Tauri 更新完是拿 `current_exe()` 重启的 ⇒ **又回到旧路径那个 exe**，旧版继续跑、继续提示更新。
  另外 perMachine 是 `RequestExecutionLevel admin`：安装与**每次自动更新**都会弹 UAC。

### 其它
- 新增门禁 `scripts/check-nsis-template.mjs`（已进 `pnpm build` 与 `pnpm verify` 的 contract 组）：
  离线查三条（fork 文件在、那一行改动恰好 1 处且旧写法不残留、头部 `cli-version` 与 package.json 一致），
  **联网时**把上游模板下下来逐行 diff，差异多于那一行就红；取不到只打印"跳过（网络原因）"。升级 Tauri CLI 会被它拦下。
- 新增真机探针 `scripts/verify-installer-default-dir.ps1`：只走到「选择安装位置」页，读那个输入框里的**预填值**
  （跨进程 `WM_GETTEXT`），然后**取消**——绝不安装。它的用途正是回答"这个路径是产品默认，还是本机记着的旧路径"。
- 新增 `scripts/load-release-credentials.ps1`：凭据文件换过格式（`访问令牌：` 行 / `github_pat_` 细粒度令牌），
  旧的写死模式会静默失败；现在两种形状都认，并带 `-Verify` 把"发版时才炸的 401"提前成两秒。
- 已知边界：**已装过的用户**不会被搬到新目录（沿用记忆键）；想让他们统一到 `Programs` 下需要先卸载再装。


## [1.91.17] - 2026-09-21

> 两件与社区有关的小事：「已连接」那一行终于显示得出是谁，
> 以及「社区文章存为笔记」把标签/来源/作者/时间放到了该去的地方。

### 修复
- **发布到社区时「（社区没给出用户名）」是错的** —— 不是社区没给，是我们读错了地方：社区
  `GET /api/me` 回的是 `{"me":{"username":"…"}}`，而客户端读的是**顶层** `username` ⇒ 永远空串
  （真机取证：同一把令牌直接问线上，`me.username = cnzen@shuyo.cn`）。现在两种形状都吃；
  **已经连上的老安装也会自动补上**：打开对话框时若本地那份名字是空的，补问一次 `/api/me`
  （6 秒短超时）并写回文件；有名字时仍然纯本地、不碰网络。

### 新增
- **「社区文章存为笔记」的元信息落到该去的地方**（owner 拍板 A 混合）：
  · **标签** → 笔记的**真标签**（左侧标签栏、按标签筛选、改名统一都认它），正文里不再多出
    `标签：#a #b` 那一行；
  · **来源 / 作者 / 发布于 / 存于** → 笔记**属性**（首次保存时按需创建）；`发布于` 用社区给的
    时间戳**原样**（社区存的就是 `YYYY-MM-DD HH:MM:SS`、站点也这么显示 —— 不换算时区），
    `存于` 用本地时钟；
  · 正文最前面**保留一行纯文本来源**：它同时是属性，但**不能从正文删** —— 属性值不进全文索引，
    而"这篇存过没有"要靠"按搜索找到候选 → 在正文里逐字核对来源地址"，只放属性会让幂等静默失效
    （每次存都多一篇），导出 Markdown 也靠它带走来路。

### 其它
- 存笔记的三步（建页 → 真标签 → 属性）**顺序写、结果分三层**如实回报：什么都没成 ⇒ 留在对话框里报错；
  笔记成了但标签/属性没写上 ⇒ 明确说出"标签「x」没写上：…"。顺带给对话框补了 `try/catch` ——
  平台命令炸了要落成一句看得见的话，而不是静默的 rejection（这条是被测试抓出来的）。
- ⚠️ 一条取证结论：用户报「保存为笔记后格式丢了」，**查下来正文格式没丢** —— 他库里已存的两篇
  （`###`×6 → `heading(h3)`×6、加粗×32 → ×32、行内代码×3 → ×3、11 个列表项一个不少）、
  真站点 23 篇正文逐篇跑转换（没有一篇出现"正文里有、结果里没有"）、构造样本（表格/嵌套列表/
  带语言代码块/图片/任务列表/引用/分隔线）全保得住。丢失的那次最可能是**图**（1.91.16 之前正文里的
  `/attachments/<hash>` 是相对地址 ⇒ 破图）或旧版本存的。
- 判据：`communitySaveNote.test.ts` 8 · `communitySave.test.ts` 20 · `communitySaveDialog.test.ts` 15 ·
  `community_publish::tests`（上一版 20 ＋ 本版 2：`/api/me` 三种形状、空名字才补且补不到不改文件）；
  全量 `vitest` **142 files / 1523 tests passed**。

## [1.91.16] - 2026-09-21

> 「一键发布到社区」第一次真用起来时暴露的那一批：发不出去的根因（`tags` 类型）、
> 清单不友好（Markdown 源码）、以及板块/标签这两个只能靠人定的东西；
> 外加「社区文章存为笔记」里图片是相对地址的破图问题。

### 新增
- **发布到社区可以选「板块」了**（owner 提问：「板块和标签怎么解决好？」）：下拉里**只摆社区给的
  9 个板块**（`GET /api/boards`，公开只读、进程内缓存；拿不到就只说"没有建议可选"，不挡发布）。
  默认「未分类」，预选优先级 **上次选过的（本机记住）> 笔记标签能对上某个板块 > 不选**；
  标签与板块名按 "slug / 整名 / 名字里 `/` 切开的那几段" 比对（社区的名字是「插件/主题」这种并列写法）。
  选中才发 `board` 字段，未分类**连字段都不发** —— 社区对认不出的 slug 会静默当未分类，
  而这一版还不能改已发布的帖（更新是 P2），猜错只能去网页手动改，所以**让人选、不让程序猜**。
- **发布清单里的标签可以直接编辑**：预填这篇笔记的标签，能加能删，还能一键用社区已有的标签
  （用它自己的词表，免得同一个词在社区分裂成好几页）。按社区规则规范化后再显示
  （去 `#`、每个 ≤16 字、最多 5 个、英文转小写）—— 清单里显示的就是社区会存下的那 5 个；
  满了 5 个输入框就收起来，不静默丢第 6 个。笔记本身一个字都不改。

### 修复
- **「发布到社区」第一次真发就失败（社区回 422 `tags: invalid type: sequence, expected a string`）**：
  社区收的 `tags` 是**一个逗号串**（它自己的发帖表单也是"一个文本框"），我们此前发的是**数组**。
  「字段名与它同形」这句话当时只对着**字段名**验证过（判据是 `j.get("tags").is_some()`），
  **类型从来没被任何东西钉过**，而 `docs/RELEASING.md` 那条真机验收（连接 → 发一篇 → 同一篇再发一次）
  一次都没走过。现在：线形状判据钉死 `"tags":"…"`（**不许**出现 `"tags":[`）；测试里的"假社区"
  改成**照真服务器口径验请求体**（不是字符串就回那句 422 原文），于是那条真环回也成了契约判据
  （**变异测试验过它会红**：改回数组当场报与用户看到的同一句话）；新增**真发帖探针**
  `probe_real_publish_round_trip`（`#[ignore]`，固定幂等键 ⇒ 重跑不多发），线上读数
  `Ok { id: 57 }` 且同一份内容重发仍是 **#57**（幂等成立）。
- **422 不再一律说成「审核拦下」**：带 JSON `error` 的才是审核/校验拦下；纯文本 422 是
  axum 没收下我们的请求体（客户端 bug），现在显示成"社区回了一个没预期到的响应（HTTP 422）"+ 原文
  —— 用户截图里那个标题当时把我们的 bug 说成了审核。
- **发布前清单不再把 Markdown 源码糊在脸上**（owner：「内容是 md 格式，不友好」）：默认**渲染**
  成"发出去的样子"（复用导入那条 Markdown → HTML，再过 DOMPurify，链接强制 `target=_blank`），
  另一档「看 Markdown 源码」逐字给出（发出去的就是它）。发出去的仍然是 Markdown，一个字节没改
  （社区自己渲染：实测用户刚发的那篇线上就是 `<h1>/<h2>/<hr>/<ul>/<blockquote>`）。
- **「社区文章存为笔记」里的图不再是破图**：社区正文里的图是站内相对地址（`/attachments/<hash>`），
  存进笔记后"相对于谁"就不存在了。现在落库前统一绝对化（Markdown `](…)` 与 HTML `src/href` 都覆盖；
  绝对地址 / 协议相对 / `data:` / `attachment:` / 锚点 / 不带头斜杠的相对路径**一律不碰**）。

### 其它
- 修掉 `community.rs` 里一句**过期注释**（「实测过：当前那个地址只回 HTML」是社区加内容协商之前的读数）。
  2026-09-21 实测：`GET /post/<slug>` + `Accept: application/json` ⇒ 200 JSON，字段齐、`tags` 是数组、
  `url` 是绝对地址；活判据 `live_community_json_is_accepted_by_this_parser` 跑通（id=56 · 948 字）。
- ⚠️ 记一条**环境事实**（免得再被骗一次）：`happy-dom` 里 **DOMPurify 等于没做事** —— 默认配置下
  `sanitize('<script>alert(1)</script>')` 也原样返回。所以"消毒生效"这件事**不能用 vitest 断言**
  （那是永远绿的假判据），改成钉**白名单本身**；"清没清干净"由真浏览器读数钉：真 Edge（Chromium）+
  真 DOMPurify + 同一份配置，`<script>/<iframe>/onerror/javascript:` 全清、标题列表引用全在、
  链接补上 `target=_blank rel=noreferrer`。
- 判据：Rust `email::tests` 23 / `community_publish::tests` 20（含真发帖探针）；前端
  `communityPublishDialog.test.tsx` 42 · `communitySave.test.ts` 20 · `mdPreviewHtml.test.ts` 4 ·
  `EmailPanel.test.ts` 15；`check-web-commands` 覆盖 232 条命令。

## [1.91.15] - 2026-09-20

> 聚合邮箱：拉取有进度、内嵌图能显示、拦下的外部图不再画碎图、窄面板下列表头不再挤成一团

### 修复
- **拉取时有反馈了**（用户反馈「信件拉取时间有点长，界面没反馈，体验不好」）：聚合是**串行**拉每个
  账号的每个文件夹，账号/信多时十几秒很正常，而界面此前只有一个"忙"布尔量 —— 用户面对的是一动不动的
  列表，分不清"在跑"还是"卡死"。现在显示「正在拉取 2/5 · 账号 · 已 12s」＋进度条（进度由后端逐账号推，
  秒数由界面自己计）；「拉取」按钮也**不再顺手重扫一遍月份**（那一步会把所有账号所有文件夹再扫一遍，
  一次拉取被拖成两倍时长）。
- **「数友社区的 logo 显示不出来」（真根因：`cid:` 内嵌图）**：那封营销信的 logo 是
  `multipart/related` 里的内嵌 `image/png`（`Content-ID: <shuyo-logo>`），正文写的是
  `<img src="cid:shuyo-logo" alt="数友社区" width="154" height="30">`。浏览器不认 `cid:` 这个
  scheme ⇒ **碎图图标 + alt 文本**（截图里那行「[碎图] 数友社区」）。现在后端把 MIME 树里带
  `Content-ID` 的图片内联成 `data:` URI（大小写不敏感、支持 `%XX` 转义；查不到的引用原样保留）。
  真账号探针取证（QQ 收件箱 uid 9760，同一封）＋真 Chromium 读数：消毒后 `img` 仍在、
  `src` 是 21746 字符的 `data:image/png`、`naturalWidth/Height = 308/60`（真的解码出来了）。
  单张 5 MB / 一封 8 MB 两道闸：`email_get_html` 也是「存为笔记」的数据源，不封顶会把笔记撑爆。
- **被拦下的外部图片不再画碎图**：远程图默认不加载（`src` 挪进 `data-src`）时浏览器会画碎图图标，
  同样长成「[碎图] xxx」。现在拦下时给 1×1 透明占位（并沿用邮件里写的宽高），正文上方明说
  「此邮件有 N 张外部图片未加载（防跟踪）」＋一键「显示图片」；背景图只清**远程** `url()`
  （`data:`/相对路径不联网，剔掉只会让本来能显示的图变没），且清成 `none` 而不是空串
  （`background:;` 是无效声明，会连带把整条样式丢掉）。
- **邮箱面板窄的时候，列表头的按钮不再折叠、文字不再互相压住**（用户截图）：标题被挤成竖排、
  「删除选中（N）」压在「标为已读」上、「共 N 封」被挤出面板。现在批量按钮整组换行，
  且「共 N 封」留在上一行右端（真 Chromium 读数：旧样子在 360/420/520px **三种宽度都复现**，改完三种都干净）。
- **删除进回收站这条线**：文件夹名"界面名 / 协议名"两种口径都吃（回收站名是协议名
  `&XfJSIJZkkK5O9g-`，界面名是「已删除邮件」，混着传会把名字二次编码 ⇒ 信搬出去了、回收站里却没有）。

### 其它
- 新增 5 个**真账号只读探针**（`SHUYO_EMAIL_PROBE_ACCOUNT=<本机已配置邮箱>`，默认不跑）：
  删除往返（删一封 → 回收站里找得到吗）、拉取封数、文件夹名、`FETCH` 流在第几条断、
  **正文里的图是怎么引用的**（`http` / `cid:` / `data:` 各几个，可把正文 dump 出来喂真浏览器）。
  今天三次定位（整条流被一封畸形邮件截断、回收站名字两种口径、logo 是 `cid:` 内嵌图）
  都是它们先报出来的；`SHUYO_EMAIL_PROBE_FOLDER` 可指到任意文件夹
  （查回收站就靠它：QQ `Deleted Messages` 22 封）。

## [1.91.14] - 2026-09-20

> 聚合邮箱：修掉「某个账号的邮件看不到」的两层原因（响应流被一封畸形邮件截断 ＋ 失败/刷新不吭声）

### 修复
- **聚合邮箱不再"收不到某个账号的新邮件"（真根因）**：一封畸形邮件（`Message-ID` 里带一个未转义的 `"`）
  会让 IMAP 响应流的解析中断，旧代码 `while let Some(Ok(..))` 就此**静默结束** ⇒ 它后面的邮件全都读不到。
  实测 QQ 收件箱 125 封只看到 35 封、最新停在 9 月 1 日；现在遇解析错误**记断点、重开会话、从下一条继续**，
  一条坏邮件只损失它自己（真账号探针读数 35 → 124 封、含今天 6 封）。
- **某个账号拉取失败不再被静默吞掉**：失败账号会在列表头点名显示「`<账号>` 拉取失败：`<原因>`」，
  不让"没拉到"看起来像"没有新邮件"。
- **未读变多时自动重拉列表**：后台轮询此前只更新未读角标、**不刷新列表**，面板开着时列表是一张快照。


## [1.91.13] - 2026-09-20

> 多平台打包：安卓随包 PDFium 库的通路在 CI 上第一次走通（修掉两条"静默"）＋ Linux 的随包中文字体与
> AppImage 都有了产物级判据。

### 新增
- **安卓包真的带上 PDFium 运行时了**：打包时把 `libpdfium.so` 放进 `jniLibs/arm64-v8a/`，
  并在**产物**上断言包内那份与 `vendor/` 里那份 **sha256 逐字节相同**（`check-android-bundle`）。
  CI 读数：包内条目 962 个、`lib/arm64-v8a/libpdfium.so` 6,338,208 字节与 vendor 相同。
- **Linux 随包中文字体有了产物级门禁**：`check-linux-bundle` 现在判 `NotoSansSC-Regular.ttf`
  **在不在 / 位置对不对 / sha256 是否等于钉死的值**（deb 与 AppImage 各判一遍）。
  背景：那份预编译 `libpdfium.so` **没有字体后端**（无 fontconfig、`FcInit` 0 个）⇒ 非嵌入字体的
  中文 PDF 在 Linux 上**整行不显示**；而字体本体不入库、构建也不会因此变红，此前整条链上没有东西拦它。
- **发版 APK 也断言带上了 `libpdfium.so`**（`check-apk-contents.mjs`）：原来只有自检流水线有这条断言，
  而发版侧那条"ABI 恰为 arm64-v8a"抓不住缺库（Tauri 自己会把 `libshuyonote_lib.so` 放进同一层）。

### 修复
- **安卓发版流水线在 CI 上"取错平台"（1.91.12 就是红在这）**：`fetch-pdfium.mjs` 只认 `--platform <名>`，
  而两条 workflow 写的是**位置形式** `… android-arm64` ⇒ 参数被**静默忽略**、回落成 runner 的当前平台
  （日志里取回的是 `linux-x64`），报错点却落在**下一步** stage（"vendor 里没有 android-arm64 的那份库"）。
  修法不是改那一行调用，而是**去掉"静默回落"这个状态**：位置参数与 `--platform` 等价、
  **认不出的名字当场 exit 2**（判据 13 条，含变异读数）。
- **APK 自检在 CI 上形同虚设**：它用 `tar -tf` 读 zip，而本机 Windows/macOS 的 `tar` 是 bsdtar（认 zip）、
  **CI 的 ubuntu 上是 GNU tar（读不了 zip）** ⇒ 那一步恒报"没验"（exit 2），只看绿/红会以为它在工作。
  改用仓里已有的纯 Node `scripts/lib/zip.mjs`（与 `check-apk-contents.mjs` 同一份实现）。
- **`check-sys-deps` 的探针判据在 Windows 上会红**：Windows 有了自己的探针表之后，"非 macOS 会打印没做"
  那条断言过期了。现在按平台分开写（Windows 跑自己的表、Linux 显式"没做"、macOS 仍要 exit 4）。

### 其它
- Linux 打包自检新增 **AppImage 结构比对**的真产物读数（首次通过：与源那份只差一个 `RUNPATH=$ORIGIN`，
  动态符号 783/783、大小 7645184/7664592）；配方写进 `docs/TESTING.md`。
- 文档：`docs/TESTING.md` 记了三条现场换来的坑（GNU tar 那一条、判据里起子进程要带
  `ELECTRON_RUN_AS_NODE=1`、CI 步骤日志怎么读）＋ 在 Windows 本机出 Linux AppImage 的 WSL2 配方；
  施工单里两处**已经过期**的"未决"改成实际状态；计划表新增 §0.3-P（P4 打包读数汇总）。


## [1.91.12] - 2026-09-20

> ⚠️ **本版没有对外发布**：tag `v1.91.12` 打过，但发版流水线红在安卓「随包 PDFium 库」那一步
> （run `35504460763`；根因就是上面 1.91.13 修掉的那条"平台名被静默吃掉"）⇒ GitHub Release、
> 更新通道、国内主站都没动，**内容随 `1.91.13` 一起发**。下面这段正文保留原样。
>
> 一键发布到社区（设备码授权，不收密码）；聚合邮箱的「删除」改成**必定进回收站**（原来是永久删）。

### 新增

- **一键发布到社区**：桌面端编辑器工具条「⋯」里多一枚「发布到社区」，把当前笔记（整篇正文 ＋ 标签）发到
  `community.shuyo.cn`，作者区显示「来自 ShuyoNote」。**不收用户密码**（设备码授权：用户在自己浏览器里
  确认一次，客户端只拿一把 180 天、可撤销、只能发帖的令牌）；**发布前给你看清单、点了才发**（没有定时、
  没有自动同步）；本地图片先传社区再替换引用；**同一份内容重发不会多发一篇**（幂等键是内容指纹）。
- ⚠️ **真机未验**：带令牌的那条链路只有**真环回 HTTP 的假社区**判据。发版前人工走三条：连接 →
  发一篇带图笔记 → 同一篇再发一次（应说"这一份内容已经发过"，且社区没有第二篇）。
- 判据 `community_publish::` 15 条 / 对话框 33 条；设计与取舍、已知边界（含"幂等窗口只有 24 小时"）
  见 [方案文档](docs/plans/2026-09-20-shuyonote-publish-to-community-plan.md)。Web 版不支持（命令层如实报错）。

### 变更

- **「允许跳转到外部项目网站」变成真正的总闸**：此前全应用 6 处会开外部网站，只有「关于」查过它
  （"总闸"实际只盖住 1/6，其余照样能把人送出去）。现在全部走**唯一出口** `src/lib/openExternal.ts`，
  关掉时**不再静默无反应**（说清是设置拦的、怎么开）；本地文件与离线功能不受影响。
- 判据：`links.test.ts` 7 条 ＋ `openExternal.wiring.test.ts` 4 条（扫生产源码钉"只许一个出口"、
  本地文件仍照旧开）；冒烟 ＋6 条。

### 修复

- **关系图不再"抖几秒"**：打开时布局是**首帧就稳定**的。原先的停止判据（`maxSpeed<0.03`）实测
  **永远达不到** ⇒ 每次都跑满 500 帧（60fps 下 8.3 秒，120Hz 屏 4.2 秒，墙钟还随刷新率变），
  而且它根本没在收敛 —— 每帧位移到 600 帧都降不到 1px，500 帧后只是"冻在抖动里"。
  现在给力加了**退火**与**单帧位移上限**、按"每帧位移 <0.2px"判稳：250 节点 108 帧收敛，
  同步预热约 96 ms（首帧之前跑完）。**拖拽也会唤醒邻居让位**（原先循环停手后拖一个节点，其余不动）。
- 判据：`src/lib/graphLayout.test.ts` 7 条（收敛帧数 ≤160 / 预热 ≤250ms / 同输入逐字节可复现 /
  单帧位移上限 / 兜底不超帧数 / **布局质量**：最小间距 >15px 且铺开 >55% 画布）。
  ⚠️ **后续更正（2026-09-23 第 49 轮）**：其中「预热 ≤250ms」这条**紧墙钟**在满负载全量跑里假红过 5 次
  （260/276/310/315/347ms；单独跑 30–34ms），已改为「**读数**（跑 3 次打印最快值）＋ **1500ms 数量级兜底**」，
  并做了变异实测（每帧塞 15ms ⇒ 红 1622ms）。原因与读数见 `docs/TESTING.md` 的「计时类判据」条。

- **聚合邮箱的「删除」会永久删信、绕过回收站**（2026-09-20 用户实测：用客户端删了 `zhaizy@qq.com`
  的上百封邮件，QQ 的「已删除」里却是空的 —— 那批信在 IMAP 层面已经**无法恢复**）。
  根因是 `delete_one` 的最后一条回退：MOVE 到回收站失败后，它打 `\Deleted` 再跑
  **`session.expunge()`** —— 那是**整箱 EXPUNGE**，清的是本文件夹里**所有**带 `\Deleted` 的信，
  而且**完全绕过回收站**。QQ 的回收站不叫 `Trash`/`Deleted Messages`，旧代码的候选名字一个都
  不中，所以"删除"在 QQ 上等于永久删。
  改法：**删信路径里不再有任何"就地永久删除"**：① 知道回收站且服务器支持 MOVE ⇒ `UID MOVE` 进去；
  ② 不支持 MOVE ⇒ **先 `UID COPY` 进回收站**（这一步才是"进回收站"的保证），再打 `\Deleted`，
  能 `UID EXPUNGE <uid>`（UIDPLUS，只清这一封）就顺手清掉原件，拿不到 UIDPLUS 就**留着**；
  ③ 连回收站都定位不到 ⇒ **拒绝删除并如实报错**（宁可"没删"，也不做收不回来的删除）。
  配套：列表里**不再列**带 `\Deleted` 的信（②这条路走过时原件还在服务器上，列表里再显示一次
  就像"没删掉"）。
  判据：`email::tests::delete_path_never_does_a_mailbox_wide_expunge`（**源码哨兵**：`delete_one`
  里一旦再出现 `.expunge()` 就红，且必须含 `uid_copy`）—— 这种"服务器配合着把信弄没"的行为本地
  mock 复现不了，只能钉住源码；`pick_trash` 那条 ④（名字全不中）的注释同步改成"拒绝删除"。
  **真账号探针已跑通**（`probe_batch_delete_round_trip_on_a_real_account`，`#[ignore]`，
  用 `zhaizy@qq.com` —— 就是丢信的那个邮箱）：`moved=Ok(1)`、`in_inbox=false`、
  `trash=Some("Deleted Messages")`、**`in_trash=true`**，即"删掉的那封**确实躺在回收站里**"。
  这次跑同时暴露了 QQ 的两个脾气，探针为此改过一轮（不再用 `UID SEARCH` / 整箱 `FETCH 1:*`）：
  · **QQ 的 SEARCH 索引看不见 APPEND 进去的信**（APPEND 回了 `[APPENDUID … 9769]`、
    `UID FETCH 9769` 立刻拿得到，而 `UID SEARCH SUBJECT "shuyo-probe-"` 过 60 秒仍是空）
    ⇒ 改走**序号尾段 FETCH**（`STATUS` 之后拉最后 20 封）按主题认领；
  · **QQ 广告 `MOVE` 与 `UIDPLUS`**（`CAPABILITY` 实测）⇒ 回收站那条路走的就是 `UID MOVE`，
    COPY + `UID EXPUNGE` 也都在支持范围内。
  另外探针现在会先清掉**以前跑挂留下的探针信**（尾段 FETCH + 主题前缀，不靠 SEARCH），
  这次一口气清掉了 9 封遗留。

- **PDF「AI 识别」的浮层写着「OCR 识别结果」，正文还在讲语言包**（2026-09-20 用户截图：
  「ai 识别的弹窗标题和文案不合适吧？」）。`pdf-ocr-popover` 是「OCR 识别本页」（本机 Tesseract）
  与「AI 识别」（视觉大模型）**共用**的浮层，而标题与文案硬编码成 OCR 那一套 ⇒ 点 AI 也写
  「OCR 识别结果」；识别中的正文讲的是"模型随包分发／语言包按需下载"（**打包方式**的内部权衡，
  而且 AI 那条路根本没有语言包）；**AI 失败时更要命**：复用了 OCR 那段话，直接让人去下 30 MB
  语言包，把人带沟里。顶部按钮同理 —— `ocrBusy` 一为真，「OCR 识别本页」就无条件变成「识别中…」，
  点 AI 时是 OCR 那个按钮在替它表态。
  改法：文案抽成纯函数 `src/lib/pdfOcrCopy.ts`（`ocrPopoverTitle` / `ocrPopoverCopy` /
  `ocrBusyButtonLabel`），由「这次是谁跑的」（`OcrMode`，同时进 `PdfPageState`）决定说哪一套；
  正文只放"此刻该知道的"，**排查线索降级成更淡的第二行**（`.pdf-ocr-tip-hint`）。
  判据 `src/lib/pdfOcrCopy.test.ts` **13 条**：AI 那条路的标题与全部状态文案不许出现 OCR／语言包／
  Tesseract；AI 失败必须指向「支持图像的模型」；OCR 失败必须给出"首次联网下语言包（约 30 MB）"这一步
  并与"识别阶段失败"分开说；正文不许出现内部术语（随包分发／按需下载／`VITE_`）。另加 4 条**接线判据**
  （读组件源码）钉住标题确实走 `ocrPopoverTitle(ocrMode, …)`、且旧句子不许回来。
  变异验证（两条都实测红）：忽略 mode ⇒「AI 那条路的标题不许出现 OCR」红；组件退回硬编码 ⇒ 接线判据红。

## [1.91.11] - 2026-09-20

> 国密库级 **P2 落地**（SM3 页 MAC ＋ 库 KDF）＋ 桌面端 AI 权限解封；修掉「AI 设置按钮偏心」「聚合邮箱批量删除删不掉」

### 新增

- **库级国密 P2 落地**（`41c17b99`）：SQLCipher 的 `cipher_hmac_algorithm` / `cipher_kdf_algorithm`
  走 SM3 分支 —— C 层 provider 补丁（`patches/0001-sqlcipher-sm3-provider.patch`，打在 registry 的 `sqlite3.c`）
  ＋ `gm_provider` 运行期接线（**key 之后再设 `cipher_*`**，顺序按实测更正）。
  macOS 上跑出**三段自证全绿**（后端=openssl／补丁在场且**新鲜度靠 `src_sha256` 自证**（比哈希不比时间，
  值见当次门禁输出）／跨对拍 12/12），
  运行期 `gm_provider` 判据 9 passed。**页加密仍是 AES：P3 未做**，两条路（编译期切换／加 algorithm 参数）待拍板。
  ⚠️ **这一段说的是「国密变体构建」**（需显式 `OPENSSL_DIR` ＋ `--features sm-library`）：**本版发布的安装包是默认构建**，
  不含库级国密（未给后端时 `build.rs` 当场失败，不会静默降级出一个「看起来是国密」的库）。
- **国密门禁补齐三格**：`check-crypto-backend` 增加「补丁在不在」（`SHUYONOTE_EXPECT_SM_PATCH`）与**新鲜度**
  （比 `src_sha256`、不比 mtime —— 产物与源码的 mtime 之间没有因果链，治的正是"过期的真标记"）；
  `sm-library-source` 抽成**纯函数库**（CLI 与门禁 import 同一份，不写第三份解析）；
  `gm-version-selfcheck.mjs` 一条命令跑齐三段自证。
- **SM3 夹具生成器 ＋ 构建期那一格**：`sm-library` feature「要么有 SM3 补丁、要么当场失败」，
  不再存在"看起来是国密、其实是默认后端"的中间态。

### 修复

- **AI 助手页眉的齿轮（设置）按钮偏心了**（2026-09-20 用户截图：「设置按钮偏心了」）。
  根因是**类名撞车**：按钮写的是 `ai-header-btn ai-settings`，而设置**弹窗容器**也叫 `.ai-settings`
  （下面那条 `width: min(840px,…); aspect-ratio; border; border-radius; background` 的规则）。
  两者同名，弹窗那条后写、权重又一样 ⇒ 把按钮自己的 `display: grid; place-items: center`
  与 `.ai-header-btn` 的 `border: none` **一起顶掉**：按钮变成 `display:flex; flex-direction:column`，
  图标被丢到左上角（24px 按钮里偏上 3px；窄屏 `min-height:44px` 时偏上 13px），
  还白拿了一圈描边、白底与一个圆形轮廓（`--radius-lg` 在 24px 盒子上被夹成 12px ＝ 正圆）——
  用户截图里那个"偏心"的圆就是这么来的。
  修法：按钮类名改成 `.ai-settings-btn`（弹窗容器保留 `.ai-settings`，两边不再同名），
  组件与样式两处都写了注释说明**不许改回去**。
  判据：`scripts/check-panel-layout.mjs` 加 3 条**几何**断言（真实 Chromium ＋ 真实 App.css）：
  夹具里放与组件同构的页眉（**必须写对类名**，写错这条判据就永远绿），量「图标中心 − 按钮中心」
  的偏移（容差 1px），并钉住按钮实际拿到的 `display:grid` / 圆角 6px / 描边 0。
  变异验证：把夹具与样式改回旧类名跑一遍 = 红（实测偏移 y −13.0px、描边 1px、圆角 16px）；
  改后 `check-panel-layout` 40 通过 / 0 失败。基线 `tests/baseline.json` 的 `check-panel-layout`
  随之 25 → 40（工具本来就在喊"基线只有读数 63%，抬到实际值"），`docs/TESTING.md` 的表同步。
  ⚠️ 这类毛病单测看不见（happy-dom 不做布局，`getBoundingClientRect` 全是 0）、类型检查也看不见。

- **桌面端 AI 调用被权限系统整体拒掉**（用户报「PDF 阅读器 AI 识别出错」，缺陷 #9）：
  `capabilities/default.json` 里只写了字符串 `"http:default"` —— 而 `http` 插件自带的 `default.toml`
  写明它 *"enables all fetch operations but **does not allow explicitly any origins to be fetched**.
  This needs to be manually configured before usage."* ⇒ **作用域为空 = 一个源都不许发**（失败关闭）。
  于是桌面端**所有**走 `coreFetch`（= `@tauri-apps/plugin-http` 那条 native 路）的跨域 AI 调用
  —— 视觉识别 / 对话 / 摘要 / 嵌入 —— 一律被拒；而 Web 版走浏览器 `fetch` 不受影响，
  所以它表现成"只有桌面端 AI 不好使"，且用户只看到一句笼统的「AI 视觉识别失败」。
  修法：给 `http:default` 显式作用域（`https://**` ＋ `http://**`）—— 服务商是**用户自己填的**
  （官方 HTTPS 端点，或局域网/回环上的自建模型服务走 http），固定白名单会把"填自己的地址"这条承诺作废。
  ⚠️ 边界：判据只能证明**配置形状**（作用域存在且覆盖 https/http）＋ 构建期 schema 校验；
  "打包后的桌面端真的能发出去"仍需真机复验。

- **AI 视觉识别失败只说「请确认模型支持图像」**：把具体原因带出来（HTTP 状态／提供方报错原文）。
- **SQLCipher 源码挑选按 mtime 最新 ⇒ 挑到陈旧副本**（假阴性 ＋ 假阳性）：改成 `Cargo.lock` 版本优先
  ＋ 产物交叉核对（mtime 与"这份产物是哪次构建的"之间没有因果链）。
- **`link-search` 在真 Windows 产物上取不到**（裸 `=`／含空格路径／不以 `lib` 结尾）。
- **`search_chunks` 默认值 20 → 10**（对齐注册表）＋ 补下界夹取，默认值只留一处。
- 两条**写死 POSIX 字面量**的断言（Windows 上必红；同族第二次）。
- 一笔引入的 8 条 `never-used` 告警（显式 allow ＋ 更正"零警告"的读数）。

### 其它

- **决策**：macOS **默认不翻 Tongsuo**（维持 CommonCrypto，国密版另发），并写死改判触发条件。
- **文档**：国密交付说明跟上事实（平台矩阵／已取证／未取证／命令区警告）；PDFium 方案收尾；
  `TESTING.md` 已知边界补第四条；窗口类能力口径草案 v1。
- ⚠️ **已知边界（macOS-only，已于当日修复）**：补丁 **v1** 的能力门探测错常量（在没有 SM3 的 provider 上
  连默认的 `PBKDF2-HMAC-SHA512` 也拒 ⇒ `ctx_init` 失败 ⇒ `PRAGMA key` 不认那把钥），会让**打过补丁的 macOS
  默认 CommonCrypto 构建**出现 `security::` 7 passed / 12 failed、`gm_provider::` 2 passed / 7 failed。
  **补丁 v2（dev `f7b32643`）已修**：在真 Apple 后端上做的受控 A/B（打过补丁 vs 原版源码，**都不给 `OPENSSL_DIR`**）
  两臂**逐条相同**（`security::` 19 passed / 0 failed、`gm_provider::` 9 passed / 0 failed）⇒「补丁在场」对该构建
  已是**行为中性**；`scripts/sm-library-build.mjs --revert` 可一键把共享 registry 源码还原成原版
  （撤回后源码 sha256 逐字回到 `ea0bf0b08f688ca5…`、SM3 命中 0）。
  macOS 仍不发布（无 Apple 凭据，政策未变）。

## [1.91.10] - 2026-09-19

> 国密交付收官（库级 ＋ 应用层）＋ 跨库总结接进应用；修掉「附件被误删字节」与「PDF 批注删不掉」

### 新增

- **库级国密（GM）交付收官**：新增 `sm-library` feature —— 库级国密构建**要么显式给后端、要么当场失败**，
  不再存在"看起来是国密、其实是默认后端"的中间态；新增 `check-crypto-backend` 门禁**拿产物说话**
  （默认构建对国密标签是**静默降级**，这条路径此前没有任何判据）；macOS 侧证明**库级换后端可行、
  且旧库写的数据仍可读**（跨后端夹具）；交付说明**按平台分列**（边界声明 / 现状矩阵 / 已取证 vs 未取证
  及归属 / 构建验证命令 / 升级须知）。
- **应用层国密**：SM4-CBC ＋ HMAC-SM3（`--features sm-crypto`），**双读**兼容旧数据，三条读写路径回归；
  KDF **黄金向量**判据 ＋ "拆 key"口径（变异证明：改切片只有它红）。
- **空间级算法标识 ＋「整批拒绝」**（同步 / 空间 / 附件）：算法不匹配时**不再逐条降级**，而是整批拒绝并说明 ——
  堵住附件「**密文当明文**」这种**安静损坏**（比报错危险得多）。
- **跨库总结 P4 接进应用**：map-reduce ＋ **强制回链**（取材条目必须带回链）＋ 夹具判据，
  并附真 SQL / 真模型的本机读数。

### 修复

- **附件「行在字节不在」的根因**（社区帖转入 issue #6）：附件字节是**所有空间共用**的一份内容寻址目录，
  而两条清理命令判断"这个 hash 还有没有人用"的**口径漏了两类行** —— 「清空回收站」只**在当前空间**数引用
  （同一 hash 还被别的空间引用时也判成孤儿），「删除空间」用**内连接 `pages`** 漏掉 `page_id IS NULL`
  （根目录文件）与"页已不在"的历史行。两条最后都走 `remove_file` ⇒ **字节被删、行不删**，
  引用它的那一侧就显示「未下载」，空间没配同步时**永久不可恢复**。改成**跨全部空间、且不 join `pages`**
  的口径，并补上会红的判据（把口径换回 `JOIN pages` 立即红）。
- **「取回附件字节失败」翻成能行动的一句话**：未配同步 / 服务端 404 明确说"服务器上没有这份字节，
  只能从原文件重新导入"，**不再暗示"再点一次"**；只有网络类错误才说可重试。
- **PDF 阅读器：侧栏删掉批注后，阅读区还画着那条勾画**（社区帖转入 issue #8）：侧栏删除只更新了
  父级清单并落库，而每一页的批注是**页内自己持有**的状态、只在换页 / 换文档时重新加载
  ⇒ 阅读区继续按旧快照画（顶部工具栏的计数同理）。改成删完**通知对应页**同步自己的状态，
  复用已被单测覆盖的 `removeAnnotation`，不另写一份过滤逻辑。
- **并发测试互相删目录**：测试临时目录只靠"进程号 + 毫秒"命名，并发下会互相删目录 / 串库 ——
  这是 CI 上 `rust-sm-crypto` 红的**根因**（不是被测代码的问题）。
- **Tongsuo 对拍曾经在静默跳过**：探针只有 8 字节，导致**整段对拍从未真的比过**；现在指名 Tongsuo
  却用不了就**红**，不退化成跳过。

### 其它

- **Windows 本机可以跑 rust 单测了**：`cargo test` 生成的测试 exe **没有应用清单**，加载器因此把
  `comctl32` 绑到旧的 v5 ⇒ 加载期 `0xC0000139 STATUS_ENTRYPOINT_NOT_FOUND`（此前被误判成"本机环境缺件"）。
  新增 `scripts/win-cargo-test.ps1`（构建 → 复制成唯一名副本 → 注入 v6 清单 → 跑副本并**转发退出码**），
  `docs/TESTING.md` 的「已知边界」由"跑不了"改成**症状 / 根因 / 修法**。
  ⚠️ 它只覆盖 lib 目标；`plugins::` 那 34 条要起真宿主进程，整组仍以 Linux（CI / WSL2）为准。
- `check-crypto-backend` 门禁修掉两处**跨平台误判**：认 `CARGO_TARGET_DIR`（目标目录被重定向的机器上，
  旧版会去读仓库里那份错的）、并按平台过滤产物。
- vitest 基线从 746 抬到 **1303**（抬到实际值），并新增「下界太旧」的**提示**（只 `!`、不判红）。

## [1.91.9] - 2026-09-19

### 修复

- **Linux 档"装包里真有 `libpdfium.so`"这条产物级判据，判法改对了** —— 1.91.6 / 1.91.7 / 1.91.8 三连红都卡在这一步，
  而红的是**断言自己**（产物一直是好的）：它要求 AppImage 里那份与 vendor 源 **sha256 一致**，而这**做不到** ——
  linuxdeploy 对 AppDir 里 `usr/lib` 下**每个** ELF 都会**无条件** `patchelf --set-rpath`
  （`linuxdeploy/src/core/appdir.cpp` 的 `deployDependenciesForExistingFiles()`：即使 rpath 已等于目标值也照样执行），
  我们当**资源**带进去的库因此被打上 `RUNPATH=$ORIGIN`。实测（同一个 vendor 文件、同一版 linuxdeploy）：
  vendor 7645184 字节 `f728930966f5…`（无 RUNPATH）↔ 包里 7664592 字节 `eb19d385c398…`
  （+`RUNPATH=$ORIGIN`，`.dynstr` +8 字节），而**动态符号表 783/783、段集合逐名相同、非 RUNPATH 的动态表条目逐条相同**。
  改法：AppImage 档改成**结构比对** —— 动态表除 RUNPATH 外逐条相同、且 RUNPATH 只允许"源没有、包里补 `$ORIGIN`"；
  动态符号表（名字/类型/绑定/大小）多重集相同；**源那份的段一个都不能少**（这条咬 strip）；**不比源小、且不超过源 +256 KiB**
  （这条咬截断 / 插桩 / 换成了另一个库）。deb 档**不变**（deb 是纯 ar+tar，没人动过字节 ⇒ 仍钉 sha256 一致）。
  单测 14 → 30 条。证据：把本机那份 AppDir 真打成 111 MB 的 `.AppImage` 跑完整脚本 ⇒ **通过**（exit 0）；
  把 `strip` 过的库塞回去重打 ⇒ **红**（exit 1，逐条报"少了 `.symtab`/`.strtab`"＋"比源小"）；截断 / 尾部加 1 MB /
  换成 `libz.so.1` 也全红。
  ⚠️ **订正**：1.91.8 里我把这条字节差异诊断成"linuxdeploy 默认 strip 所有 ELF"并加了 `NO_STRIP=1` —— **那是错的**
  （`NO_STRIP` 挡得住 strip，挡不住 patchelf），所以 1.91.8 照旧红。本机**去掉** `NO_STRIP` 重打一次，
  AppDir 里那份仍是 `eb19d385c398…`，与 CI 带 `NO_STRIP` 时**逐字节相同** ⇒ 这条环境变量对本判据没有作用，
  留着只是让"不比源小"更稳（`release.yml` 的注释已按实情改写）。
- **`cargo test` 的 P3 对拍改成"缺库时响亮跳过"**（不再把没取到 PDFium 动态库的机器判红），CI 的 rust job 改成
  **先取库再跑** —— 于是"CI 在 dev 上一直红"的那条也修掉了（那是"判据没错、但环境没准备好"被记成了失败）。

### 新增

- **AI 索引（检索 / 派生层）第一批接线**：派生层的**桌面运输通道**（`derived_apply` / `derived_query`，
  带跨语言夹具契约 `tests/derived-transport-ops.json`）、桌面 `store` 适配器与**桌面路径端到端**
  （索引在桌面真的填进去了）、平台装配 `platform.derivedStores()`（桌面接命令面、Web 接自家 store）、
  以及应用侧**「开始索引」**（触发 ＋ 进度 ＋ 报告）。
  ⚠️ **如实边界**：这是**进行中**的一批（按 a / b,c / 3a / 3 分批提交），两端都接上线且有单测与端到端，
  但**索引质量与召回还没有评测读数** —— 这一版不宣称"检索好用"，只宣称"通路通了、可继续在上面做"。

### 其它

- **更新通道补发**：1.91.6 / 1.91.7 / 1.91.8 都因 Linux 那格缺产物而把通道**停在 1.91.5**
  （不能发一份缺平台的清单，否则那部分用户收不到更新）；本版三平台产物齐了才发。
- 文档门禁 `check-doc-links` 补一条**表形态**判据（「快速导航」左列不许出现文件路径），并修掉被它污染的那几行。

## [1.91.8] - 2026-09-19

### 修复

- **本版没有发布**（Linux job 在"装包确实带上了 libpdfium.so"那一步红、产物没上传 ⇒ 通道仍停在 1.91.5）。
  ⚠️ **2026-09-19 订正**：本条原来写的是"AppImage 里那份 `libpdfium.so` 被 linuxdeploy strip 掉，
  加 `NO_STRIP=1` 即可" —— **诊断是错的**（`NO_STRIP` 挡得住 strip，挡不住 patchelf），所以本版照旧红。
  真因与判法订正见 [1.91.9]：字节差异来自 linuxdeploy 对 AppDir 里每个 ELF **无条件** `patchelf --set-rpath`
  （被打上 `RUNPATH=$ORIGIN`），而**不是** strip —— 实测动态符号 783/783、段集合完全相同。
  （同批还修了这条断言的两处解析 bug：deb 少认 `./` 前缀、AppImage 多算 `squashfs-root` 一段 —— 见 1.91.7。）

## [1.91.7] - 2026-09-19

### 修复

- **把 1.91.6 没能发出去的真正发出去，并修掉"拦住它"的那条假红**。上一版 Linux job 中断、**产物没有上传**
  —— 红的是**它自己的产物断言**，而且是**假红**：
  ① `dpkg-deb` 1.22 的输出**不带 `./` 前缀**（是 `usr/lib/...`），而解析正则写死要求 `(\./...)` ⇒ 一行都匹配不上
  ⇒ 被上层当成"deb 里没有库"；② AppImage 那条把展开目录的 `squashfs-root` 当成了路径的第一段。
  我在 WSL 里从本仓**真打了一个 deb** 逐条核对：`usr/lib/ShuyoNote/libpdfium.so` 在包里、
  位置正是资源目录那一层、解包 sha256 与 vendor 源**一致**（`f728930966f5…`）⇒ **打包配置一直是对的**，
  改的是断言（单测 12 → 14 条）；另加一条防线：**有输出却一条路径都解析不出来 ⇒ 明说"没验过"**，
  不再混进"包里没有库"。修好后在本机真 deb 上跑：`⇒ ✅ 通过`。
  ⇒ 本版起 Linux 的 deb/AppImage 会真的带上 `libpdfium.so`，**1.91.6 那笔"默认引擎切成 PDFium"**
  也才真正到达各平台用户（回滚仍是 `SHUYONOTE_PDF_ENGINE=mupdf`）。

### 其它

- **更新通道一起补发**：上一版因缺 `linux-x86_64` 产物被**暂停在 1.91.5**（不能发一份缺平台的清单，
  否则那部分用户会收不到更新）；本版三平台产物齐了才发。

## [1.91.6] - 2026-09-19

### 变更

- **默认 PDF 引擎由 MuPDF 换成 PDFium**（方案 P5 的切换点）。这是**用户可见的行为变更**，依据：
  P3 对拍在合并态 `23985ef` 上 **硬判据 4/4 ＋目视 4/4**（RGB 逐像素最大差 0–1，阈值 8；超阈像素 **0.000%**），
  且 **未绘制区域语义不一致 = 0.000%**（四个样本全零）⇒ 切引擎对暗色/护眼观感零影响；这批读数有
  **两份独立来源**（Windows 侧 WSL2 与 AMD 侧，同一 commit、数字逐格一致）。
  性能（release 档实测）：A0 大页 3576×5055 由 98.8 ms → **59.0 ms**（PDFium 快约 1.7 倍），小图在亚毫秒–几毫秒内相当。
  **一键回滚**：`SHUYONOTE_PDF_ENGINE=mupdf`（不需要新版、不动数据；`mupdf` 这个值有判据钉住，
  另有一条 `assert_ne!(DEFAULT, Mupdf)` 保证"回滚不是回滚到同一个东西"）。
  ⚠️ **如实边界**：
  ① 对拍样本是**四个自制的**（印刷体 / 旋转页 / 超大页 / 透明底），**中文与扫描件未覆盖**——
     这两类恰是"能显示但不对"的高发区，pdf.js 那条回退兜不住它们；
  ② **Android 装包尚未带库**（无 `jniLibs`）⇒ 安卓端由阅读器既有的回退用 pdf.js 渲染：页面照常可看，
     但**不是 PDFium**，而这件事在界面上不可见（唯一现场是控制台那行
     `native page render failed, falling back to pdf.js`）；
  ③ macOS 的真出包/公证读数、以及"装一次、开一个 PDF"的真机人工项仍缺。

### 修复

- **Linux 装包没有带上 PDFium 运行时库**（与 Windows 那笔同类）：新增 `library_dir()` 的 Tauri `resource_dir()`
  探测（Linux 的 `resource_dir` **不等于** exe 目录）+ 平台专用 `src-tauri/tauri.linux.conf.json`；
  `release.yml` 的 Linux 档打包前现拉库、打包后对**产物**断言（`scripts/check-linux-bundle.mjs`）。
  ⚠️ **同日更正（2026-09-19，两轮）**：
  ① 本版**没有发出 Linux 产物** —— CI 的 Linux job 因**它自己的产物断言**失败而没上传 artifact，
  所以通道也被我停在了 1.91.5（缺 `linux-x86_64` 的清单不能发）。
  ② 但**根因不是打包**：我在 WSL 里从本仓真打了一个 deb 逐条核对 ——
  `usr/lib/ShuyoNote/libpdfium.so` 在包里、位置正是资源目录那一层、解包后 sha256 与 vendor 源**一致**
  （`f728930966f5…`）⇒ **打包配置是对的**；两条红都能追到断言自己的解析 bug：
  deb 那条的正则写死要求 `./` 前缀（而 `dpkg-deb` 1.22 输出不带），AppImage 那条把展开目录的
  `squashfs-root` 当成了路径的第一段。**改的是断言**（见 `scripts/check-linux-bundle.mjs`，
  单测 12 → 14 条，并加了「有输出却解析不出路径 ⇒ 明说没验过，别当成包里没有」的防线）。
  修好后在本机真 deb 上跑：`libpdfium.so：deb usr/lib/ShuyoNote/libpdfium.so（f728930966f5…）⇒ ✅ 通过`
  ⇒ 随下一版正常发出。

## [1.91.5] - 2026-09-19

### 安全

- **发布自检脚本会把 GitHub token 打进日志**（2026-09-16 发 1.91.3 时当场踩到）。
  `scripts/check-release-state.mjs` 用 `execFileSync("curl.exe", ["-H", "Authorization: Bearer ghp_…"])`
  取 Release 信息，curl 一失败，Node 抛出的 message 里**带着整条 argv**，那句
  `ok(false, …e.message…)` 就把 token 原样打进了终端（在 CI 上就是公开日志）。
  修法：新增 `scripts/lib/redact.mjs`（`redactSecrets`，覆盖 `Bearer …`、`ghp_/gho_/ghs_/ghu_/ghr_`、
  `github_pat_`、`token=/access_token=/private_token=`、URL 里的 `user:pass@`），
  打外部命令错误前一律先过它；`scripts/lib/redact.test.mjs` 六条判据（含那次泄漏的**原样错误串**，
  以及"正常日志不许被抹花"）。`scripts/release.mjs` 的 gitcode 请求错误只带状态码与 URL，
  并在注释里写明"不要把 headers 塞进 message"的理由。
  ⚠️ **已经在日志里露过的那把 token 要轮换**——抹的是以后，抹不掉已经写出去的那次。

### 修复

- **聚合邮箱的「批量删除」在阿里云企业邮上一封都删不掉，界面却说删掉了**（2026-09-20 用户报障：
  「聚合邮箱的邮件批量删除以后，重新拉取后，依然出现？」）。根因三层，都在 `email.rs` 那一小段里：
  ① IMAP 协议里非 ASCII 的 mailbox 名**必须**按 modified UTF-7 编码（RFC 3501 §5.1.3），旧代码把
  `垃圾箱` / `已删除` **原文**发出去 —— 阿里云企业邮收到非法字节流后**当场废掉那条连接**（不回任何响应），
  于是"逐个候选名 `UID MOVE`"把连接赔在第 5 个候选名上，后面的回退 `\Deleted` + EXPUNGE 全落在一条
  死连接上；② 回收站该**问服务器**（`LIST` 的 `\Trash` 特殊用途标记 / 常见叫法），而不是猜名字 ——
  它的回收站叫「已删除邮件」（协议名 `&XfJSIJZkkK5O9g-`，2026-09-20 现场抓的），原来那五个候选名一个都不对；
  ③ `uid_store(...).await.is_ok()` 只证明"命令写进了 socket"，**连接已经断了也返回 Ok** ⇒ `moved` 是假计数，
  界面拿这个假计数当成功、把行删掉，一刷新全回来。
  修法：新增 `imap_utf7_encode`（+`pick_trash`/`resolve_trash`：先认 `\Trash` 标记，再按常见叫法，
  中文名按编码后比），删除统一走 `delete_one`（能 MOVE 就 MOVE 进回收站，否则 `\Deleted` + **UID EXPUNGE**），
  **每一步都把响应流读到底**并区分错误：连接类 ⇒ 重开连接补一次，服务器拒绝 ⇒ 如实失败；
  一封都没删掉时后端返回 `Err` 而不是 `Ok(0)`；界面只在**真删掉**的封数等于选中数时才把行拿掉，
  否则重新拉取真相并报出「只删除成功 X/Y 封」。
  判据：`email.rs` 两条纯函数用例（UTF-7 的期望值就是**阿里云 `LIST` 真回给我们的协议名**；
  「发到线上的 mailbox 名必须全是 ASCII」正是这次事故的哨兵）+ `pick_trash` 四态用例；
  `EmailPanel.test.ts` 两条（`moved=0` ⇒ 两行都还在列表里且给出失败提示；`moved=2` ⇒ 两行才拿掉）。
  另附 `#[ignore]` 的**真账号探针**（`probe_batch_delete_round_trip_on_a_real_account`）：修前 `moved=0`
  且邮件仍在 INBOX，修后 `moved=1` 且消失 —— 这种"服务器把连接废掉"的失败方式，本地 mock 复现不了。
- **文件管理「类型」列的「文件」被拆成「文/件」**（2026-09-19 用户截图报告；**上一条并没有解决它**）。
  上一条给表格设了 `min-width` 兜底，那只保证"表格不缩到下限以下"——表格被内容撑到 min-content 时，
  列宽怎么分是另一回事：`.fm-name-col` 有 `min-width`、`.fm-size-col` 与两个日期列都有 `nowrap`，
  **只有「类型」列没有**，于是所有缺口都压给它；而 CJK 的 min-content 只有一个字宽 ⇒ 一字一行。
  触发条件是"表格 min-content 超过下限"，**不是**"窗口特别窄"：真实应用里注入长不可断文件名后，
  窗口 1100 就已经是 2 行（用户数据里那行 `bookmark-<32 位十六进制>` 就是这样的名字）。
  修法：`.fm-kind-col` 加 `white-space: nowrap` —— 缺口再也压不动它，表格要么放得下、要么横向滚。
  判据：`scripts/check-panel-layout.mjs` 的夹具改用**长不可断文件名**制造缺口，并新增
  「缺口必须真的落到列宽上」的前置条件。旧夹具只有短名字，那点溢出被横滚吸收，
  这条判据一直是**假绿**——所以这次把"量它的场景也要 assert"补上了。
  另外把「类型列宽 ≥ 某数字」改成判**性质**（字有没有被夹掉）：那个数字是照旧假夹具校准的，
  缺口一出现就误报。变异验证：去掉 `nowrap` ⇒ 「类型」2 行 + 声明变 `normal`（两红）；
  把夹具长名字改短 ⇒ 前置条件红（假绿那条路被钉住）。

- **文件管理：窄窗口的默认视图改成卡片**（2026-09-19，承接下面那条"压字"）。
  上一条解决了"压字"，但表格在窄窗口里仍要靠横向滚动才读得全；而文件管理本来就有卡片视图，
  卡片列数本来就跟宽度走（`repeat(auto-fill, minmax(gridSize, 1fr))`）——
  所以只需让窄窗口**默认**落到卡片，不必把 `<table>` 再双份渲染成卡片
  （两种做法的利弊与工作量对比见当天的分析：便宜约一个数量级）。
  策略收在 `src/lib/fileManagerView.ts`（纯函数）：**用户显式选过就永远听他的**；没选过才看容器宽，
  ≥ 表格 `min-width` 用表格，否则卡片；量不到宽度保持既有默认表格。
  组件用 `useLayoutEffect` 在**首次绘制之前**量根容器自身宽度
  （App.tsx 里有 7 个 `.main`，靠选择器猜容器是错的，所以用 ref 量自己），
  只自动决定一次，且**绝不写回 `localStorage`** —— 写一次就会把用户永久钉在卡片视图。
  判据在 `src/lib/fileManagerView.test.ts`：策略矩阵 + 「断点常量与 `App.css` 里
  `.file-manager-table` 的 `min-width` 逐字一致」防漂移 + 接线形状。
  四条接线变异（删 ref / 绕过策略硬编码 / 去掉"只决定一次"闸门 / 退化成视口宽）逐一实测均红。
  诚实边界：接线那部分是**读源码的形状保护**，不是端到端（本仓没有组件渲染基建，
  无 testing-library、无 `.test.tsx`）；`tsc --noEmit` 0 错。

- **Web 版（浏览器 / WebView 外壳）里「改名」会把正文清空**（2026-09-18 读代码时发现，顺手修）。
  `platform/web.ts` 的 `save_page` 用 `str(args.content_json ?? "")` 取内容 ⇒ 只传标题的保存
  （`store/notes.ts` 与 `FileManagerView.tsx` 的 `savePage({ id, title })`）会把 `content_json` /
  `content_text` **清成空串**，而且带着 `dirty = 1` **推到服务端**（别的设备上正文也跟着没了）；
  桌面侧一直是保留正文的（`args.content_json.unwrap_or(cur_json)`）。
  修法：把这条语义收进「文档内容」那一层 —— `src/lib/docContent.ts::resolveSaveContent`，
  与桌面同语义（**只覆盖调用方真的带了的字段**；`null` / 数字 / 对象一律按"没带"处理），
  Web 的保存路径改走它。判据：`src/lib/docContent.test.ts` 14 条（含"只传标题 ⇒ 正文一个字都不动"、
  `write` 写 `dirty = 1` 但**不动** `sync_seq`、LWW 5 条与 Rust 侧 `doc_content.rs` 逐条对应）。

- **导出 HTML / PDF 时图片与网址书签是空的**（2026-09-17 用户实测报告）。**两个独立缺陷**：
  ① 导出只抄节点里存下的 `src` —— 桌面端它是应用专有协议 `attachment://localhost/…`、Web 端是
  裸文件路径；编辑期能显示靠的是渲染时另外解析（`MediaResolver`：`hash` → blobStore → blob URL），
  而 `exportDOM` 没有这一步 ⇒ 另存的 `.html` 与打印出的 PDF 里图片都是空白；
  ② 打印是 `doc.write(html) → print()` 一路同步，**图片还没解码就打了快照**，另加 1.2 秒就撤 iframe
  （WebView 的打印对话框是异步的，太早撤会把没渲染完的内容一起带走）。
  修法：媒体节点（图片/视频/书签缩略图）在 `exportDOM` 里留下 `data-export-hash` 线索，新增
  `src/lib/exportInline.ts` 统一在生成 HTML 之后读字节（`api.readAttachmentBytes`）**内联成 `data:` URL**
  （超过 8MB 的不内联并如实回报）；`printHTML` 打印前等 `img` 解码与 `fonts.ready`（每张各带超时兜底）；
  网址书签的 `exportDOM` 从「只输出一串 URL」改成输出**真正的卡片**（标题/摘要/站点/链接/缩略图），
  `BASE_CSS` 自带卡片样式（导出件是独立文档，拿不到应用 CSS）。
  判据：`src/lib/exportInline.test.ts`（9 条）+ `src/editor/nodes/exportDom.test.ts`（4 条，用真节点跑
  `$generateHtmlFromNodes`），并做过**变异验证**——把「留线索」那一行删掉，恰好两条断言变红。

- **文件管理里附件的「创建时间 / 上次修改时间」永远是「—」**（2026-09-19 用户截图报告）：
  表格有这两列，但**附件行**的两个值在 `FileManagerView.tsx` 里是**写死的 `"—"`**
  —— 而 DB 里 `attachments.created_at` 一直有（`INTEGER NOT NULL`），只是**从没进过 payload**。
  修法：后端新增 `models::AttachmentRow`（用 `#[serde(flatten)]` 包住 `AttachmentMeta`，线上形状
  **向后兼容**、只是多两个字段），`list_page_attachments` 把 `created_at` 选出来，并顺带给出**本地文件
  mtime**；前端 `AttachmentMeta` 加两个**可选**字段，两列改成
  `created: fmtDate(created_at)` / `updated: fmtDate(mtime ?? 0)`。
  ⚠️ 表里**没有 `updated_at`**，所以「上次修改时间」只能是**本地副本**的修改时间：**未下载的行如实显示「—」**，
  **不拿 `created_at` 冒充**（`fmtDate(0)` ⇒ "—"）。这是刻意的 —— 截图里那个文件正是「未下载」。
  判据：`attachments.rs::attachment_row_tests`（未下载 ⇒ `mtime=0` 且 `created_at` 照旧带出；
  路径是目录/不存在 ⇒ `0`；本地有文件 ⇒ `mtime>0`）。**Rust 测试本机跑不了**（`0xC0000139`，本仓纪律）
  ⇒ 只声明"编得过"（`cargo check --all-targets`），行为正确性交能跑测试的两台按被验 commit 复核。

- **文件管理在窄窗口下"压字"**（2026-09-19 用户截图报告）：标题被拆成「文件管/理」、
  按钮被拆成「新建文件/夹」、**「类型」格里的「文件」被压成一字一行**。根因是这套布局**完全没有响应式规则**：
  `.file-manager-head` / `.file-manager-actions` / `.file-manager-toolbar` 都是不换行的 flex，
  表格 `width:100%` 又没有列宽下限 ⇒ 窄窗口下先把按钮/标题挤断行，再把表格列挤到比内容还窄。
  修法：① `head`/`actions`/`toolbar` 加 `flex-wrap`（装不下就**整块换行**，不压字），
  标题与按钮 `white-space: nowrap`；② 表格容器 `overflow: auto` + 表格 `min-width: 780px`
  ⇒ 装不下就**横向滚动**，而不是把列挤扁；③ `@media (max-width: 900px)` 收紧边距与标题字号
  （830px 窗口里可用宽度 798 ≥ 780，**不用横滚就放得下**）。
  判据：`scripts/check-panel-layout.mjs` 新增「文件管理」一段，在 **560px**（真会挤）、<!-- 豁免：560px 是断点宽度，不是门禁断言数 -->
  830px（用户那个窗口）、1280px（宽屏）三档用真实 Chromium 量几何 —— 标题/按钮/「类型」格的**行盒数**、
  「类型」列宽、表格宽、页面横向溢出。**变异验证**：去掉 `min-width` ⇒ 「类型」列 2 行 + 列宽 44px +
  表格 661px（三条红）；去掉 head/actions 的 `flex-wrap` ⇒ 标题 4 行（红）；只去掉按钮的 `nowrap` ⇒ 仍绿
  （那行是冗余保险，已在门禁注释里写明，不当成"验过的东西"）。

- **聚合收件箱的文件夹名显示成乱码**（2026-09-19 用户截图报告）：下拉里四项是
  `&V4NXpPcuTvY-` / `&XfJSIJZkkK5O9g-` / `&XfJT0ZAB-` / `&g0l6Pw-`，而第五项「收件箱」正常。
  根因：IMAP 协议里**非 ASCII 的 mailbox 名只能用 modified UTF-7 传**（`&` + base64(UTF-16BE) + `-`，
  base64 字母表用 `,` 代 `/`），而 `folderDisplay()` 那张 `FOLDER_ZH` 表只认 ASCII 名（inbox/sent/drafts…）
  ⇒ 中文邮箱的 UTF-7 名匹配不上、原样漏到界面上；「收件箱」正常只是因为它在协议层就叫 `INBOX`。
  修法：新增 `src/lib/imapUtf7.ts` 的 `decodeImapUtf7()`（手写 base64→UTF-16BE；坏数据一律原样返回，
  渲染路径不抛；`&-` 按 RFC 解成字面量 `&`），`folderDisplay()` 改成"先解码、再查表、查不到显示解码名"。
  **只动显示**：回给后端的仍是原始名（`SELECT` 要的就是协议层名字）。
  判据：`src/lib/imapUtf7.test.ts` 5 条 —— 截图里那四个串 + RFC 3501 §5.1.3 的两个官方例子
  （`&ZeVnLIqe-`→日本語、`~peter/mail/&U,BTFw-/&ZeVnLIqe-`→`~peter/mail/台北/日本語`）+ ASCII/空串原样 +
  `&-` 字面量 + 四种坏数据原样；期望值用独立实现（Python base64 + utf-16-be）反推并 round-trip 校验过。
  **变异验证**：去掉解码器里 `,`→`/` 那一行 ⇒ RFC 那条立刻变红，按字节还原后 5/5 复绿。

- **Windows 装包里根本没有 PDFium 运行时库**（2026-09-18，P4 打包收尾时发现）。`tauri.conf.json` 的
  `bundle.resources` 一直是空的 ⇒ 装包只含 `shuyonote.exe`（对 09-16 出的 1.91.3 装包 `7z l` 实测：
  7 个文件、`pdfium.dll` 命中 **0**），而 PDFium 走 `libloading` **在运行时**加载这个库 ⇒ 真机上
  `SHUYONOTE_PDF_ENGINE=pdfium` 只会报「找不到 PDFium 动态库」。修法：新增
  `src-tauri/tauri.windows.conf.json`，把 `vendor/pdfium/win-x64/bin/pdfium.dll` 映射成**装包根目录**的
  `pdfium.dll`——Windows 上 Tauri 的 `resource_dir` 就等于 exe 所在目录，`pdfium_native::library_dir()`
  正是从那里找（`tauri-build` 的 `copy_resources` 还会在**构建期**就把它拷到 exe 同级）。
  判据（产物级、可比对）：同版本 1.91.3 的装包 `7z l` 由 7 个文件变 8 个、多出 `pdfium.dll`，
  从装包里**解出来的** dll 与 `vendor/` 源文件 **sha256 一致**
  （`79D4676B656CFB1ABCEA88F9ADE3B4B0826C5200382DB5F4EC72A636C598C118`）。
  配套：`release.yml` 的 Windows 档打包前现拉这个库（二进制不入库），打包后用 `7z` 对**产物**断言
  装包里真有 dll（把 09-16 那个没 dll 的装包换进去，这条断言当场红——已实测）；
  `pnpm check:win-build-env` 增加这条硬前置（源文件缺失时构建直接报 `resource path … doesn't exist`）。
  Linux/macOS 的同类打包（Linux 的 `resource_dir` 不是 exe 目录、macOS 的 `.app/Contents/Frameworks`）
  仍在 P4 交接单里，**本机做不了、未做**。

## [1.91.3] - 2026-09-16

> 开着加密重启不再崩溃；口令锁 UX 补齐（忘记口令的说法、立即锁定立刻切屏）

### 新增

- **发布清单的端到端门禁**（`scripts/release-manifest.test.mjs`）：真跑一遍 `release.mjs --dry-run`
  （合成产物、不联网、跑完即清），断言写出来的 `latest.json` 里 **darwin 两个键都指向 `.app.tar.gz`**、
  dmg 不进清单、每项 signature 非空；三条路径各一条用例（universal / 只出 aarch64 /
  有 dmg 却没 `.app.tar.gz` 时必须非零退出）。**为什么补**：那两条 macOS 规则（清单指向 `.app.tar.gz`、
  universal 占两个键）各自都有单元测试，但「规则 → 真清单」这最后一段路没人验——
  2026-09-16 那条 bug 就活在这道缝里。变异验证：dmg 提前 ⇒ 红；universal 只占一键 ⇒ 红。

- **三端同步合练脚本**（`scripts/sync-3way.mjs`）：三个设备（mac/windows/amd）各自的变更都进空间、
  任一视角全量拉取都看得见三份、后加入的设备一次拉取补齐历史、重推 `(device_id, device_seq)` 幂等、
  同页并发写服务端保留两条（合并判定在客户端，脚本里如实注明「这条只证明服务端事实」）。
  本机实跑 12/12 全过。

- **macOS 打包有了每次 push 的自检**：`.github/workflows/macos.yml` 在 `macos-latest` 上打一个
  **未签名**的 `.app + .dmg`（不碰任何密钥、不发布、不挂 tag），再用新增的
  `scripts/check-macos-bundle.mjs`（`pnpm check:macos-bundle`）断言四件事——
  `CFBundleIdentifier` 与 `tauri.conf.json` 一致、版本号与 `package.json` 一致、
  **`CFBundleURLTypes` 里注册了 `shuyonote` 深链**（本机还会真的去问 LaunchServices 认领了哪些 scheme）、
  以及 dmg 是本版本的那一个。这几条错了打包**不会报错**，只会在用户端以"身份变了 / 版本号不对 /
  点链接没反应"的形式晚很久才暴露。
  脚本自己踩过一次坑并留了回归用例：产物 plist 里 `CFBundleURLTypes` 是**数组套数组**，
  按"先匹配外层再找内层"的写法会停在**内层** `</array>` 上、把"注册好了"误报成"没注册"。
  11 条单测（做过变异验证）。

- **跨机器多端同步会合测试（Windows ⇄ Mac，服务器在 Mac）已实测通过**（2026-09-15）：
  新增 `scripts/sync-multidevice.mjs`（两端各跑一次、无需约定先后：写标记 → 等对方的页 →
  **互改对方的页**再等回改 ⇒ 验的是"就地更新也双向到达"，不只是"新页能看见"）+ 手册
  [sync-multidevice-test.md](docs/sync-multidevice-test.md)（含跨网段的 SSH 隧道方案与四种失败原因）。
  实测（账号制：各自注册、Windows 建空间并把 Mac 加成 `editor`，**无任何密钥跨机器传递**）：
  两端各 `pass: 6 / fail: 0`、`peerSeen`/`bidirectional` 均 `true`；顺带确认两台机器在同一网段
  （局域网直连与公网隧道**两条都通**）。仍未做：**真客户端 GUI 那一步没人点**（Mac 侧无 GUI 自动化），
  已如实记进服务端仓 `SESSION_CONTINUE.md` §13.4。

### 修复


- **`fetch-pdfium.mjs` 在 macOS/Linux 上把包内路径写成了反斜杠**：脚本用了
  `join(outDir, spec.lib.replace(/\//g, "\\"))`，把包内的 POSIX 路径（`lib/libpdfium.dylib`）
  的斜杠换成反斜杠。Windows 上恰好是对的，POSIX 上得到 `…/mac-univ/lib\libpdfium.dylib`
  ⇒ `existsSync` 恒假 ⇒ 收尾打印「完成：…（**0 字节**）」（真实 15,219,824 字节），
  `--check` 更会直接报「缺少 … 先跑一次 fetch」，把已经就位的环境判成没装。
  改为 `join(outDir, spec.lib)`（`node:path` 自己按平台处理分隔符）；新增
  `scripts/fetch-pdfium.test.mjs`（源码级禁令 + 本机已取过时 `--check` 必须认得出来、
  报出的字节数与磁盘一致）；变异验证：改回反斜杠写法 ⇒ 2 条红。

- **`Android (build)` 连续两次红在 `Setup Android SDK`（不是我们的代码）**：2026-09-15 起
  `android-actions/setup-android@v3` 在 Google 侧改包后**必失败**——上游 issue #537（当天停止提供
  `sdkmanager` 的 `tools` 包 ⇒ `Failed to find package 'tools'`）与 #536（commandlinetools 下载 URL
  变更 ⇒ 直接 404）。它挂在这一步时后面十几步**全部 skip**，看起来像"我们的代码坏了"；
  判据是"同一 workflow 上一个提交还是绿的 + 时间点与上游 issue 吻合"。
  改法：**不再用这个 action**，直接用 ubuntu runner 镜像自带的 SDK（`ANDROID_HOME` / `ANDROID_SDK_ROOT`
  由镜像设好，见 actions/runner-images 的 Ubuntu2404-Readme），并加三条断言——SDK 根存在、
  `sdkmanager` 找得到（`latest` 与版本号目录都认）、否则**明确报错并列出目录**。
  `release.yml` 的 Android job 同改：不改的话下一次发版出不了 APK，而 `release.mjs` 缺 APK 会硬失败。
  本机用假 SDK 树验过四种输入：只有 `latest` ✓ / 只有版本号目录 `16.0` ✓ / 完全没有 → 明确失败 ✓ /
  连环境变量都没有 → 明确失败 ✓。

- **macOS 更新通道会指向 dmg ⇒「能下载、装不上」**（发 macOS 版之前必须先修的这条）。
  依据：`tauri-plugin-updater` 2.10.1 的 macOS `install_inner()` 直接 `GzDecoder` + `tar::Archive`
  解包 `.app.tar.gz`（docstring 也写明期望 `[AppName]_[version]_x64.app.tar.gz`），
  给它 dmg（连 gzip 都不是）会解包失败；而 `tauri-bundler` 生成的正是
  `ShuyoNote.app.tar.gz`（**不带版本号、不带架构**）。
  改动：`scripts/lib/releaseArtifacts.mjs` 收 `.app.tar.gz`（`bundle/macos/` 一并遍历）、
  `MANIFEST_PREFERENCE` 把 `app.tar.gz` 排在 `dmg` 之前（dmg 照发，只用于人工下载安装）、
  架构从同批次 dmg 推（推不出来就报错、不猜）、**有 dmg 却没有 `.app.tar.gz` 时硬失败**。
  测试见 `scripts/lib/releaseArtifacts.test.mjs` 的「macOS 更新通道」一组（已做变异验证）；
  拿到证书后的操作步骤见 [docs/macos-updater.md](docs/macos-updater.md) §二。

- **口令锁的「解锁 / 锁定 UX + 忘记口令」补齐（E2）**，并修掉它盖住的那个**必崩路径**。
  两者是同一次动作，因为**不修那个崩溃，这块屏根本到不了用户眼前**：

  - **修掉「开着加密重启 = 崩溃屏」**（真事故，本轮发现）。`App` 里的锁定闸门原先是一句
    **早退**，而它排在七八个 hooks **之前**：首帧状态未知（`enc === null`）不算锁定、这一帧跑了
    全部 hooks；状态回来后的第二帧早退，只跑其中一部分 ⇒ React 抛
    `Rendered fewer hooks than expected`，被根部 `ErrorBoundary` 接住，用户看到的是**崩溃屏**。
    也就是说 **E1 那道锁定屏在这条最常见的路径上一次都没出现过**（真机只验了设置页里的开关，
    没验过"重启"，所以一直没暴露）。现在闸门与外壳**拆成两个组件**：`App` 自己只有一个 hook、
    分支只决定渲染哪个组件；锁定态下读库的外壳**根本不挂载**（比"挂起来再挡住"更干净）。
  - **状态只有一份**：新增 `src/lib/vault.ts`（`enabled`/`locked`/`ready` + 订阅 + 五个动作）
    与 `src/hooks/useVault.ts`。此前 App 和设置页各自持有一个 `useState` 副本，于是
    **在设置页点「立即锁定」界面不会切屏**，用户继续看着已经读不出来的内容、同步被拒却不知道
    为什么。现在锁定立刻切到锁定屏，解锁后外壳全新挂载、重新读一遍页面。
  - **锁定屏给忘记口令的人一条诚实的出路**：连错 3 次自动摊开「忘记口令？」，内容照代码写实——
    **没有找回流程**；**同步到服务器的那份也打不开**（内核里同步载荷用的就是这把会话密钥，
    `security::key_if_enabled`）；**唯一可能是"开启加密之前"导出的明文备份**；没有那样的备份
    就永久取不回。同时给了「显示/隐藏」口令、输错即清空并回焦、错误计数。
  - **开启加密多一道硬确认**：必须勾选「我已保管好口令，并知道丢了找不回」才能点开启
    （全应用里唯一"丢了就真没了"的操作），并提示若想留后路要**在开启加密之前**导出备份
    （开启后导出的备份同样是密文，一样要口令）。
  - **测试与变异验证**：`src/vaultGate.test.ts`（7 例，直接渲染真 `App`，断言锁定启动得到
    锁定屏、外壳不挂载、**没有任何 hooks 顺序报错**；另有运行中锁定、解锁、失败不改状态、
    问不到内核按未开启兜底）与 `src/components/lockScreen.test.ts`（6 例）。两条都做过变异：
    把 `App.tsx` 换回旧版 ⇒ 7 例里 **5 例红**、并复现出那条 `Rendered fewer hooks`；
    把"错 3 次自动摊开"和"输错清空"分别拿掉 ⇒ 恰好对应用例红。
  - **顺手把它变成门禁**（同一类错这是第二次：1.85.1 那次是命令面板白屏）：
    `scripts/check-hook-order.mjs`（`pnpm check:hook-order`，自测 `--self-test`）扫全部
    `.ts/.tsx`，报"同一个函数里 `return` 之后还有 hooks"。带自测——**两次真事故的原始写法必须判红**、
    三种正确写法必须放过；另做交叉验证——同一份 `App.tsx`，修复后 0 处、修复前 1 处。
    它**不是语法树**（本仓 TypeScript 7 是原生编译器、没有 JS API，也没有可用的解析器依赖），
    是按 token + 花括号层级的启发式，边界写在脚本头注里；"hooks 放在条件里"那一种本门禁不查。
    已接进 `pnpm build`。
  - **仍未做（如实记）**：真机复验。以上都是渲染层判据（真 `App` + 真状态中枢），
    **没有**在真机上跑一遍"开启加密 → 重启 → 解锁"（Android 上还要覆盖 SQLCipher 重开库）。
    这一版（1.91.3）是**第一个带上这个修复的安装包**：修好的代码此前只在 `dev`，
    2026-09-16 随 `merge: dev 合入 main`（`62bc733`）进 `main` 后打了 `v1.91.3`；
    **已发布的 1.91.0 / 1.91.1 / 1.91.2 里这条崩溃路径仍然存在**（三个 tag 逐个查过那句早退都在）。

- **macOS universal 包会让 Apple Silicon 收不到更新**（2026-09-15 发现；macOS 版尚未启用，
  属于"一启用就会踩"的坑；修复随这一版走）。
  `platformKeyFor` 只按 `aarch64|arm64` 判断 dmg 归哪个平台键，于是
  `…_universal.dmg`（`tauri build --target universal-apple-darwin` 的产物）被归到
  **`darwin-x86_64` 一个键**，清单里就没有 `darwin-aarch64` ⇒ 更新器按平台键找不到条目，
  表现为"检查更新什么都不发生"、**且不报任何错**。
  修法：新增 `platformKeysFor()`（返回**全部**键），universal dmg 同时占 `darwin-aarch64`
  与 `darwin-x86_64`；`manifestPicks` 改用它归组；`platformKeyFor` 保持旧语义（取主键）。
  判据：`scripts/lib/releaseArtifacts.test.mjs` 新增 dmg 三种情形 + `manifestPicks` 两个用例
  ——**此前这个文件里一个 dmg 用例都没有**（macOS 通道等于没判据）；
  变异自证：把 `manifestPicks` 改回按主键归组 ⇒ 新用例红。
  见 [macos-updater.md](docs/macos-updater.md) 五。

## [1.91.2] - 2026-09-15

> 修「设置里加了邮箱账号、聚合邮箱不及时更新」；并把发版工具链补齐（打 tag 前前置检查 / 一条命令取产物 / 验 APK 产物 / 发布后自检 / 两条 Android 流水线的步骤一致性门禁）。

### 新增
- **`scripts/release-preflight.mjs`（打 tag 前的前置检查）**（2026-09-15）：`pnpm release:preflight`。
  一次查六件事：① 在 `main` 上且已跟踪文件没有未提交改动（未跟踪文件只提醒）；
  ② 版本号六处互相一致；③ CHANGELOG 有 `## [<版本>]` 段、`[Unreleased]` 仍在、结构校验通过；
  ④ tag `v<版本>` 本地与**两个远端**都没有（复用已发布 tag ⇒ 资产覆盖 ⇒「旧件冒充新件」）；
  ⑤ **`origin/dev` 已是 `main` 的祖先**——runbook ④ 的硬前提，2026-09-15 发 1.91.0 时就卡在这
  （推到一半才发现 dev 还有 3 个提交没进来）；⑥ 两个远端都可达。
  远端命令**先按环境跑、失败再显式绕开代理重试**并报出走哪条路（这台机器的 `HTTP(S)_PROXY`
  指向本地 127.0.0.1:7897，那代理不一定开着，报错看着像"远端不可达"）。
  离线可 `--skip-remote`；`--version` 可预演还没 bump 的版本。见 [RELEASING.md](docs/RELEASING.md) ④。

- **`scripts/fetch-release-artifacts.mjs`（取 CI 产物并落位，一条命令）**（2026-09-15）：
  `pnpm fetch:release-artifacts --tag v1.91.1 --stage`（或 `--run <id>`）。它从 Release 流水线
  的 artifact 里把 `bundle-*` 与 `android-release-apk` 取回来、**按 API 给的 digest 校验整包
  sha256**、零依赖解包，并按 `release.mjs` 期望的目录落位（`--stage`）。取到 APK 后**立刻**
  跑 `check-apk-contents.mjs` 验字节。实现上用 Node 自己走完：分片并行（GitHub 单连接实测
  ~40KB/s）+ 断点续传（中断重跑接着下）+ 解包复用 `scripts/lib/zip.mjs`。
  为什么要有它：这一步原先全手工，2026-09-15 发 1.91.1 时踩了三个坑（连接太慢超时、分片断了
  要重下、拼装辅助 `.ps1` 因无 BOM 的 UTF-8 中文在 PowerShell 5.1 里解析失败）。
  见 [RELEASING.md](docs/RELEASING.md) ⑤。

- **`scripts/lib/zip.mjs`（零依赖 ZIP 读取）**（2026-09-15）：`listZipEntries` / `readZipEntry` /
  `extractZip`。自己读中央目录（EOCD 回扫 + 固定头解析），用 Node 自带 `zlib.inflateRawSync`
  解 deflate；不支持 ZIP64 时**明确报错**而不是给错数据。给 `check-apk-contents` 与
  `fetch-release-artifacts` 共用（同一份实现，别再抄第二份）。

- **`scripts/check-apk-contents.mjs`（验 APK 产物，一条命令，零依赖）**（2026-09-15）：
  `pnpm check:apk <apk 文件>`。翻 APK 字节验五件事——dex 里有 `ShuyoFsPlugin` /
  `__SHUYONOTE_INSETS__` / `__SHUYONOTE_BACK__` / `installApk`（每条对应一个真实能力，
  缺第一个就是 **v1.91.0 那种装上闪退**）、ABI 恰好 arm64-v8a、含 apksigner 签名块。
  自己读 ZIP 中央目录（Node 自带 zlib），不指望 `unzip`/`strings` 在不在，Windows/Linux/CI 一致。
  CI 的 `release.yml` 现在**调用同一个脚本**（单一事实来源），本地也能拿它验 CI artifact 与
  **线上那一份**。变异自证：1.91.0 的坏发版件 ⇒ **4 项红**逐条点名；1.91.1 的好包 ⇒ 7 项全绿。
  见 [RELEASING.md](docs/RELEASING.md) §9.1。

- **`scripts/check-release-state.mjs`（发布后自检，一条命令）**（2026-09-15）：`pnpm check:release-state`。
  一次核对：通道版本 = 仓库版本；每个平台键的 url 是绝对 https 且 signature 非空
  （android 必须是 `sha256:<64 hex>`）；每个产物 URL 真的可达（`-r 0-0` 取 1 字节探活——
  **不能**用 HEAD，gitcode 对 HEAD 一律 401）；**通道里 android 的 sha256 = GitHub Release 上
  那份 `.apk.sha256`**；两个 Web 入口的 `version.json` = 当前版本。历史上这些全靠手工看，
  出过"主站静默停在 1.84.5"和"线上 APK 是坏的（装上闪退）而版本号自检全绿"两种事故。
  网络失败与"真的不符"分开报（取不到 `.sha256` 只打印"跳过（网络原因）"），
  它**不进 `pnpm build`**（要对线上发请求），是发版当天的手工命令。详见 [RELEASING.md](docs/RELEASING.md) §⑥。

- **`scripts/check-release-parity.mjs`（两条 Android 流水线的步骤一致性门禁）**（2026-09-15）：
  `pnpm check:release-parity`，已串进 `pnpm build`。它把 `android.yml`（自检包）与
  `release.yml` 的 `android` job 的 `- name:` 归一化后逐一比对，**只出现在一边的步骤必须
  落进脚本里那张显式允许表并写明理由**，否则红；豁免表里写了而实际不存在的条目也会红
  （防止表腐化）。存在的理由就是 v1.91.0 那次闪退：自检包有的注入步骤，发版件漏了，
  两条流水线的 CI 全绿，直到用户装上才发现。变异自证：删掉那两步 ⇒ **3 条红**并逐条点名。
  见 [RELEASING.md](docs/RELEASING.md) §9.1。

### 修复
- **「设置里加了邮箱账号，聚合邮箱不及时更新账户」**（2026-09-15 用户报障）。
  根因是**状态归属错了**：设置（`SettingsDialog` 邮箱区）与邮箱面板（`EmailPanel`）
  **各持一份 `useState` 账号副本，各自只在自己挂载时读一次后端**。
  于是「在设置里加账号」只改了后端与设置自己那份，**已经挂载的面板并不知情**——
  受影响的不止"少一个账号"，而是一整串：账号下拉、来源账号小标、多账号筛选、
  未读角标、定时收取的 `auto_fetch` 过滤，以及**活动账号**（upsert 会插到首位，面板那份还是旧的）。
  最扎眼的一种：**面板挂载时一个账号都没有，用户去设置里加完回来，它仍显示「去配置邮箱账号」**。
  - 修法：账号列表收敛到 `store/emailPanel` 作为**单一数据源**
    （`accounts` / `accountsLoaded` / `reloadAccounts` / `patchAccount`），
    并把「写后端 + 重读列表」合成 store 的两个动作 `saveAccount` / `removeAccount`——
    **只要这个动作还散在组件里，就总有人写成"只改自己那份 state"，而跨组件同步正是靠它完成的**。
    设置侧三个变更入口（保存 / 删除 / 设为活动账号）全部改走 store。
  - 顺带：新增账号后**立刻重拉一次聚合流**（按 `accountsSig` 变化触发），
    否则"账号加上了但看不到它的信"同样属于没及时更新；首次不拉，避免刚开面板就拉两遍。
  - 顺带收敛：`accountKey`（`host|username` 小写）原先在 `EmailPanel` 与 `SettingsDialog`
    **各写了一份完全相同的实现**，而 store 又需要第三份——三份同逻辑的键函数只会静默分叉，
    统一到 `src/lib/emailAccount.ts`。
  - 测试新建 `src/components/EmailPanel.test.ts`（6 例；**邮箱功能此前零测试**）：
    ① store 契约（reload 后订阅者读到新列表 / patch 只改匹配项）；
    ② 增删账号的两个动作会推动列表；③ **回归主体**——不重挂载面板、只换 store 的列表，
    面板必须跟着变（空态消失、多账号筛选器出现）。
    **变异自证**：把面板的账号列表冻结成"挂载时那一份"（等价旧写法）⇒ 后两例立刻红，
    报错正是用户看到的那句「去配置邮箱账号」；其余 4 例不受影响（它们不依赖面板渲染）。
    全量 **69 文件 / 647 例全过**，`tsc --noEmit` 通过。

## [1.91.1] - 2026-09-15

> 修掉 1.91.0 的**发版 APK 装上就闪退**（用户报"安装了，闪退"）。只影响 Android 发版件；
> 桌面与 Web 不受影响，1.91.0 的内容全在。

### 修复
- **Android 发版 APK 启动即崩（`ClassNotFoundException: cn.shuyo.shuyonote.ShuyoFsPlugin`）**。
  根因不是代码，是**发版流水线漏了一步**：`android.yml`（自检包）里有
  `pnpm android:mobile-shell`（把 `ShuyoFsPlugin.kt`、inset 桥、返回键处理注入 `gen/`），
  而 `release.yml`（发版件）**没有**这两步 ⇒ 打出来的 APK 里根本没有那个类，
  启动时 `register_android_plugin` 直接抛异常 → SIGABRT，**装完就打不开**
  （顺带还少了状态栏 inset 桥与返回键先关浮层）。
  自检包一直是好的，所以 **CI 全绿**——正是 runbook §9.1"自检包 ≠ 发版件"要防的那类事。
  真机证据：`adb logcat -b crash` 的 `Caused by: java.lang.ClassNotFoundException: …ShuyoFsPlugin`；
  产物级对照（同一判据）：**发版件 dex 里 `ShuyoFsPlugin` 命中 0 / 自检包命中 1**。
  修法：`release.yml` 的 android job 补上注入与 `--check`（与 `android.yml` 逐字一致），
  并**新增一条产物级断言**——构建后直接翻已签名 APK 的 dex，要求
  `ShuyoFsPlugin`、`__SHUYONOTE_INSETS__`、`__SHUYONOTE_BACK__`、`installApk` 四个字符串都在，
  缺任何一个直接失败。为什么断言在产物字节上：源码级 `--check` 只能证明"写进了 gen/"，
  证明不了"进包了 + R8 没删没改名"，而这次恰恰是后者。
  1.91.0 的 APK 资产**不覆盖**（保留原样，避免"旧件冒充新件"），发 1.91.1 修掉。
  详见 [MOBILE.md](docs/MOBILE.md) §2.6 与 [RELEASING.md](docs/RELEASING.md) §9.1。

## [1.91.0] - 2026-09-15

> **移动端可用性收口**：这一版把"手机上真的用得了"这件事做完——**PDF 在手机上从打不开到能看能点**
> （4.3.2 的引擎补齐 + 4.3.4/4.3.5 的版面五处）、**保存/导出全部可用**（4.3.1 的 `content://` 写侧）、
> **选择器导入不再丢文件名与 MIME**、**首次有应用内更新**（下载 + sha256 校验 + 交给系统安装器），
> 以及**主界面可见的同步入口**。全部在 Mate 40 / Android 12 上真机逐项验过，判据与数字见
> [MOBILE.md](docs/MOBILE.md) §2.6 / §4.3。桌面端行为不变。

> **「Android 真机复验」这一轮**（2026-09-15）：上一轮的移动端适配在真机（Mate 40 / Android 12）上
> 量出 **5 个问题**，本轮逐条修掉（补验时又抓到**第 6 个**：版本历史弹层**漏登记**返回栈
> ⇒ 按返回键直接退出应用，而当时所有检查都是绿的——见下面「修复」末条与
> [MOBILE.md](docs/MOBILE.md) §4.1.4 的**浮层登记门禁**）。最重的是**顶部 41 CSS px 是触摸死区**——
> 根因不是 CSS，是 **edge-to-edge 之下应用在状态栏那一带永远收不到触摸**，
> 而 `env(safe-area-inset-*)` 在 Android 上**恒为 0**（它取自物理刘海，不是状态栏）。
> 同一个根因还带出"软键盘盖住底部弹层"（`adjustResize` 在 edge-to-edge 下是死代码）。
> 详见 [MOBILE.md](docs/MOBILE.md) §4.2。

> 「移动端弹窗/浮层适配」这一轮：窄屏下**修掉三个把功能直接弄坏、而且都不报错**的缺陷，
> 并把 19 层浮层的窄屏形态一次做齐（底部弹层 / 全屏 + 内部滚动）。
> **真机验收仍未做**，见本节末尾的"仍未做"。

### 新增

- `scripts/android-mobile-shell.mjs`：把 Android 壳适配层（窗口 inset 桥 + 返回键回调）
  **脚本化注入** `gen/android/**/MainActivity.kt`（`gen/` 不入库，手改不可复现），
  `--check` 给门禁用、`--device-check` 走 adb + WebView devtools 做真机断言。
  已接进 `.github/workflows/android.yml`（排在 `tauri android init` 之后）。
- `src/lib/viewportInsets.ts`（inset → CSS 变量 + `keyboardExtra()` 纯函数）、
  `src/lib/overlayStack.ts`（浮层栈 + 返回键桥）、
  `src/hooks/useOverlayLayer.ts`；三者都有单测。
- **窄屏（≤768px）浮层/弹窗统一适配：19 层全部四边在视口内、能关能滚、命中区够大**。
  现象是"弹窗在小屏上不适配"，但其中**三处不是难看、是功能不可用**：

  1. **设置面板的 `min-width:640px` 压过 `max-width`**：390px 视口上面板被顶成 640px 宽、
     右边缘越界 274px（360px 上 304px），**「关闭设置」直接不在视口里——面板关不上**。
     公式编辑器的 `min-width:460px` 同理（溢出 35~50px）。
  2. **浮层坐标没按包含块折算**：窄屏收起的左侧竖条用 `transform: translateX(-100%)`，
     `transform` 会**建立包含块**，于是它（宽 48px、在 x=−48）成了搜索/回收站浮层
     （`position:fixed`）的包含块——代码里算好的 `left:8` 实际落在 **−40px**，浮层左边被切 48px。
     对照实验：注入 `transform:none` 后回到 8。
  3. **全仓没有任何滚动锁**：搜索面板打开时手指拖背景能把正文拖走 323px。而且**真正滚动的是
     `.note-scroll`**（`.app{overflow:hidden}` 把整页钉死）⇒ **锁 `body` 无效**。
     同步面板另有第三处：桌面上它是 `overflow:hidden` + 内部几段各自滚动，「保存」在 360px 上
     位于屏外 **121px** 且**滚不到**。

  根因是**一类**而不是一个（所以不逐个组件打补丁）：

  - `min-width` 压过 `max-width`（`.set-dialog` 那条）；
  - 浮层坐标未按**包含块**折算（`transform` 建块那条）；
  - 全仓没有滚动锁，且"该锁谁"搞错了（锁 `body` 无效，真正滚的是 `.note-scroll`）；
  - `env(safe-area-inset-*)` 与 `viewport-fit=cover` **全缺**（不写 `viewport-fit=cover`
    时 `env()` 一律返回 0，安全区 CSS 全白写），刘海/底部指示条区域会贴边或被系统手势条压住；
  - 命中区普遍 **<44×44**，触屏下点不中。

  修法（姿态是"一处生效优先"，不逐个组件抄样式）：

  - `src/App.css` **末尾**新增 `@media (max-width: 768px)`。**必须放末尾**：`.plugin-panel`
    的窄屏 `width:100%` 写在 18973 行，而它的基础规则在 19285 行，**特异性相同、后写的赢**，
    于是 390px 下只剩 `min(420px, 100vw−64px)=326px`。不靠 `!important`、不堆特异性，
    只靠"放在最后"这一条纪律。段内统一：小对话框 → **底部弹层**、大面板 → **全屏 + 内部滚动**，
    一律 `min-width:0`、高度用 **`dvh` 而不是 `vh`**（`vh` 是地址栏收起后的高度，地址栏一露面
    底部操作栏就被推出屏）、内容区唯一可滚 + `overscroll-behavior:contain`、操作栏吸底 +
    `env(safe-area-inset-*)`、命中区 ≥44×44；并把散落的 **720 / 760 收敛到 768**
    （与 `src/hooks/useMobile.ts` 的 `MOBILE_BREAKPOINT_PX` 同一个数）。
  - 新增 `src/hooks/useOverlayScrollLock.ts`：锁 **`.note-scroll`（不是 body）**、
    **引用计数**（叠层时最后关的那个才解锁）、保留并恢复 `scrollTop`，并用 `MutationObserver`
    盯住 `.note-scroll` 被重建的情况补锁——第一版只在打开那一刻查一次，验收脚本跑到第 10 层时
    抓到"那一刻它还没挂上来，于是一个都没锁"。
  - `usePopover`：坐标改为**相对包含块**折算；打开期间监听 `resize` / `visualViewport.resize`
    重算（软键盘、旋转、拖分隔条都会触发）；窄屏返回空坐标并带 `is-sheet` 走底部弹层。
    同时把竖条收起从 `transform` 换成 `left: -48px`（`left` 不建立包含块），**从源头**掐掉这类坑。
  - `index.html`：viewport 补 `viewport-fit=cover` 与 `interactive-widget=resizes-content`
    （后者让软键盘不盖住操作栏）。

  证据：新增 `scripts/verify-mobile-overlays.mjs`（真实 Chromium，**3 视口 × 19 层**
  = 两档手机 360×640 / 390×844 + 一档桌面，**371 条断言 / 0 失败**）。**自证能失败**：
  5 个变异测试（把修好的逐个改回坏的样子）**全部被判红**，其中两处**精确复现**了盘点里的数字——
  加回 `min-width:640px` → 13 红；去掉滚动锁 → 40 红；去掉 `.plugin-panel` 窄屏宽度 → 2 红
  （复现 **326px**）；竖条改回 `transform` → 10 红（复现 `x −48..−1`）；设置分类栏不改横条 → 2 红。
  既有门禁一并全绿：43 条布局断言（`verify-mobile-layout`）、**607 条单测**、smoke-web 350 条，
  以及 check-changelog / check-versions / check-doc-links / check-workflow-yaml / check-web-commands /
  check-capabilities / check-deep-link / check-ocr-assets / check-ps1-ascii / check-panel-layout(25/0) /
  check-pdf-reload(4/0)——全部 exit 0；CI 三个 job 全 success。
  规则落到文档：[MOBILE.md](docs/MOBILE.md) 新增「窄屏浮层/弹窗硬约束」一节（照做即可）。

  **仍未做（如实记）**：**真机验收未做**（手机不在本轮环境里），要看的是软键盘遮挡、
  Android 返回键关层、安全区实际留白、横屏、`overscroll-behavior` 手感、触屏实际命中率；
  另有一处**入口问题**留待评估——同步面板在窄屏的入口较隐蔽（顶栏的 `.titlebar-sync`
  在 ≤768px 被 `display:none` 隐藏，只能从侧栏抽屉里的 SyncPanel 进）。
- **`scripts/check-overlay-registry.mjs`（浮层登记门禁）+ `src/components/historyPanel.test.ts`**（2026-09-15）：
  `pnpm check:overlays`，已串进 `pnpm build` 与 CI 的静态检查档。它**枚举**仓库里渲染
  `*-overlay` / `*-popover` 容器的组件，要求每个要么登记进返回栈（`useOverlayLayer`）
  **且**在 `test:mobile-overlays` 的 `OVERLAYS` 里被量到，要么在脚本内**显式豁免**并给出理由；
  豁免清单每次运行都打印（5 类：宿主子浮层 / 视图内联浮层 / 非可关闭浮层 / 未纳入几何验收 / **同类缺口**）。
  见 [MOBILE.md](docs/MOBILE.md) §4.1.4。

- **Android 应用内更新：下载 + 校验 + 交给系统安装器**（2026-09-15）。此前手机上只能"跳发布页手动下载"：
  应用内拿到清单里 `android-aarch64` 的地址后就 `openExternal` 交给浏览器/DownloadManager，
  用户还得自己去文件管理器点安装。现在两步都在应用内：
  ① `download_android_update(url, sha256)` —— Rust 侧 reqwest 流式下到**应用缓存**（`updates/`），
  **边下边算 sha256**，进度经 `android-update-progress` 事件回给界面；三道自保：只收 https、
  指纹形状必须合法（64 hex）、**校验不通过就删文件**；同一指纹已存在则跳过重下。
  ② `install_android_update(path)` —— 经 `FileProvider` 换成 `content://`（`file://` 从 Android 7 起抛
  `FileUriExposedException`），`ACTION_VIEW` + APK 的 mime 拉起**系统安装器**。**刻意不做静默安装**：
  Android 8+ 要用户先给本应用开「安装未知应用」，选择权在用户。清单里没有指纹（老清单）时界面
  退回「手动下载 / 前往发布页」，两条路并存。
  注：Android 通道**不发 minisign**，所以 sha256 校验是这条链上唯一的完整性判据（`updates.rs` 有专门
  单测钉住指纹形状的校验）。
  门禁：Kotlin/manifest/白名单都在 `scripts/android-mobile-shell.mjs` 里注入，`--check` 同时核 4 样
  **加上** Rust↔Kotlin 的每一个命令名（不再只看第一个）。本机实证：
  `:app:compileUniversalDebugKotlin` 与 `:app:minifyUniversalReleaseWithR8` 均 BUILD SUCCESSFUL、
  manifest 注入后 XML 仍合法、R8 的 `usage.txt` 没有我们的类（没被删）、`mapping.txt` 里类名与
  `installApk` 未改名。详见 [MOBILE.md](docs/MOBILE.md) §2.6。

### 修复

- **README 与安装包文案的 OCR 声明与代码相反**（"离线 OCR"其实**首次要联网一次**）。
  用户照 README 理解，会以为装完就能在断网状态下直接用 OCR 识别扫描件。
  代码是明确的：`src/lib/ocr.ts:54-71` + `scripts/copy-tesseract-assets.mjs:69-95` ——
  两个语言包共 **29.6 MiB**，因 Android 上会被**装两遍**（APK `assets/` 一份 + Tauri 嵌进
  `.so` 的前端副本又一份）而**改为运行时按需下载 + IndexedDB 缓存**，
  故正确表述是：**识别在本机完成、不上传也不调云端，但语言包首次使用时需联网下载一次（约 30 MB），
  之后永久离线可用**；完全离线发行版须 `SHUYONOTE_OCR_BUNDLE=1` 与
  `VITE_TESSERACT_LANG_PATH=/ocr/tessdata` **一起**设。
  **上一轮只改对了应用内帮助页与 `docs/development.md`，漏了这几处**，本次一并改齐：
  `README.md`（8 处：顶部卖点、截图说明、特性总览、PDF 特性条、技术栈表、开发说明、里程碑勾选）、
  **`src-tauri/tauri.conf.json` 的 `shortDescription` / `longDescription`**（安装包与应用商店文案，
  `longDescription` 原先写"完全离线的 OCR 文字识别"，最容易被当成承诺）、
  `docs/roadmap.md` ×2、`docs/README.md` 索引行、`docs/SHUYONOTE_STATE.md` 真机验收清单。
  `docs/plans/2026-08-30-pdf-reader-ai-plan.md` §4 属**历史设计记录**——**不改写原文**，
  只在其上加一个"已被 2026-09-13 改动取代、勿据此判断现状"的更正框。
  - 顺带补上帮助页「能离线用吗？」漏掉的这个例外（原文写"仅 AI / 同步 / 检查更新需联网"，
    OCR 首次下载语言包同样要联网）。
  - 顺带更正 `src/lib/aiOutline.ts` 的注释：它写着 `generateOutlineFromOcr`"作为无视觉模型时的
    回退"，但**该函数全仓只有定义、没有任何调用点**——回退从未接线，未配视觉模型时不会走到它。
    保留实现，注释已如实标注"当前无调用点"（接线或删除另行决定）。
  - 自查方式：全仓按 `离线 OCR|彻底离线|免联网|离线 tesseract` grep，逐条回到代码行号核对；
    剩余命中只有 `CHANGELOG.md` 自身的历史条目（历史不改写）。
- **窄屏下 PDF 阅读器的目录栏/批注栏把正文挤出屏幕**（真机：360×792 时目录栏仍 240px 常驻在左、
  批注栏并排且右侧被裁，页面图 `x=99 / 宽 306` ⇒ **右边溢出屏幕**；"打得开"与"能看"是两件事）。
  修法同 §4.1 那 19 层浮层：窄**或**矮视口下两栏改成**盖在正文上的抽屉**（`position:absolute` +
  贴左/贴右 + `min(300px,86vw)` + 阴影，拖宽把手藏掉），**默认收起**，正文区吃整宽。
  ⚠️ 两处必须一起改：CSS 定抽屉宽度，所以 `PdfReader` 在抽屉形态下**不能写内联 `width`**
  （内联优先级更高，会把抽屉顶回 240px 的列）。新增判据：CSS 级 4 条断言（含"规则必须挂在
  `max-width:768px, max-height:520px` 那条查询里"——只写窄屏的话横屏手机又回到并排）+
  `subscribeOverlayViewport` 单测 2 条（两条查询都要订阅，挡"竖屏转横屏不更新"）。
  变异自证：去掉 `position:absolute` ⇒ 3 条红；矮视口那条改成订阅窄屏 ⇒ 2 条红。
  详见 [MOBILE.md](docs/MOBILE.md) §4.3.4。
- **窄屏下 PDF 阅读器的头部工具条/批注工具行被裁在屏外，连「关闭」都点不到**
  （真机连量到三处，都是同一次装机逐步暴露出来的）：
  ① 头部内容 **730px** 宽，外层 `.pdf-reader` 是 `overflow:hidden` ⇒ 放大 / 还原窗口 /
  显示批注侧栏 / 提问 / 护眼 / 导出带批注副本 / **关闭**（x=686..730）整排被裁在屏外，
  屏幕上根本没有"关闭"这个入口，只能靠 Android 返回键；批注工具行 489px 同理。
  ② 只让 `.pdf-reader-head` 换行**不够**：它里面的 `.pdf-reader-controls` 自己就是个
  **603px** 宽的行（换行只发生在直接子元素这一级）⇒ 内层也要 `flex-wrap`，并让标题让位
  （`flex:0 1 auto; max-width:42%`）。③ 阅读器内部按钮 **18 个 < 44×44**（头部一排 28×28）⇒ 补 44。
- **【手机功能整个不可用】浮层形态的 PDF 阅读器没让开系统栏 ⇒ 目录开关落在触摸死区里，
  物理点不到**（真机：目录开关中心在设备 y=96，而状态栏带是 0..123；
  `adb shell input tap 108 96` **什么都没发生**）。这正是 §4.2.1 那条"状态栏那一条带的触摸
  按设计归 SystemUI"——阅读器浮层是 `fixed; inset:0` 且不给 `--sat` 让位，于是头部第一行整体
  在死区里；而"目录栏默认收起"是本轮刚做的改动 ⇒ 手机上**根本打不开目录**。
  修法：给浮层形态补 `padding: var(--sat) var(--sar) max(var(--sab),--kb) var(--sal)`，
  并用 `:not(.main > …)` 排除内联形态（横屏，外壳已让过位）避免重复。
  **判据必须用真实 tap**：修后 `adb shell input tap 108 219` ⇒ `.pdf-outline-col` 出现在 DOM 里；
  同一手法物理点「关闭」⇒ 浮层消失且应用仍在前台。
  详见 [MOBILE.md](docs/MOBILE.md) §4.3.4。

- **【手机功能整个不可用】Android 上"保存到用户选的位置"一律失败**（真机：设置 → 空间 →
  导出当前空间 → 保存 ⇒ 红字 `空间导出失败：Read-only file system (os error 30)`，
  而且 Downloads 里留下一个 **0 字节**的 `space-复验素材-….zip`）。
  根因是 `content://` URI 被当路径用：Android 的**保存**对话框（`ACTION_CREATE_DOCUMENT`）
  和打开对话框一样只给 URI（`DialogPlugin.kt::saveFileDialogResult`），而
  `export_workspace` / `export_backup` / `copy_attachment` / `write_text_file` /
  `write_binary_file` 全都是 `PathBuf::from(...)` + `File::create`。报 EROFS 不是权限问题：
  `Path::new("content://com.android.providers…")` 是个**相对路径**（第一段是 `content:`），
  相对进程 CWD —— Android 上 CWD 是 `/`，只读。后果是手机上**导出空间 / 导出备份 /
  下载附件 / 导出 HTML / 导出模板 / 导出标注副本**六个入口全废（备份导不出去，属数据安全问题）。
  **修法**：新增 `src-tauri/src/save_target.rs`（`picked_file` 的写侧孪生兄弟）——
  桌面=直接写路径（**逐字节不变**），URI 目标=**先写缓存中转文件、写完再整份流式拷进 URI**
  （`tauri-plugin-fs` 的 `Fs::open` + `write(true).truncate(true)`）。之所以不直接往 URI 里
  流式生成 zip：`zip::ZipWriter` 需要 `Write + Seek`，而 `content://` 只能顺序写，
  且写到一半失败会在用户文件里留半个包。中途失败由 `Drop` 清掉中转文件，用户原始数据一字不动。
  详见 [MOBILE.md](docs/MOBILE.md) §4.3.1。
- **【手机功能整个不可用】Android 上打开任何 PDF 都失败**（真机：`这份 PDF 没能打开：
  Promise.withResolvers is not a function`；用一份**本机 pdf.js 能正常解析的 4 页 PDF**
  作对照，先排除素材问题）。
  根因是**引擎版本错配**：`Promise.withResolvers` 要 Chrome **119+**、`AbortSignal.any` 要
  **116+**，而这台设备的系统 WebView 停在 **114**（华为不随 Play 更新；`navigator.userAgent`
  实测 `Chrome/114.0.5735.196`）。pdfjs-dist 4.8 在 `pdf.mjs` 里有 **32 处**
  `Promise.withResolvers`，worker 里另有 **13 处**，`AbortSignal.any` 也在关键路径上。
  桌面 Chrome/Edge 早就支持 ⇒ 典型的"CI 绿、桌面对、真机死"。
  **修法**：新增 `public/es-polyfills.js`（幂等、**绝不覆盖已有实现**），在 `index.html` 里
  用同步脚本**先于任何模块**加载；worker 是另一个 JS 上下文、页面上的 polyfill 到不了它，
  所以再加 `public/pdfjs-worker-shim.mjs`（先动态 `import` 补齐层、**再**加载真 worker ——
  这个顺序就是垫片存在的全部理由）并由 `pdfjsEngine` 把 `workerSrc` 指向它。
  **不选降级 pdf.js**：它的 legacy 构建只转译语法，实测同样调用这两个 API（33 处）。
  详见 [MOBILE.md](docs/MOBILE.md) §4.3.2。

- **Android：经系统文件选择器导入的附件，显示名与 MIME 同时丢失**（真机：列表显示成
  `📎41449ced-d44e-4d3c-8e14-7c6733ad042a 未整理 文件 1.8 KB`）。
  根因是一条**只丢元数据、不报错**的链：`tauri-plugin-dialog` 的 Android 实现
  （`DialogPlugin.kt::createPickFilesResult`）只把 `uri.toString()` 交给 Rust，
  于是 `picked_file::materialize()` 把选中文件拷成**裸 UUID、无扩展名**的临时文件；
  而 `attachments.rs` 拿 `src.file_name()` 当附件名、拿 `mime_from_path()`（**只看扩展名**）
  定 mime ⇒ 名字是 UUID、mime 是 `application/octet-stream`。后果不止难看：
  `FileManagerView` / `PageTree` 都按 `file.mime` 分支，这类附件**永远进不了内置文件预览
  与 PDF 阅读器**（`image/*`、`application/pdf`、`text/markdown` 三个分支全不命中），
  掉到 `opener.openPath()` 也失败。
  **修法分三层，逐层变弱**（桌面一层都不走 ⇒ 行为逐字节不变）：
  ① **问系统**：新增本地 Tauri 插件（`src-tauri/src/android_fs.rs` +
  `scripts/android-mobile-shell.mjs` 注入的 `ShuyoFsPlugin.kt`），Rust 侧经
  `api.register_android_plugin(...)` / `run_mobile_plugin(...)` 调
  `ContentResolver.query(OpenableColumns.DISPLAY_NAME)` 与 `getType(uri)` ——
  名字**只有** Android 运行时知道（URI 尾段在 MediaStore/Downloads 上是 `image:1234`
  这类 id，不是名字）；
  ② **URI 尾段启发**（`picked_file::name_from_uri`，纯函数 + 单测）：外置存储那条
  （`primary%3ADownload%2Fphoto.png`）能把真名恢复出来；
  ③ **按内容嗅探**（新模块 `src-tauri/src/magic.rs`，魔数）：连名字都没有时也把类型认出来，
  于是"图片能预览、PDF 能进内置阅读器"**不依赖任何 Android 专属代码**，也能在本机单测里钉住。
  顺带修掉同一条链上另一处哑火：**临时文件名带上正确扩展名** —— `plugins.rs` 判断
  "是不是 `.zip` 插件包"时用的是 `source_path`，Android 上那是
  `content://…%3A1000000042`，`ends_with(".zip")` 恒为假，手机上装 zip 插件包**必然**
  报"只支持 .zip 插件包"；现在判据走 `picked.effective_name()`（桌面等价，行为不变）。
  另：`rename_attachment` 现在会**按新名字重算 mime**（判据只有一条：新名字认得出类型才写回）
  —— `x.txt` 改成 `x.pdf` 立刻能进内置阅读器，老数据（裸 UUID + octet-stream）改成 `photo.png`
  也能自救；而改成**认不出**的名字（`report.pdf` → `report`）**原样保留**，
  所以改名永远不会把已知类型降级成 `application/octet-stream`（否则把 `report.pdf` 改成
  `report` 就能把 PDF 阅读器弄丢）。详见 [MOBILE.md](docs/MOBILE.md) §2.2.2。

- **【最严重】顶部被状态栏压住 + 顶部约 41 CSS px 是触摸死区**（真机：标题与系统时间叠字，
  `adb shell input tap` 打在 y≤123 设备 px 时**0 个 DOM 事件**、y=130 时 100+ 个，
  编辑器工具条 6 个按钮**点不到**）。
  **定位过程**：① 死区边界**正好等于**状态栏 inset（123 设备 px ÷ 密度 3.0 = 41 CSS px）
  ⇒ 排除"透明覆盖层""WebView 命中测试"；② 实测四个方向的 `env(safe-area-inset-*)`
  **全是 0px**（WebView 的 safe-area 取自**物理刘海**，不是系统状态栏 —— 所以 Android 上
  所有 `env()` 安全区 CSS 都是安慰剂）；③ 于是结论是**窗口没让开系统栏**：状态栏是
  SystemUI **自己的窗口**，那一带的触摸**按设计归它**，应用"画得到"但**永远点不到**。
  **改法**：`scripts/android-mobile-shell.mjs` 注入 Kotlin，把 `WindowInsetsCompat` 的
  `systemBars()` / `ime()` 折算成 CSS px 推给页面 → `--sat/--sar/--sab/--sal/--kb`
  → `App.css` 给外壳与浮层让位。`:root` 里保留 `env()` 作兜底（iOS 照旧）。
  ⚠️ **不选"干脆去掉 edge-to-edge"**：`targetSdk = 36`，Android 15 起对 SDK≥35 **强制**
  edge-to-edge，删掉在 15/16 上**退不回去**，同一个 bug 会在新机上复现。
  **顺带抓出一类**：窄屏把侧栏/竖条改成 `position: fixed` 的浮层，而 **fixed 不跟着
  `.app` 的 padding 走** ⇒ 竖条按钮（y=8）与侧栏标题（y=14）仍整条落在死区里，一并修掉。
- **软键盘遮挡底部弹层**（实测键盘盖住 CSS y≥468，而弹层钉在 `bottom:0`，输入框被盖住）。
  根因：`enableEdgeToEdge()` 之下 **`adjustResize` 是空转的**，实测键盘弹起后
  `innerHeight` 与 `visualViewport.height` **都不变** ⇒ **web 层根本无法察觉键盘**
  （原计划的"读 visualViewport 写 `--kb`"这条路在这台设备上走不通）。
  改法：键盘高度走同一条 inset 桥（`Type.ime()`），页面写成 `--kb`；
  底部弹层 `bottom: max(var(--sab), var(--kb))`、全屏面板高度取 `--ovh`
  （= `100dvh - --sat - max(--sab, --kb)`）。`--kb` 的定义是"**额外**盖住的高度"
  （减去视口已缩量），避免某些环境顶两遍——这条有单测钉着。
  **故意不改 manifest 的 `windowSoftInputMode`**：默认已是 `adjustResize`，
  在 edge-to-edge 下是死代码，写上去只会让人以为机制在 manifest 里。
- **Android 返回键直接退出应用**（三层浮层实测 `APP_STILL_FOREGROUND: False`）。
  根因链（读源码）：`TauriActivity` 把 wry 的返回回调**关掉了**
  （`handleBackNavigation = false`），而 Tauri 的 Kotlin `AppPlugin` 注册的那条在
  "没有 `back-button` 监听者"时走 `canGoBack()` ⇒ SPA 无历史 ⇒ `finish()`。
  上游的 `back-button` 逃生口救不了"退出"这一步：`plugin:app|exit` **不在** `core:app`
  权限清单里（有 `allow-register-listener`，**没有** `allow-exit`），会被 ACL 拒。
  改法：壳层注册自己的 `OnBackPressedCallback`（`OnBackPressedDispatcher` 后注册先派发，
  而 AppPlugin 那条在 `Builder::build` 阶段就注册了 ⇒ 我们的**一定先被调用**），
  它先问页面的**浮层栈** `window.__SHUYONOTE_BACK__.handle()`：
  `true` = 关掉了最上层，`false` = 栈空 ⇒ 放行（应用正常退出）。
  新增 `src/lib/overlayStack.ts` + `useOverlayLayer`，**19 层浮层全部登记**。
- **横屏底部裁切**（792×360 实测 `.set-dialog` y=24 / h=420 / bottom=**444**，底部 84px 被裁）。
  根因与上一轮修的那条**同类，只是换到了高度轴**：上一轮清了 `min-width:640px`，
  却把 `min-height:420px` 留着——而 `min-*` 压 `max-*` **与轴无关**。
  改法：断点从"只有窄"改成"**窄或矮**"（`@media (max-width:768px), (max-height:520px)`，
  JS 侧 `isMobileOverlayViewport()` / `SHORT_VIEWPORT_MAX_PX = 520`），
  并在窄屏块里一并 `min-height: 0`。**口径写清**：**布局看宽度，浮层看宽度和高度**。
  顺带修掉列向 flex 的老坑：`.set-body` 缺 `min-height: 0` ⇒ 面板一矮就不缩不滚、被裁 142px。
- **滚动锁可能锁错容器**（上一版只锁 `.note-scroll`；而「文件」视图下它**根本不在 DOM 里**，
  内容区是 `.file-manager-table-wrap`，侧栏抽屉滚的是 `.sidebar-tree` ⇒ 那些视图下
  **一个容器都没锁到**，当时"背景拖不动"其实是 `overscroll-behavior: contain` 挡住的）。
  改法：改成**结构化发现**——外壳（`.app`）内、`overflow-y: auto/scroll`、内容确实溢出、
  且**没有 `position: fixed` 祖先**的元素全部锁上（`fixed` 那条正好把浮层自己的滚动区排除，
  实测设置/命令面板/插件管理/图标选择器内部的滚动区无一例外都有 `fixed` 祖先）。
- **上一轮的验收断言有放水，已补**：① 只断言了 `min-width`，**高度轴空着** ⇒
  `min-height:420px` 一路活到横屏（新增 `boxMinHeight` 断言）；
  ② 只测竖屏两个视口 ⇒ 新增 **792×360 横屏**这一档（19 层照跑）；
  ③ 断点只验了 768 一侧 ⇒ 新增 520 的 **JS/CSS 双侧**判据（把视口卡到 521 高量一次）；
  ④ 滚动锁只认 `.note-scroll` 一个选择器 ⇒ 改成"内联 `overflow-y:hidden` 的容器列表非空"
  并**反向断言浮层自己的滚动区没被误锁**；⑤ 新增 `--sat` / `--kb` 注入断言
  （最高的可交互元素必须在状态栏之下、弹层必须抬到键盘之上）。
  ⚠️ 断言里有一处**量错了对象**也已修正：`getBoundingClientRect()` 量的是 border box，
  `.app` 的 `padding-top` **不会**改变它的 `top`——原写法量出来永远是 0。

- **【真机复验第 6 个】版本历史弹层没登记进返回栈 ⇒ 按返回键直接退出应用**（2026-09-15）。
  实测证据（真实 Chromium / 390×844 等三档视口复现）：只开着版本历史时
  `window.__SHUYONOTE_BACK__.depth()` = **0**、`handle()` 返回 **false**
  ⇒ 壳层放行返回键 ⇒ **退出应用，而弹层还开着**（"19 层浮层全部登记"的说法当场不成立：
  `src/components/HistoryPanel.tsx` 只有"点外面关闭"，既没有 `useOverlayLayer`、也没有 Esc）。
  改法照其它浮层的既有模式，**两处最小改动**：
  `useOverlayLayer("history", open, () => setOpen(false))` +
  `window` 上的 Escape keydown（与 `AboutDialog` / `StoragePanel` 同一条写法）。
  修后同视口复测：`depth()` = 1（`ids: ["history"]`）、`handle()` = **true**、弹层消失。
  根因不是"写错了"而是"**漏了**"——所以同一提交附上**登记门禁**（见「新增」最后一条），
  并用**变异测试**自证它会红：删掉那一行登记 ⇒ 门禁报"1 个组件渲染了浮层容器却既没登记也没豁免"
  （注释掉也算没登记——门禁因此还补了一条"注释里的登记不算登记"）；
  新建一个不登记的浮层组件 ⇒ 报同一个红；登记了却不加进 `OVERLAYS` ⇒ 报"这条登记在 OVERLAYS 里找不到对应的一层"；
  把 `OVERLAYS` 里某个类名改名 ⇒ 报"幽灵条目"。
  **仍未做（如实记）**：该层的窄屏形态当初没纳入几何验收——实测 360×640 下 `.history-popover`
  左边缘 = **−6px**（越界 6px），它是 `position:absolute` 的 320px 锚定浮层、窄屏没走
  `is-sheet` 形态（已在门禁的豁免表里写明，属未验证项）。
  ⇒ **同一轮的第二遍已修掉并纳入几何验收**，见下面「第 7 个问题」那条。

- **浮层登记门禁查出的三处同类缺口：各接一条 `useOverlayLayer`**（2026-09-15 第二遍）。
  上一轮的门禁把 `.pdf-reader-overlay`（浮层形态）、插件声明式视图浮层、文件预览浮层记成 `gap`
  并在每次运行时 ⚠️ 打印；本轮逐条修掉，**且只在它们确实以"覆盖层"身份出现时才登记**：
  `PdfReader` 用 `open && !inline`（`inline` 时它就是内容区的一种视图，登记进去会让返回键白吃一次按键）、
  `PluginViewOverlay` 用"有视图 + 落点是 `overlay`"（⚠️ store 里的 `open` 是**动作**不是布尔开关，
  原代码那个 `!open` 判断一直是空转）、`FilePreviewDialog` 用 `target != null`。
  真实 Chromium 取证（360×640）：三层各自 打开 ⇒ `depth` **0→1**、`ids` 报出对应 id、
  `handle()` 返回 **true**（真布尔）、层**真的从 DOM 消失**（不是只把栈弹空）。
  **反证**（1280×800）：PDF 阅读器是 `.main` 里的内容区视图 ⇒ `depth` 仍为 **0**；
  落点是 `rail` 的插件视图不由 `PluginViewOverlay` 渲染 ⇒ 也不登记（登记只跟着"覆盖层身份"走）。
  门禁里那三条 `gap` 相应撤掉（`gap` 类别保留、当前为 0），改记为 B 判据下的
  `EXEMPT_FROM_MOBILE_PASS`：三层各需要真实的 PDF / 装了视图声明的插件 / 真实附件才打得开，
  几何验收仍属**未验证项**（不假装验过）。

- **【真机复验第 7 个】窄屏 `.history-popover` 左边缘 −6px（越界）**（2026-09-15 第二遍）。
  根因：它是 `position: absolute; right: 0` 的 **320px 锚定浮层**，窄屏**没走** §4.1.3 的
  `is-sheet` 形态——360px 视口上工具条那个按钮的右边缘离屏左边不足 320px，于是直接越界。
  改法照已有浮层：改用 `usePopover`（JS 侧窄屏不锚定、返回空坐标 + `is-sheet`）
  + `App.css` 末尾那段 `is-sheet` 铺底 + 滚动锁（`useOverlayScrollLock`，与搜索/回收站/同步同一条）；
  顺带把"点击外部关闭"交给 `usePopover`（原来是自己挂的一份 `document mousedown`）。
  **纳入 `OVERLAYS` 并在两档视口真的量到**：360×640 ⇒ `x 0..360 / y 538..640`（改前左边缘 **−6px**）、
  390×844 ⇒ `x 0..390 / y 742..844`；两档都断言 `class` 里带 `is-sheet`（钉住 JS 分支）、
  四边在视口内、`.note-scroll` 被锁、触摸拖 300px 背景不动。门禁里它那条豁免同时撤掉。
  验证：`pnpm check:overlays`（25 通过 / 0 失败）、`pnpm build`、`npx tsc --noEmit`、
  `npx vitest run`（67 文件 / 630 用例全过）、`pnpm test:mobile-overlays`（真实 Chromium，
  3 视口 × 20 层 = **873 通过 / 0 失败**），以及 check-changelog / check-doc-links /
  check-versions / check-workflow-yaml 全绿。

  **仍未做（如实记）**：本轮为"证明登记真的生效"而在浏览器里打开这三层时**顺带量到**一处
  同族问题——`.fm-preview-overlay` 的 `left: calc(--activity-w + --sidebar-w)` 在窄屏没被覆盖
  （`--sidebar-w` 是**桌面**侧栏宽度，窄屏侧栏已收成抽屉，但变量仍是 240px）⇒ 360×640 实测
  这个文件预览浮层只有 **72px 宽**（= 360 − 48 竖条 − 240 侧栏）。它与"窄屏浮层不适配"是同一类，
  但改它要连带窄屏 CSS（让开 `--sat/--sab/--kb`）、滚动锁与 44×44 命中区
  （`.fm-preview-close` 也不在窄屏那条清单里）——当时判为"属独立一轮，本轮未动"，**现已修**：
  见下面那条「窄屏第 8 个」（并已同步更新 [MOBILE.md](docs/MOBILE.md) §4.1.4）。

- **【窄屏第 8 个】窄屏文件预览浮层只有 72px 宽（`left` 仍按桌面侧栏宽度算）**（2026-09-15 第三遍）。
  根因：`.fm-preview-overlay` 的基础规则是 `left: calc(var(--activity-w) + var(--sidebar-w))`——
  它是**桌面**的"避开左竖条 + 侧栏"的内容区浮层，而**窄屏的侧栏早已收成抽屉**，
  `--sidebar-w` 却没人改、仍是 240px ⇒ 360px 视口上 `left = 48 + 240 = 288`，
  浮层只剩 **72px 宽**（实测 **72×640**）。与 `.set-dialog{min-width:640px}` 是**同一类**：
  "功能不可用，而且不报错"——文件预览在手机上等于打不开。
  改法照 §4.1.1／§4.1.2 的既有硬约束：窄屏走「全屏 + 内部滚动」，
  让位方式与 `.set-overlay` 一致（**给遮罩加 padding**：`--sat / --sar / max(--sab,--kb) / --sal`，
  一处同时管住状态栏、手势条、软键盘与左右安全区）；内容区 `overscroll-behavior: contain`；
  图片预览那组按钮 ≥44×44；并补上这一族里**唯一漏掉**的 `useOverlayScrollLock`
  （实测只开着它时锁计数 = **0**，浮层开着还能把背景正文拖走）。

- **浮层几何验收补上「铺满」这条断言——旧的「四边在视口内」挡不住被压窄**（2026-09-15 第三遍）。
  把 `filePreview` 加进 `OVERLAYS` 后跑一遍：**912 条断言全部通过，而浮层只有 72px 宽**——
  因为它的 `x 288..360` 四边**全都在视口里**。于是新增判据 (1b)：标了 `fullscreen: true` 的层
  （§4.1.1 的"全屏 + 内部滚动"那一族：设置 / 存储 / 插件管理 / 命令面板 / 公式 / 文件预览 /
  目录 / AI / 评论）必须**遮罩横向铺满视口、盒子横向铺满遮罩内容盒**
  （安全区就写在遮罩的 padding 上，脚本不用另抄一遍那些变量）。
  变异自证：把 `left` 改回 `--sidebar-w` 依赖 ⇒ `✗ 全屏层的遮罩横向铺满视口（root x 288..360）`，
  **327 通过 / 1 失败**；改回后三档视口 **966 通过 / 0 失败**。
  同一遍还抓到一条**假绿**：`closeAllOverlays()` 从来没关过 `optional` 的
  `.markdown-import-overlay`（它不吃 Escape、也不在触发器表里），它组件里的滚动锁于是
  **永久留着一把**，后面每一层的"外壳被锁"都是被这把泄漏的锁满足的——现在会把它关掉。

- **`filePreview` 撤掉移动端几何验收豁免**（2026-09-15 第三遍）。上一轮记的理由是
  "需要一份真实的附件（`target` 非空）才渲染"——**这句是错的**：`useFilePreview.open()` 收的
  就是一份 `AttachmentMeta` **元数据**，浮层完全由它渲染、不读文件（要读字节的只是 `.md` 分支）。
  所以它现在真的进了 `OVERLAYS`，并在 **360×640 / 390×844 / 792×360** 三档上量到几何
  （360×640 ⇒ `x 0..360 / y 0..640`；390×844 ⇒ `x 0..390 / y 0..844`）。
  `EXEMPT_FROM_MOBILE_PASS` 里只剩 `pdfReader` / `pluginView`（它们确实需要一份真实 PDF /
  带视图声明的插件实例），仍是**未验证项**。

- **`editorInputShortcuts.test.ts` 的时序 flake 根治（不是加重试）**（2026-09-15 第三遍）。
  现象：用例「菜单开着时 ↓ 换选中项、Enter 插入 [[标题]]」三次全量里红过一次
  （`expected '[[页面甲]]' to contain '[[页面乙]]'`），单独跑又 3/3 全绿。
  复现：把**全量**并跑两路、连跑 3 轮（6 次全量）⇒ 第 3 轮抓到 **1 次红**。
  根因**不是"慢"，是等错了东西**（两个窗口）：① **commit 与被动副作用之间**——`commit` 是同步的
  ⇒ DOM 已渲染成"第二项 active"、菜单也确实是两项，而 ↑/↓/Enter 的处理函数注册在插件 `useEffect`
  里、闭包带着当时的 `sel` 与 `matches`（后者**每帧都是新数组**，所以那个 effect 每帧都会注销再注册），
  **被动副作用在 commit 之后才跑**——这中间按键，实测抓到过两种后果：`matches` 还是上一帧的空数组
  ⇒ `Math.min(sel+1, -1)` = −1（两项都不再 active）；或 `sel` 还是 0 ⇒ Enter 插进去的是「页面甲」。
  （同一次复现抓到的另一个落点是 `Ctrl+F 后应当出现查找条`，同一个写法：**派发事件 → 睡一个 tick → 断言 DOM**。）
  ② `setTimeout(0)` 与 React 的调度宏任务（`MessageChannel`）**没有先后保证**，
  单跑几乎总是 React 先跑完，整仓 67 个文件并跑时就会翻过来——所以它"单跑不红、全量偶尔红"。
  修法：把"派发事件 → 睡一个 tick → 断言"一律换成**等条件本身**——
  等 UI 用 `vi.waitFor`（反复让出事件循环直到 DOM 条件成立），
  等"这一跳引起的渲染 + 被动副作用都跑完"用新增的 `settled(fn)`（内部是 React 的 `act`，
  它把 Scheduler 换成 act 队列，所以作用域内排队的渲染与副作用会在返回前被冲干净，**确定**、不靠运气）。
  ⚠️ 一个中途踩到的坑值得记：`act` **只认在它作用域内排队的工作**，所以**必须连"打字"一起包**
  （`typeChars` 每个字符一次）——只包按键的话，窗口不会消失、只会**前移**：
  实测那样改完红点从 `Enter 应当插入 [[页面乙]]` 移到了 `↓ 之后选中第二项`（报的正是 `matches` 旧闭包）。
  判据：改后全量并跑 **12 次** + 该文件单跑 **20 次** 全绿；并用**产品变异**自证测试仍有牙
  （把 `PageLinkSuggestPlugin` 的 Enter 改回永远取 `matches[0]` ⇒ 复现出**一模一样**的
  `expected '[[页面甲]]' to contain '[[页面乙]]'`）。产品逻辑一行没动。

- **`check-changelog` 门禁不再要求 `[Unreleased]` 段为空**（2026-09-14）。首版门禁把
  "`[Unreleased]` 必须为空"写成了硬约束，这是**误读 Keep a Changelog**——`[Unreleased]` 的用途
  **就是攒尚未发布的改动**，要求它为空等于"改动做完了却没处记账"（上面那条移动端适配就卡在这条上、
  一度记不进来）。现在**只放开"有没有内容"**：仍要求它存在、唯一、在第一位、段头不带日期，
  且**非空时**其 `###` 小标题走与"基线之后的新版本"**同一套**允许集合
  （新增/变更/修复/移除/安全/废弃/其它）与唯一性，段内结构检查（围栏成对、无 ≥3 连续空行、
  无空 `- ` 条目、标题前空行）一条没少。改口径已用**样本外挂 `%TEMP%`** 验过 9 例（样本不入库）：
  空 ⇒ 通过；非空且小标题合规 ⇒ 通过；非空但用了 `### 优化` ⇒ 判红；缺 `[Unreleased]` ⇒ 判红；
  `[Unreleased]` 不在首位 ⇒ 判红；外加段内"标题前缺空行 / 空 `- ` 条目 / 重复小标题 /
  连续 3 行空行"四个结构回归 ⇒ 逐个判红。同步订正了脚本注释与
  [RELEASING.md](docs/RELEASING.md) ⑧ 里对该门禁"能挡/挡不住"的描述。

## [1.90.2] - 2026-09-14

> 这一版是 **Android 的「能用了」**：手机上一直连不上的 HTTPS（Let's Encrypt 证书吊销检查）、
> 全线报错的临时目录、点了没反应的深链、一跑就 panic 的插件运行时，四条根因各自修掉；
> 同时 **Android 第一次有了应用内更新通道**（发现新版 + 下载 APK，装机仍交给系统）。
> 桌面侧照旧，另修掉一个「从 Windows 发版必崩」的既存缺陷。

### 修复

- **Android 上所有 Let's Encrypt 站点都连不上（上游 bug，自带补丁修掉）**（2026-09-13）。
  现象：安卓上走 Rust 的 HTTPS 打 LE 站点全报
  `invalid peer certificate: Revoked`；`shuyo.cn`、`community.shuyo.cn`、**连 `letsencrypt.org` 自己**
  都中招，`www.baidu.com` 正常 ⇒ **与我们的证书、我们的服务器都无关**（服务端一个字没改）。

  根因：Let's Encrypt 从 2025-08 起**取消 OCSP**、只发 CRL，而 Android 的吊销检查器**默认先查 OCSP**，
  证书里没有 OCSP 地址时抛 `Certificate does not specify OCSP responder`，上层当成**已吊销**
  （该 fail-open 的地方 fail-closed）。上游 issue #221 至今未修、PR #179 未合并，我们用的 0.7.0
  已是最新版 ⇒ 升级解决不了。

  修法：把上游 `CertificateVerifier.kt` 自带进仓库（commit `73a4df87`，MIT OR Apache-2.0），
  **只加两行** `PREFER_CRLS` + `NO_FALLBACK`，随 App 编译，不再用 crate 自带的 AAR。
  脚本加构建期自检防止悄悄退回老毛病；溯源与复现见
  `scripts/vendor/rustls-platform-verifier/README.md`，取证链见 `docs/MOBILE.md` §2.4.2。

  排查过程中被排除的假设（都留了证）：链锚点不是 X2（第 4 张是 X2←X1 交叉签名，用只装 X1 的信任库
  PKIX 握手 OK）；4 张 CRL 里没有我们的序列号；把 X1 根追加进链**没用**（已回滚）。

- **Android 上「临时目录」全线修好：`std::env::temp_dir()` 在 Android 上就是 `/tmp`，而那里没有 `/tmp`**
  （2026-09-13）。桌面永远有 `/tmp`，所以这个坑**只在手机上暴露**，而且**一个根因长出 8 个症状**：
  选文件（真机报「建临时目录失败」）、备份导出/恢复、插件包解压、空间包导出/导入，
  外加磁盘占用统计恒为 0、"清理临时文件"恒空转。
  修法：新增 `src-tauri/src/tempdir.rs`，启动时（`lib.rs` 的 `setup` 第一句）把临时根定向到
  `app_cache_dir()/tmp`，生产调用点全部改走它（`dir` / `path` / `file` / `subdir` 四种形态，
  其中 `path` 是"只建父目录、不建叶子"，给"解压前目标必须不存在"的调用方用）；
  `cargo test` 里的 `std::env::temp_dir()` 保持原样（测试只在桌面跑）。
  顺带修掉一个**一直没生效**的清理：`cleanup_temp_files` 按 `shuyonote-backup-` 找，
  而导出实际建的是 `shuyonote-export-` ⇒ 那半条清理从来没命中过。
  调用点清单与取证见 `docs/MOBILE.md` §2.2.1。
  教训：平台约定的差异（"有没有 `/tmp`"）会以 N 个互不相干的报错形式出现——
  **按症状逐个修等于修 N 次**，要找共同的下游依赖一次修掉。

### 变更

- **Android 有了应用内更新通道（最小第一步：发现 + 下载 APK）**（2026-09-14）。Android 上打开
  「关于」会自动检查版本：有新版时给一个**「下载 APK」**按钮，地址取自更新清单
  `platforms["android-aarch64"].url`（与桌面**同一份 `latest.json`、同一个 gitcode 通道**），
  点击后**交给系统浏览器/DownloadManager**，下载完由用户自己安装。
  **应用内不下载、不唤起安装器**——那需要 `REQUEST_INSTALL_PACKAGES` 之类的权限与 FileProvider，
  属后续增量；本版**没有新增任何权限、没有改 AndroidManifest**。

  为什么这么设计（几条都不是随手定的）：

  - **apk 没有 minisign `.sig`**：它的签名由 `apksigner` 打在**包内**，安装时的强制校验由 Android
    系统安装器负责。所以清单里 android 条目的 `signature` 写 **`sha256:<hex>`**（发布脚本现算），
    它不参与"`.sig` 与字节互验"、也不上传 `.sig`——两处都开了**显式**例外，并在发布日志里说明；
  - **那个 `signature` 字段不能省，省了会连坐**：`tauri-plugin-updater` 反序列化 `latest.json` 时把
    `platforms` 的每个值解析成 `url` + `signature` **都必需**的结构，任何一条缺 `signature` 会让
    **整份清单**解析失败 ⇒ **桌面的自动更新一起挂**，而症状只是"点检查更新什么都不发生"。
    所以新增 `validateManifest` 门禁（绝对 https 的 url + 非空 signature，android 必须是
    `sha256:<64 hex>`），**写盘前**跑，失败就一个字节都不落盘；
  - **发版强制带 APK**：`release.mjs` 新增 `--android-apk <路径>`；缺了就失败，且失败信息直接给出
    "怎么从 CI 拿包"的三条出路。要明确跳过只能写 `--no-android`（与 `--allow-platform-drop`
    同一套哲学：逃生口必须显式、可事后审计）；
  - **Android 键放进 `platforms["android-aarch64"]`**，不新开顶层键——客户端要能用同一套结构取到它。

  **Android 用户实际能收到什么（口径 · 别写反）**：**① 启动提醒 + ② 「关于」里的下载入口**，
  **不是**"支持自动更新"（应用内不下载、不安装），也**不是**"Android 没有红点"（有的，见下）。
  逐条：
  - **启动**就有**红点 + 顶部横幅**——`useUpdateChecker()` 在 `App.tsx` 里无条件调用，而 `isDesktop()`
    的真实语义是"有没有 Rust 内核"（Android 壳为真）⇒ 走桌面那一支 `checkDesktopUpdate()`；
    Android 上 `tauri-plugin-updater` 没注册（`lib.rs` 带 `#[cfg(desktop)]`）⇒ 这一步必然失败，
    代码随即**降级**到 gitcode 发布渠道清单（`updates::fetch_update_manifest`，全平台注册）比对版本；
    ⇒ 线上 `latest` 比已装版本新时，**启动即出红点/横幅**，与桌面共用同一套 UI。回归测试
    `src/lib/useUpdateChecker.test.ts` 钉住这条降级路径（含"清单拉不到就静默当作无更新"）。
    ⚠️ 这一步**只是提醒**：横幅的 CTA 只到「关于」（`UpdateBanner` 的非 Web 分支只有「查看更新」），
    **横幅里不给下载**；
  - **装机入口在「关于」**：APK 地址只有「关于」的 Android 分支才取（`platforms["android-aarch64"].url`），
    点「下载 APK」后由**系统浏览器/DownloadManager** 下载，安装交给系统安装器；
    清单里**没有** `android-aarch64`（老清单）时退回「前往发布页」，不是什么都不给。

  顺带修掉一个既存缺陷：「本次更新」的发行说明在 Android 上**从来不显示**（显示条件里含 `download`，
  而移动端永远拿不到下载句柄）。

  发布侧：CI 的 android job 增出 `…apk.sha256`（**不**给该 job 加桌面 minisign 私钥——为了给 apk
  造个"看得过去"的 `.sig` 而扩大私钥暴露面不划算，apk 也用不上），`release` job 把它一并挂到
  Release 并断言它在；`updates.rs` 的 `UpdateManifest` 增 `android_url` / `android_sha256`
  （从 `platforms["android-aarch64"]` 读，**缺这个键时照常解析**，桌面更新不受影响，有单测钉住两态）。
  细节与验收清单见 `docs/RELEASING.md` §⑥ / §9.5 / §9.6、`docs/MOBILE.md` §2。

- **发版件接入 Android，并已用临时 tag 真跑验证**（2026-09-13/14）。`release.yml` 新增 `android` job：
  init → 注入自带的证书校验器 → build → zipalign → apksigner（正式密钥）→ **指纹硬比对** →
  **断言 ABI 恰为 arm64-v8a** → 改名 `ShuyoNote_<版本>_android-arm64-release.apk`；`release` job
  `needs: [build, android]`（**Android 失败即阻断整个 Release**，宁可响亮失败也不要静默缺件）。
  该 job **任何层级都不设 `VITE_TEST_HOOKS`**，并且**显式断言它为空**——不靠"我记得没设"。
  顺带修一个既存缺陷：上传资产原用 `curl -s`（无 `-f`），同名资产 422 时**会假装成功**并让计数 +1。

  **验证（不是"应该能行"）**：临时 tag `v1.90.1-rc1` 跑完整发版流程 → 四个 job 全绿；
  CI 日志里 `V3.0 Signer … SHA-256 digest = 6ee89e6f…`，**本地再用 apksigner 独立复核同一指纹**；
  产物 56,656,409 B、ABI 仅 `arm64-v8a`；真机 `adb install -r` 成功且 **firstInstallTime 不变 ⇒ 数据未丢**，
  启动无 panic；**反向判据**：发测试深链得到「测试钩子未启用（这是正式构建）」⇒ 发版包不带钩子。
  验证后 tag 与 Release 均已删除（复核 404，run 记录保留）。

  仍然没做的：AAB/上架 Play（apksigner 签不了 AAB）、arm64-only 的覆盖限制。
  （当时还写着"Android 的应用内更新通道"——**已在本次 `1.90.2` 的第一条实现**：应用内能发现新版并下载 APK，装机仍交给系统。）

- **CI 出包时用正式密钥签名，并且把"是不是正式密钥签的"变成硬判据**（2026-09-13）。
  以前 CI 只出**未签名** APK，每次装真机都要在本机手工 `zipalign` + `apksigner` ——
  本轮手工签了三次、还漏签过一次（`INSTALL_PARSE_FAILED_NO_CERTIFICATES`）。
  现在 `android.yml` 从 Secrets 取 keystore（`ANDROID_KEYSTORE_BASE64` /
  `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS`）→ zipalign → apksigner sign →
  `apksigner verify --print-certs`，并**把实测 SHA-256 指纹与 `6E:E8:…:7A:88` 硬比对**，
  不一致直接让 CI 红；Secrets 缺失也**明确报错**，不会静默产出未签名包。
  产物新增 `android-apk-aarch64-signed-test-hooks`（名字里写死 test-hooks，防止被当发版件拿走）；
  未签名那份保留，继续用于量体积。
  ⚠️ 边界：这里的包带 `VITE_TEST_HOOKS=1`，**签名 ≠ 可发版**；对外发布仍走 `release.yml`
  （那一步的签名**已做**，见上一条）。
- **深链到达时会在 logcat 留一行摘要**，让"URL 到底到没到 Rust"变成可程序化判定的事。
  以前只能靠截图猜，而"没反应"有两种完全不同的原因：URL 没进来，或者进来了前端没接住。

  ```text
  I/RustStdoutStderr: [deep-link] 收到 1 条 URL：shuyonote://test/new-page/…
  ```

  只打**动作**、不打参数：`?url=` / `?title=` / `?text=` 里可能就是用户内容（被保存的
  网页地址、笔记标题），而 logcat 落在设备上、`adb logcat` 能读。
  ⚠️ 这条日志的**第一版自己就有这个洞**：先按 `/` 分段、没先切掉查询串，于是
  `shuyonote://save?url=https%3A%2F%2F…` 的整段参数被当成"路径第二段"原样进了日志
  （参数里的 `%2F` 是转义斜杠，按 `/` 分根本分不开）。单测当场钉住：
  `log_summary_keeps_the_action_and_drops_everything_user_supplied`。
  写下来是因为它说明**"加日志"本身也要有判据**——日志是一个新的泄露面。

- **Android 构建的触发门禁补全**：改 Rust 源码以前**不会触发**构建。
  `.github/workflows/android.yml` 的 `paths:` 原本只有本文件与 `src-tauri/tauri.conf.json`
  两条，于是改 `src-tauri/src/**`——恰恰是决定 APK 里跑什么的那部分——推上去之后
  Actions 里**连一条运行记录都没有**（发现方式：推完 `cbae0dd` 去看 Actions，空的）。
  现按**构建输入**补齐：Rust 侧 `Cargo.toml` / `Cargo.lock` / `src/**` / `capabilities/**` /
  `icons/**`；前端侧 `src/**` / `index.html` / `vite.config.ts` / `package.json` /
  `pnpm-lock.yaml`；外加 `scripts/**`（`pnpm build` 里串着四个门禁脚本）。
  代价是这些分支上的前端提交也会跑一次约 15 分钟的 Android 构建；公开仓库不计费，
  而这些提交确实会改变 APK 内容。

- **真机自动化多了个"可驱动点"：测试深链（正式包不带）**。真机验收此前卡在"驱动不了
  WebView"——`uiautomator` 读不到 DOM、Ctrl+K 与 `input text` 都进不去（见 `docs/MOBILE.md` §2.3）。
  现在多了两条**只在带 `VITE_TEST_HOOKS=1` 的构建里生效**的深链：

  ```bash
  adb shell am start -a android.intent.action.VIEW -d "shuyonote://test/run-plugin?plugin=demo&cmd=demo.hello"
  adb shell am start -a android.intent.action.VIEW -d "shuyonote://test/new-page?text=hello"
  ```

  没有那个环境变量时分派层直接拒绝、只提示"未启用"（有单测钉着）；正式发版不带它。
  钩子**不绕过任何检查**：插件命令走与界面相同的 `usePlugins.runCommand`，建页走 `useNotes.createPage`。
  - `plugin=` 与 `cmd=` **两个都必须给**：想从 `demo.hello` 推出插件名这条路不成立——
    先按最后一个点切被测试当场逮住，改成按第一个点切**仍然错**（真实例子里 `activity-digest`
    的命令叫 `digest.show`，不带插件名前缀）。
  - 移动端管道已接上（见 `### 修复` 里那条深链修复）：`tauri.conf.json` 补了
    `plugins.deep-link.mobile`，`deeplink::plugin()` / `attach()` 两平台共用，
    Kotlin 侧 intent 由 `on_open_url` 接住。
  - **可达性判据先说清楚**：`am start -n <组件>` 是显式 intent，**绕过 intent-filter**；
    它只能证明"插件拿到了 URL"，不能证明"浏览器里点链接能唤起应用"。后者要看合并后
    的 manifest 里有没有 `VIEW` + `BROWSABLE` + `scheme=shuyonote`（`aapt2 dump xmltree`）。
    真机脚本 `device-hooks2.cjs` 两件事都测。
  - **后来又补了两条**（`list-pages` 与换过的 `http-probe`），因为真机上跑完发现**两件事判不了**：
    - **Phase 0 持久化判不了**：重启后应用**总是停在空白新页**上，旧页在不在界面上看不出来。
      ⇒ `shuyonote://test/list-pages` 用现成的 `list_pages` 命令把"共 N 页：标题…"念出来，
      重启后再问一次才作数。
    - **Phase 0 持久化判据：已用它验掉**（2026-09-13 真机）：基线问一次 = **41 页** →
      建一页 → **42 页** → **`force-stop` 重启后再问 = 仍是 42 页** ⇒ 写进去的东西真的落盘了。
      对照组是关键：光看界面判不了——**重启后应用总是停在空白新页**上。
    - **`http-probe` 只能证明"失败了"**：原来打的 `community.shuyo.cn/` 必然 404，
      于是无法区分"没握手"与"握手了但 404"。⇒ 改用 `fetch_bookmark_metadata`（接受任意
      https 并返回网页元数据），打 `shuyo.cn` 就能看到**成功**路径。
    两条都复用现成命令，**不新增命令、不动能力清单**。
  - ⚠️ toast 在手机上是**单行截断**的（实测只显示十几个字）⇒ 判据要**把关键内容放最前面**；
    这一条是踩出来的：`取不到这篇帖子：HTTP 404` 和 `…：无法连接` 在被截断后**看不出区别**。

- **聚合邮箱收窄为桌面专属（移动端不提供）**。它走 `native-tls`（桌面用系统 TLS），
  移动端要为此从源码交叉编译一份 OpenSSL，而移动端本就不做这个功能。
  - Rust：`mod email` / `mod smtp` 与 **23 个邮箱命令**全部 `#[cfg(desktop)]`；邮箱那组依赖
    （`mailparse` / `async-imap` / `tokio-native-tls` / `native-tls` / `encoding_rs`）移进
    `[target.'cfg(not(any(target_os = "android", target_os = "ios")))'.dependencies]`。
    **实测 Android 侧 `cargo tree -i native-tls` 现在是「nothing to print」**，桌面侧不变。
  - 前端新增**具体能力**判定 `emailSupported()`（`src/lib/platform/capabilities.ts`，纯函数 + 5 条单测），
    邮箱面板与设置区改用它。**刻意没有动 `isDesktopPlatform()`**：它的语义是"有没有 Rust 内核"，
    Tauri 的移动端为真，而同步/加密/插件在移动端是要保留的——拿它当"桌面专属"的近似会误伤。
  - ⚠️ 澄清一条**我先前判断错的说法**：收窄邮箱**并不能**让 Android 不再需要编译 OpenSSL。
    实测 `cargo tree -i openssl-sys`（Android）显示，去掉邮箱后 OpenSSL 仍由
    **`libsqlite3-sys`（SQLCipher 的加密后端）** 拉进来。所以"移动端构建要 Perl/make"这组卡点
    原样还在，正解是换构建环境（CI 用 Linux runner），不是砍功能。

- **OCR 语言包改为按需下载（安装包再减约 30 MiB，Android 上约 60 MiB）**。
  两个语言包（`chi_sim` 19.2 + `eng` 10.4 = 29.6 MiB）原先随包分发，而 **09-10 那份 Android APK
  实测装着两遍**（APK 的 `assets/` 一份 124.1 MiB + `.so` 里 Tauri 内嵌的前端副本一份；桌面安装包同样带着）。
  ⚠️ **2026-09-13 的 CI 构建实测只有一遍**（`assets/` 只剩 3.5 KB）——"两遍"是那次旧 CLI 生成的
  工程的行为，**不是恒定事实**，别拿它当体积账的依据（见 私有仓库 `shuyonote-sync-server` 的 `docs/android-launch-plan.md` §3.2）。
  现在改为：**首次使用 OCR 时联网下载一次，之后由 tesseract 的 IndexedDB 缓存复用 ⇒ 永久离线可用**。
  - 语言包托管在 `https://shuyo.cn/ocr/tessdata/4.0.0/`（**路径带 tessdata 版本号**，
    所以服务端可以 immutable 长缓存；换模型＝换路径，不会让用户跑着旧模型还看不出来）。
    托管规矩落在 `docs/nginx-ocr.conf`。
  - ⚠️ 那个 location **必须给 CORS**：应用壳的页面 origin 是 `tauri://localhost`，
    取 `https://shuyo.cn/...` 是跨域 fetch，而 **Web 版同源、不会暴露这个问题** ——
    漏了它就会表现成"浏览器里正常、装成应用就不行"。
  - ⚠️ **`cacheMethod` 必须跟着从 `"none"` 改成 `"write"`**：本地模型时代不缓存是对的，
    改成远端后不缓存＝**每次 OCR 重下约 30 MB**。这两处在两个文件里、只看一处看不出来，
    所以单测（`ocr.test.ts`）与构建门禁（`check:ocr-assets`）各钉了一道。
  - 完全离线的发行版仍可打包：`SHUYONOTE_OCR_BUNDLE=1` 让脚本把语言包拷回 `public/ocr/tessdata`，
    **并同时设** `VITE_TESSERACT_LANG_PATH=/ocr/tessdata`（两处必须一致，门禁会拦住只设一半）。
  - 顺带更正了几处已经不准的说法（帮助页与 `docs/development.md` 里"OCR 彻底离线"）。

- **Android 上线准备：砍掉 OCR 资产里的死重（打包体积 −23.8 MiB）**。
  `public/ocr/core` 原先"整个目录全拷"= **43.2 MiB**（6 个 tesseract-core 变体 × 2 种形态），
  而 tesseract.js 7 的 worker 只按「SIMD 档 × `legacyCore`」取**一个**；我们调的是
  `createWorker(langs, 1, …)`（oem=1 纯 LSTM）且从不设 `legacyCore`、也不用 `worker.detect`
  ⇒ 只会走 `-lstm` 那三档，**三个非 `-lstm` 变体（23.3 MiB）永远用不到**——
  而它们在 09-10 那份 Android APK 上还被装了两遍（`assets/` 一份 + Tauri 嵌进 `.so` 一份；
  CI 那份已只有一遍）。
  现在 `copy-tesseract-assets.mjs` 用显式白名单，**实测 `public/ocr` 72.9 → 49.1 MiB**。
  - 新增门禁 `check:ocr-assets`（已进 `pnpm build` / `build:web`），钉三件事：源码不许走
    legacy 路径 / 产物不许有死重变体 / 每个 `.wasm.js` 必须有 `.wasm` 同伴。
    **三条变异测试验证过它会失败**，而且报错指名道姓（缺哪档、哪个文件第几行）。
    它防的是最危险的那一类改动：哪天有人为了 `worker.detect` 打开 `legacyCore: true`，
    而拷贝脚本仍只放 `-lstm` 三档 —— 那样离线 OCR 会在真机上加载失败，
    而构建、单测、类型检查**全都发现不了**。

### 修复

- **CI 出的 APK 里其实没有测试钩子**（2026-09-13 真机抓到，迷惑性极强）。
  `tauri.conf.json` 有 `beforeBuildCommand: "pnpm build"`，所以 `tauri android build`
  **会再跑一遍前端构建**，而它**不继承别的 step 上的 `env:`**——`VITE_TEST_HOOKS` 原先只挂在
  前面那一步上，于是**进包的是没有钩子的那一份**（两份 `dist/`，一份被另一份覆盖）。

  表现：深链整条链路**都是通的**（Rust 侧日志证明 URL 到了、前端也确实走到了分派），
  界面上却弹一句「测试钩子未启用（这是正式构建）」——看着像"深链没打通"，实际是两个构建里的
  另一份在跑。发现方式是**把截图间隔从 6 秒缩到 1.6 秒**：toast 只活几秒，之前一直没抓到。
  改法：`VITE_TEST_HOOKS` 挂到 **job 级**。

- **Android 上 Rust 侧的 HTTPS 一按就 panic**（2026-09-13 真机实测；**已实现，验收判据见下**）。
  logcat 原话：

  ```text
  E/RustStdoutStderr: Expect rustls-platform-verifier to be initialized
  ```

  reqwest 0.13 在 Android 上默认用 `rustls-platform-verifier` 校验证书，而它**必须先被初始化**，
  否则内部 `global()` 的 `expect(...)` 直接 panic。影响面是**所有 Rust 侧 HTTPS**：
  多设备同步、插件索引、AI 调用、检查更新。（**WebView 自己的 HTTPS 不受影响**——OCR
  语言包下载走浏览器栈，这两条别搞混。）

  修法保住了"系统 CA / 私有 CA 可用"——换成内置 webpki 根会让**用私有 CA 自建服务器**的
  用户连不上，而自托管优先是本项目的定位：

  1. `scripts/android-platform-verifier.mjs`：把那套 Kotlin 组件（**不在 Maven Central 上**，
     rustls-platform-verifier#115，只能引 crate 自带的 maven 目录）注入生成出来的
     `gen/android/app/build.gradle.kts`，并写 Proguard 规则——release 开了 R8，而这些类
     **只被 JNI 按名字**用到，不 keep 会被当死代码删掉。**必须是脚本**：`gen/` 不入库，
     CI 每次自己 `init`，手工改动不可复现。
  2. `src-tauri/src/tls_android.rs`：启动时（主窗口建好后立刻）初始化它。

  真正的难点是**两套 jni 对不上**：wry 0.55.1 用 **0.21.1**，rustls-platform-verifier 0.7.0 用
  **0.22.4**，类型不能互换（jni 0.22 文档专门警告不同版本不共享状态）。我在 `docs/MOBILE.md`
  §2.5 里一度把它记成"硬阻塞、不适合盲写"——**那是当时的判断，不是结论**。实际解法是两边各自
  **文档化的构造器** + 裸指针：`JniHandle::exec` 直接给 env 与 **Android Activity**
  （Context 于是不必靠反射去猜）→ `env.get_java_vm()?.get_java_vm_pointer()` →
  `unsafe { JavaVM::from_raw(..) }`(0.22) → `attach_current_thread` → `init_with_env`。
  取证过程、被否掉的两个方案（`ndk_context` 根本不在这棵依赖树里；verifier 版本由 reqwest 定死）
  见 §2.5。

  **验收判据（三层，能程序化就不靠截图）**：① logcat 出现
  `[tls] 证书校验已交给 Android 系统证书库`；② **不再出现**上面那条 panic；③ 真机跑
  `shuyonote://test/http-probe?url=…` 并拿到内容（那才是真的握手成功）。

  **真机验证结论（2026-09-13）——✅ 通过**（当天曾误判"顺带挖出一个服务端问题"，
  **同日已自我更正为不成立**，见下面那条"更正"）：
  - 初始化：`[tls] 证书校验已交给 Android 系统证书库` 1 条、那条 panic **0 条** ✓；
  - **真实 HTTPS 请求成功**：探针打 `https://www.baidu.com/` 取回 107 字节 JSON
    （`http-probe 107B: {"url":"https://www.baidu.com/",…`）⇒ 证书校验器、系统根库、
    reqwest 整条路都是通的 ✓✓。
  - ⚠️ **但打我们自己的域名会失败**：`https://shuyo.cn/` 返回
    `无法获取网页: error sending request for url (…)`。根因**不是客户端**，是**证书链与
    系统根库对不上**：
    - 服务端发的是 Let's Encrypt **新层级**：`leaf ← YE2 ← Root YE ← ISRG Root X2`（4 张，链完整）；
    - 而这台设备的系统库实测 `grep -l` 计数：**`ISRG Root X1` = 1、`ISRG Root X2` = 0、
      `Root YE` = 0** ⇒ rustls 按系统根库校验证书**建不出链**；
    - 浏览器能打开同一个站点，是因为 **Chrome 自带根库**（与系统库是两套）——这正是
      "浏览器好使 ≠ Rust 好使"的教科书例子。
    - **影响面**：Android 上所有走 Rust 访问 `shuyo.cn` / `community.shuyo.cn` 的功能
      （社区、AI 等）。**修法在服务端**：让 nginx 发一条**锚定 ISRG Root X1** 的链
      （certbot 的 `--preferred-chain "ISRG Root X1"`，X1 在 Android 7.1.1+ 普遍存在）。
    - **未做**：服务端那一步（属于服务器侧改动，不在本轮客户端范围）。
  - 顺带把"只打一层错误"这个坑填了：`bookmark.rs` 新增 `describe_err()`（沿 `source()` 串链）
    并额外写一行 logcat——手机 toast 是单行截断的，根因在末尾。

- **Android：深链点了完全没反应**（2026-09-13）。`adb shell am start -a android.intent.action.VIEW
  -d "shuyonote://test/new-page?text=…"` 打进 `MainActivity`（logcat 里能看到 `NewIntentItem`
  已交给 Activity），但界面纹丝不动、没有 toast、没有任何提示。

  根因不在插件、也不在 intent-filter，而在**我们自己的接线**：`deeplink::attach()` 整段带
  `#[cfg(desktop)]`，注释给的理由是"移动端的 `DeepLink` 是另一套 API（没有 `on_open_url`）"
  ——**那句是错的**。查 `tauri-plugin-deep-link-2.4.10/src/lib.rs`：

  - `DeepLinkExt`（L481）与 `on_open_url`（L511）都在 `#[cfg]` 之外；
  - Android 那份 `DeepLink`（`mod imp`，L87 起）**自己就有 `get_current`**
    （L121 走 `run_mobile_plugin("getCurrent")`，读 Kotlin 的 `currentUrl`）；
  - 真正桌面专属的只有 `handle_cli_arguments`（L195）——那是"从 argv 里读"，手机本来就没有 argv。

  于是链路上出现一个**断点**：Kotlin `onNewIntent` → channel → 插件 emit
  `deep-link://new-url` → **没有订阅者** → 前端永远收不到。现在两平台共用同一份
  "先入队再 emit"，`plugin()` 也不再按平台分叉（注册与接线仍成对，门禁脚本守着）。

  顺带发现**冷启动在 Android 上是同一个洞**：`DeepLinkPlugin.kt` L78-89 的 `load()` 里
  `setEventHandler` 还没跑，`this.channel?.send(...)` 是空操作，URL 只落到 `currentUrl`——
  `get_current()` 补收那段代码一行不改地正好补上。桌面（argv）与 Android（intent）的
  冷启动，是**同一个洞的同一种补法**。

  **真机验证结论（2026-09-13，HUAWEI Mate 40 / Android 12）**：
  - warm（`onNewIntent`）与**冷启动**（`force-stop` 后带 URL 启动 → `load()` → `get_current()`）
    两条路径都在 Rust 侧留下了 `[deep-link] 收到 1 条 URL：…`；
  - **普通冷启动（不带 URL）是 0 行** ⇒「零副作用」也成立；
  - **前端确实收到并执行了动作**：`new-page` 钩子让页面上真的出现了新建的页
    （标题即参数内容、状态"已保存"），`run-plugin` 钩子把插件返回值提示了出来；
  - **浏览器点链接能不能唤起**（这条与上面无关，因为 `am start -n` 绕过 intent-filter）：
    合并后 manifest 里 `ACTION_VIEW` + `CATEGORY_DEFAULT` + `CATEGORY_BROWSABLE` +
    `scheme="shuyonote"` 齐全（`aapt2 dump xmltree` 静态查），旁证是不带 `-n` 的隐式 intent
    也投递成功。

- **Android 上插件运行时（Boa）一上来就 panic**（2026-09-13）。真机（HUAWEI Mate 40 /
  Android 12）第一次跑起来，日志里就有：

  ```text
  thread 'plugin-run' panicked at boa_engine-0.21.1/src/value/inner/nan_boxed.rs:270:9:
  assertion `left == right` failed: this platform is not compatible with a nan-boxed `JsValueInner`
  enable the `jsvalue-enum` feature to use the enum-based `JsValueInner`
  ```

  **应用没崩**（panic 在插件线程上、主线程照常跑——M11.5 那套"超预算就 panic 让它 unwind、
  应用存活"的设计顺带被真机验证了一次），但**插件不可用**。
  根因：`nan_boxed.rs` 的 `MASK_POINTER_VALUE` 只留低 48 位，而真机上那个指针是
  `0xB400007D1B960000`（真实地址 `0x7D1B960000`）——**最高字节被当 tag 用了**。
  修法：移动端开 `boa_engine` 的 `jsvalue-enum`（枚举版 `JsValueInner`，不做指针标记），
  **只对移动端开**（桌面 x64 用户态指针高位为 0、不受影响）。代价是 `JsValue` 从 8 字节
  nan-boxed 变成枚举，但仅移动端。
  - **真机复验**：新包（53.21 MiB，测试 key 签名）覆盖安装 + 冷启动后，
    **日志里这条 panic 与 `plugin-run panicked` 都不再出现**，无 FATAL，界面正常渲染。
  - ⚠️ 这只证明"**那条 panic 消失了**"，**不证明插件端到端可用**——手机上没有任何插件可跑，
    而"从 zip 装插件"在 Android 上另有问题（见上面的「已知问题」）。
  - 附带一条方法论：这回坐实了 **"CI 绿 ≠ 装上能用"**——这条平台差异在构建期**完全看不见**。

- **Android 上「选文件」拿不到可读路径**（2026-09-13）。根源在**别人的源码**里：
  `tauri-plugin-dialog` 的 Android 实现是 `uris.add(uri.toString())`——把系统的 `content://` URI
  **原样**交给前端（同一个文件里那个能反查真实路径的 `FilePickerUtils.getPathFromUri()`
  在这条路上根本没被调用），而我们的导入路径全按"文件路径"用它。于是**附件导入 / 装 zip 插件 /
  备份恢复 / 空间导入**要么报"不存在"、要么报"读取失败"——报的还是误导性的话。
  - 做法：新增 `src-tauri/src/picked_file.rs` 作为「用户选的东西」的**唯一落地入口**——
    不是把每处读取都改成读 fd，而是把选中项**拷成一条真实临时路径**，下游的 `exists()` /
    `is_file()` / zip 解包 / 流式哈希**全都照旧能用**（各入口只改一行）。代价是一次拷贝，
    正是上线计划里早就写下的"先拷到缓存"的退路。
  - 判据：**只有看着像 URI 才走插件**（含 `://` 且 scheme ≥2 字符）。**Windows 的 `C:\…` 必须
    判成路径**，否则桌面会被误路由到"为 Android 才存在"的分支上——有单测钉着。
  - 打开走 `tauri-plugin-fs` 的 `Fs::open`（Android 经 Kotlin 的 ContentResolver 取 fd；
    桌面就是 `std::fs::OpenOptions`，与原来等价）。⚠️ 必须用 `FilePath::from_str`——用
    `Path::new` 会把它当普通路径，等于白改。fs 插件**不给前端开**（capabilities 里没授权限）。
  - 拷出来的临时文件随 `PickedFile` 析构删除；用户原始文件不碰。按目录选择仍不支持
    （系统给的是 tree URI），错误信息里如实说清。
  - ⚠️ **状态是"实现完成 + CI 编译通过"，不是"真机验收通过"**：行为验证要人在手机上走一遍
    （附件面板 → 选择文件 → 挑一张图 → 应正常导入）。

- **从 Windows 发版时，`release.mjs` 会在打 Web 整包那一步直接崩掉**：那一步 shell out 到
  系统的 `zip`，而注释里写着「用它是因为它到处都有」——**Windows 上根本没有 `zip`**
  （实测：`'zip' is not recognized as an internal or external command`）。
  macOS 侧一切正常，所以一直没人发现；用户这次要求从 Windows 发版才撞上。
  - 同一个坑在 `plugin-fragment.mjs` 里已经踩过一次（Windows 上 3 条测试红），
    当时的修法是把打包收敛到 `scripts/lib/pack-zip.mjs`——这次是**同一处的另一半**。
  - 修法：改用它，并给 `packDirToZip` 加 `flat` 选项。形状必须逐字对上原来的
    `cd <stage> && zip -qr out.zip .`：条目**平铺在包根**（多一层 `web-stage-x/`，
    用户"解压到静态服务器"就会把站点铺进子目录，页面全 404）。
  - 门禁：`pack-zip.test.mjs` 新增 2 条——`flat: true` 平铺、以及**默认形状不许被改掉**
    （插件包仍必须带目录名前缀）。

## [1.90.1] - 2026-09-12

> 这一版两件事：**索引里那 4 个零代码插件终于能装了**（原先点安装必报
> `declarative_no_code`，而校验器说它们没问题），以及**插件管理面板重做**
> （又窄又长、层级全平、右侧还露出被压在下面的设置面板一条）。
> 另外更正了一处我自己写错的文档说法（把「会明确报出」写成了「静默跳过」）。

### 变更

- **插件管理弹窗重做**（原先又窄又长、层级全平，用户反馈"太丑、还被裁剪了"）：
  - **680px → 1120px**，插件卡片与索引条目都走自适应网格（宽窗口双列、窄窗口单列）；
    18 个索引条目原先是叠成一条约 3000px 的竖列，而每个条目的正文又比一列窄得多，白扔一半宽度。
  - **头部固定、只有正文滚动**（新增 `.pm-body`）：插件多起来时"装 zip 包""打开插件目录"
    这些入口不该跟着滚走。
  - **卡片有了抬头**：名字 + 版本 + 运行档徽章，右侧一枚状态胶囊（绿=已启用 / 灰=已禁用），
    左侧一道状态色条；插件 id 用等宽字体列出来（要和目录名对上）。
  - **遮罩加厚 + 模糊**：原先 0.34 太透，弹窗右边会露出被压在下面的设置面板一小条
    （开关 + 半截文字）——看起来正像"内容被裁掉了"，其实是两层模态叠在一起。
  - 索引条目的动作按钮改为描边样式（18 条都填成实心蓝会吵），悬停才填色。

- **`docs/plugin-index-spec.md` 新增 §4.1：同一把 key 可以同时承担两个角色**（并明确
  本项目第一方分发就是这么做的）。规范里签名本是两件事（索引签名 / 发布者签名），
  这里把"什么时候可以同一把"、"代价是什么（两层一起失效，换不来纵深）"、
  以及"轮换/撤回/公示指纹"三条运维后果写死。`docs/plugin-hosting.md` 补上运维侧的事实
  与那条**只在发布日志里出现的坑**：`SHUYONOTE_PUBLISHER_KEY` 两台机器都没设，于是产出片段
  那一步被跳过（`release.mjs` 会打印一行说明，**不是静默的**——这一点我先前写错过并已更正），
  表现为"发了新版但索引没更新"。

- **Android 能在 CI 上出包了，安装包 156.7 → 53.41 MiB（当初定的 55–70 MiB 目标已达成）**。
  新增 `.github/workflows/android.yml`（ubuntu runner + Android SDK/NDK；只手动触发或本文件被改动时跑，
  正式签名流程定了再决定要不要并进 `release.yml`）。**实测产物**：arm64 未签名 APK **53.41 MiB**
  （`56,000,758` 字节），只含一个 ABI（尽管产物目录名是 `universal`——那是"不做 ABI 拆分"的意思），
  **语言包不在包里**（CI 里有硬断言守着，出现 `traineddata` 就 fail）。
  - ⚠️ **路上翻出两个只在 Linux 上暴露的坑，都不是"换 NDK 版本"能解决的**：
    ① OpenSSL 的 `make install_dev` 调 `aarch64-linux-android-ranlib` → **Error 127**，
    因为 NDK 只提供 `llvm-ar` / `llvm-ranlib`，没有那种前缀名（本机 NDK 29 实测：带前缀的只有
    `aarch64-linux-androidNN-clang[++]`）；② `mupdf-sys` 的 bindgen **不传 `--target`**
    （它的 `find_clang_sysroot()` 只给 emscripten 返回 sysroot），于是在 Linux 上用宿主 triple
    解析 mupdf 头文件、读到宿主 glibc 的 `features-time64.h` → `bits/wordsize.h` not found。
    修法与理由都写在 workflow 的步骤注释里（两条互为兜底）。
  - ⚠️ 顺带更正一句我自己写错的判断：原先写"Linux runner 上没有这些 Windows 工具链问题"——**实测打脸**。
    换个环境不是"没有问题"，是"**换一组问题**"；构建环境仍然必须钉死并实测。
  - ⚠️ 还有一条**尚未定论、不许当成已解决**：CI 那份 APK 的 `assets/` 里没有前端（只剩 3.5 KB），
    而 09-10 那份有 124.1 MiB。证据指向"前端由 `.so` 内嵌副本经 `tauri.localhost` 提供、
    `assets/` 那份是多余的"（两个 dex 里都只有 `WebViewAssetLoader`，没有 `android_asset`），
    但**这必须真机开一次才算数**（前置是签名）。

### 修复

- **插件管理面板的样式用了一套不存在的设计令牌**：写的是 `var(--brand)` /
  `var(--brand-soft)`，而 `App.css` 里从来没有这两个名字（主题用的是 `--accent` /
  `--accent-soft`）。于是 `var(--brand, #2F6BFF)` **永远取兜底值**：亮色下与 `--accent`
  差一点，暗色下完全不跟主题走——而且看不出错。现在整块只用真实令牌，并加了门禁断言
  （索引按钮的描边色必须等于解析后的 `--accent`）。
- **窄窗口下弹窗标题被挤成「插件 / 管理」两行**：`.pm-title` 是 flex 容器，标题文字成了
  匿名 flex 项、跟着换行。标题文字单独包一层禁止折行；装不下时改为整排按钮落到第二行。

- **零代码（`runtime: declarative`）插件根本装不上**：索引里 4 个（`eye-care-theme`、
  `high-contrast-theme`、`reading-board`、`warm-night`）点安装必报
  `declarative_no_code: 声明式插件没有代码（只有 manifest 声明）`——**而校验器说它们没问题**。
  - 根因：加载路径（`list_plugins`）早就支持声明式（不读入口、不跑 Boa），
    安装路径（`install_from_dir` / `replace_plugin_dir`）却无条件拿
    `load_plugin_source` 当"入口能用吗"的验收标准。对声明式，那个函数**必然**返回
    `declarative_no_code`——它是"这里没有代码"的陈述，不是错误。于是每个声明式插件都被
    自己的验收标准拒掉；`replace_plugin_dir` 更糟：装得上，**再装一次（升级/重装）反而回滚**。
  - 修法：声明式规则收进 `verify_installed_entry`（验收）与 `runtime_metas`
    （权限/基线/事件），加载与安装两条路都从这一处取——**此前正是"两条路各写各的"漏了这一条**。
  - 顺带修掉同一个假信息：`plugin_facts`（事实清单）与安装返回值对声明式插件会走
    "没声明 permissions ⇒ 基线授权"兜底，显示成**「需要 11 项基线权限」**——对一段
    不存在的代码说的假话（加载路径的注释早就警告过这件事）。
  - 门禁：新增 `every_shipped_example_plugin_can_be_installed`——对仓库里 shipped 的
    **18 个示例插件**逐个调**真实安装路径**（不走校验器），并钉住声明式插件的用户可见声明
    （零权限、零事件、零命令，但主题/视图必须在）与重装路径。修复前实测 **4/18 装不上**，
    修复后 18/18。
- **界面上不再出现 `logic` / `declarative` 这两个实现词汇**：索引条目的副标题与插件卡片
  统一说"有代码 / 零代码"（`runtimeLabel()`）——用户只关心"这东西会不会自己跑代码"。
  认不出的档位原样显示，不谎称它是"有代码"。

- **`check:panel-layout` 新增四条几何断言**（这条门禁本来就是为"看不到但很难看"的问题建的）：
  状态徽章不许越出卡片边界、正文区与弹窗不许横向溢出（"内容被裁了"在几何上就是越界）、
  弹窗标题保持一行、页眉不许横向溢出。截图能力（`--shots`）也用它复核过亮/暗两套主题。

## [1.90.0] - 2026-09-11

> **把「应用 ↔ 社区」这条通道打通，并让第一方插件真的能被装上。** 这一版三件事：
> `shuyonote://` 深链（注册 → 唤起 → 已有实例转发 → 解析 → 分派）、
> 「从社区链接存一篇笔记」走完整一步（预览 → 确认 → 落库，含幂等）、
> 以及第一方插件的**分发闭环**（发版产出片段 → 社区托管索引 → 用应用真代码验收）。
> 另外修掉两处"静默做错事"和两条只在真机/真工具下才露头的坑。

### 新增
- **`shuyonote://` 深链**：Windows 侧注册方案（`HKCU\Software\Classes\shuyonote`，卸载删干净、不碰 HKCR）、
  浏览器式唤起、**已有实例转发**（第二个进程把 URL 交给已有实例后退出，不会开第二个窗口）；
  应用侧是**纯函数解析**（`src/lib/deepLink.ts`）+ **分派**（`src/lib/deepLinkDispatch.ts`）：
  `page/<id>` 打开那一页、`save`/`import` 交给对话框、`compose` 如实说"还没做"、解析失败交给对话框改。
  **失败一律有话可说**——链接无效、地址取不到、不是 JSON，各是各的一句。
- **「从社区链接存一篇笔记」**（命令面板 + 深链两个入口）：**先预览、再落库**——预览里有标题、作者、
  标签、来源、正文前 12 行与"存到哪"；**取消零痕迹**；**同一篇帖子不存第二篇**（搜到候选后还要
  **逐字核对**来源地址才算已存过，误判的代价不对称）。
- **导入模板**（`shuyonote://import?url=…`）：走的是**独立一条路**，先给清单（会创建什么、来自谁），
  确认才写；主题如实说"没有文件格式"，插件走索引订阅。
- **插件索引里的「社区讨论 / 主页」**：规范里一直有这两个字段，界面此前从不显示——现在条目卡片上
  一行链接、安装确认清单里也多一行（装之前能看到"别人踩过什么"）。
- **第一方插件的分发闭环**：`scripts/plugin-fragment.mjs`（打包 → 发布者签名 → 索引片段 + 一份可验证的
  预览索引），`release.mjs` 在配了发布者私钥时自动产出并随 release 上传；社区托管的索引已上线
  （18 个第一方插件，索引与包都有签名），应用侧可用「粘索引地址 → 拉取 → 订阅 → 安装」。
- **新增门禁**：`pnpm check:plugin-hosting`（线上那一份：缓存头 + 逐条字节，实测 60/0）、
  `pnpm check:ps1-ascii`（Windows 脚本编码）、`pnpm test:live-index`（线上真实索引端到端安装）、
  CI 里每次 push 的**外部产物验收**（用一次性密钥打真包 → 应用真解析器 + 真校验器认不认）。

### 变更
- **社区内容抓取改走原生**（桌面端）：以前走浏览器 `fetch`，而社区站点只面向同源，
  `/api/posts/*` 不带 CORS 头 ⇒ 浏览器把 401 **压成** `TypeError: Failed to fetch`，
  我们那条"取不到这篇帖子：HTTP 401"永远执行不到——用户看到的是"网络错误"，真因被藏起来。
  现在桌面走 `reqwest`（与插件索引同一条加固：30 秒超时、≤5 跳、读字节守 256 KiB、落地地址复查、
  **状态码如实上报**）；Web 版仍走浏览器 fetch，所以社区侧仍需 CORS（**只为 Web 版**）。
- **抓取带 `Accept: application/json`**：深链里带的是**帖子页地址**（用户从浏览器复制的那条），
  社区只要在同一个地址上做内容协商即可，应用**一行不用改**；错误信息也补上"该怎么修"。
- **打包跨平台**：插件打包从命令行 `zip` 换成仓库里已有的 `fflate`（Windows 上没有 `zip`，
  那边 `pnpm test` 因此红过三条），并固定 mtime ⇒ 同输入产出同字节；两处打包实现收敛成一份。
- **浏览器门禁收敛 + 重试**：四个脚本共用 `scripts/lib/launch-chrome.mjs`（超时 30s→60s、失败重试 3 次、
  固定带 `--no-sandbox` 与 `--disable-dev-shm-usage`）——那类 flake 一红，Pages 部署就不发了。

### 修复
- **`import` 曾被当成 `save` 执行**：用户点"导入模板"，应用却去存一篇笔记，**而且不报错**。
  动作分不清就会静默做错事——现在解析层带出动作，两条路各自成立。
- **`shuyonote://page/<id>` 曾被送进社区对话框**（应用自己生成的链接，接错了动作）——现在先分派。
- **来源地址只进链接 `href`**（活在 `content_json` 节点属性里）而没进纯文本 ⇒ 全文检索查不到 ⇒
  **幂等静默失效**、每次多一篇重复笔记。是**渲染级**测试抓出来的（纯函数测试看不见）。
- **minisign 公钥盒的算法字节写错了**：签名盒是 `ED`(0x45 0x44)，而公钥盒应当是 `Ed`(0x45 0x64)。
  要命的是**应用的校验器两种都收**，所以本仓所有验签测试全绿——它们证明的是"应用接受我们自己造的
  字节"，不是"应用接受真 minisign 的公钥"，而用户手里拿到的是后者。这是社区侧用**真 minisign**
  验出来的；现在盯**字节本身**（`scripts/lib/minisign.test.mjs`），夹具也重签并更新了指纹断言。
- **`.ps1` 无 BOM 的 UTF-8 会被 PowerShell 5.1 当 ANSI 读**：中文变成一个脚本 9 处"语法错误"，
  看起来像脚本坏了，其实只是编码 → 门禁拦住。
- **Windows 上没有 `zip`**、**CI 里 Chrome 启动偶发卡住**、**移动端布局脚本的变量名**（我自己收敛时漏跑的
  那一个）——三条都补了门禁或修掉。

## [1.89.1] - 2026-09-11

> PDF 阅读链路的三处根因、阅读区回到内容区；插件作者入口补齐

### 修复

- **"这份 PDF 没能打开 / The object can not be cloned."——pdf.js 会接管你传进去的 buffer**。上一版修好原生渲染后用户重开，报的却是加载阶段的新错。查下来是 pdf.js 的既定行为：`getDocument` 把 `data.buffer` 放进 `GetDocRequest` 的 transfer list（pdf.mjs 原文 `sendWithPromise("GetDocRequest", docParams, data ? [data.buffer] : null)`）——**传一次，调用方那块 buffer 就 detached 了**。而 React 18 开发模式开着 `StrictMode`，`[open, bytes]` 这个加载 effect 会"挂载 → 清理 → 再挂载"跑两遍，第二次交出去的就是已 detach 的 buffer，于是 DataCloneError（WebKit 的话术正是 "The object can not be cloned."）。这也解释了它为什么时好时坏：两遍的先后顺序决定了谁先撞上。
  - 修法：`createPdfjsEngine.loadPdf` 交给 pdf.js 的永远是**一份私有副本**（`new Uint8Array(data)`），调用方手里的 bytes 不再被"交接"走。代价是一次内存拷贝，换"重复加载不会莫名失败"——Web 端同样受影响，一并修好。
  - 加载失败的提示里补上**字节数**：文件明明 2MB 而这里显示 0 字节，一眼就知道 buffer 已经被交出去了（这句诊断本来能省掉我一轮排查）。
  - 新增门禁 `pnpm check:pdf-reload`（进 CI）：用真实 Chromium + **真实的 pdfjsEngine** 证明两件事——(1) 直接调 pdf.js 传两次同一份 buffer，第一次成功、原 buffer 长度变 0、第二次以 DataCloneError 失败（这是"为什么必须拷贝"的证据，将来 pdf.js 若不再接管，这条会红，注释也就该改）；(2) 经过引擎连续两次加载同一份 bytes 都成功、且调用方 bytes 完好。**变异验证**：把引擎里那份拷贝去掉 → 门禁以 `DataCloneError: … An ArrayBuffer is detached and could not be cloned.` 转红。
- **PDF 空白页的真凶找到了：原生渲染的响应在 macOS 上根本不是字节**。上一版把"渲染失败被吞掉"补上之后，用户截图上出现了具体原因：`Value NaN is outside the range [-2147483648, 2147483647]`——这是 WKWebView 对 `createImageData(NaN, NaN)` 这类整型参数的报错。
  - 根因：`render_pdf_page` 返回 `InvokeResponseBody::Raw`，前端按"`ArrayBuffer` + 8 字节头"解析。但 Tauri **只在能用 binary channel 的平台**把原始响应当字节送；**macOS/iOS 走的是 `format_result(Ok(Vec<u8>))`，即把字节 JSON 编码成数字数组**。于是 `buf instanceof ArrayBuffer` 为假 → 落到兜底分支 → `width`/`height` 是 `undefined` → 画布尺寸 NaN → WKWebView 抛错（Chrome 不抛，只是静默画出 0×0，也就是更早那次"看不到内容"）。**这也是为什么同一份代码 Web 端正常、桌面端空白。**
  - 修法：命令改返回 `{ width, height, rgba_base64 }`——base64 是同一份数据在 JSON 通道上最省的表达（一页 RGBA 从"几百万个 JSON 数字"变成一段字符串），且**所有平台行为一致**。前端新增 `parseNativePageResponse`（`src/lib/pdfNativePage.ts`）作为唯一闸门：兼容 `{width,height,rgba_base64}`、`ArrayBuffer`/`Uint8Array`、数字数组三种真实形状，并校验"解码后字节数恰为 宽×高×4、宽高为正整数、面积不超过 40MP"，**任何一条不过就报出具体数值**，绝不让 NaN 流到画布 API 上。
  - 顺带：Rust 侧新增 `compact_rgba` 把 MuPDF 的行对齐填充压掉（前端就是按 宽×高×4 校验的，填充会让它误判"对不上"）；原生渲染失败时**自动退回 pdf.js** 而不是留一页空白；缩放倍率在 `resolveZoomScale` / `zoomContentWidth` / 引擎入口三处都做了有限性兜底（NaN/Infinity 一律退回确定值）。
  - 验证：单测 15 条（解析器，含"NaN 宽高必须报错""字节数对不上必须报错"两条变异验证：去掉任一守卫即转红）+ 布局 2 条（同样变异验证）；Rust 侧 4 条（含用真实 mupdf 渲染 MIN_PDF 后 base64 往返、长度必须等于 宽×高×4）。另外加了一条**默认忽略的真机冒烟测试**：`SHUYONOTE_PDF_FIXTURE=<文件> cargo test --lib real_pdf -- --ignored --nocapture`，实测用户那份 2MB/17 页的 PDF 第 1 页 `461×657（stride 1844）→ RGBA 1211508 字节`，base64 往返一致。
- **PDF"打不开"的第二种静默失败：文档加载失败也会假装在加载**。用户换了一份 PDF（那个文件本身是好的，在浏览器里 17 页正常渲染），桌面端却是「加载中…」永远转 + 页码显示「第 1 / 1 页」。查下来 `loadPdf` 的 catch 是空的（`catch { setPageCount(0) }`）——于是"这份 PDF 根本没打开"和"正在加载"长得一模一样，而 `pageCount || 1` 还替它显示了一个假的"共 1 页"。
  - 现在加载失败会 `console.error` 记真实原因，舞台直接显示「这份 PDF 没能打开 / <原因> / 重新打开」；`pageCount` 为 0 时页码显示**「页数未知」**而不是"第 1 / 1 页"（替一份打不开的文档报页数是在说谎）。实测（喂一份坏 PDF）：红框 + `Invalid PDF structure.` 如期出现。
- **附件字节改走原始 IPC**：`read_attachment_bytes` 从 `Vec<u8>`（JSON 数字数组）改成 `tauri::ipc::Response`（JS 拿 ArrayBuffer）。2 MB 的 PDF 走 JSON 就是两千多万字符的文本，白白让 IPC 与 webview 各扛一次巨型 JSON 解析——图片/PDF 这类"要完整字节"的调用点都受益。（Rust 侧自己用的调用点改用一个纯函数 `attachment_bytes`，行为不变。）
- **PDF 页面"看不到内容"：渲染失败被静默吞掉了**。用户在桌面端看到阅读器打开了、页码/目录/工具条都在，就是**页面一片空白**。查下来两处光栅化路径的 catch 都是空的（原注释写着「忽略：图像加载失败不影响跳转」）——于是**"渲染失败"和"还没加载"长得一模一样**，只能靠猜。
  - 现在失败会留下痕迹：`console.error` 记下真实原因，**页块上直接显示「第 N 页没能显示」+ 原因 + 「重试」**。空白的 PDF 页是最糟的一种失败——它不报错、不提示，用户只能报"看不到内容"。实测（在浏览器里把 `canvas.toBlob` 打成返回 null 来模拟失败）：红框 + 原因 + 重试按钮如期出现。
  - 顺带把 `canvas.toBlob` 加了回退：个别 WebView（WKWebView 的画布内存限制是常见成因）在特定画布尺寸下会**静默给出 null**，导致页面图像永远出不来。现在 `toBlob` 失败就改走 `toDataURL` 再打包装成 Blob（多一步编码，换"能看见"）；「导出带批注副本」那条 JPEG 路径同理。
- **桌面端打不开 PDF：`fetch` 被 CSP 拦了**（用户反馈"无法读取 PDF，请在文件夹中打开查看"）。根因不在 PDF 阅读器本身，而在它**取字节的方式**：桌面端它走 `fetch(convertFileSrc(path))`，而 CSP 里自定义附件协议只被放进了 `img-src`（`<img src>` 能用）、**没进 `connect-src`**——于是 `fetch` 被拒，异常又被兜底 catch 成一句笼统的话。Web 平台反而没事：那里 `convertFileSrc` 返回 `blob:`，而 `blob:` 在 `connect-src` 里。**所以这是只在桌面端出现的问题。**
  - 修法：桌面端改走 **IPC 读字节**（`read_attachment_bytes`——和 Markdown / 图片预览**同一条路**，命令里会按需解密），Web 仍走 blob 那条。顺带把 CSP 的 `connect-src` 补上 `attachment:` / `asset:`（与 `img-src` 对齐）——阅读器已经不依赖它了，但"fetch 附件 URL"这条通用能力不该因为漏一项就静默不可用。
  - **错误不再被吞**：`openPdf` 的 catch 现在会 `console.error` 并**把原因写进提示**（"无法读取 PDF：附件文件不存在（可能被移动或删除）"）。此前"文件不在盘上""解密失败""命令报错"看起来一模一样，只能靠猜——这一条本身就是这次排查慢的原因。
  - 顺带把"附件文件不在盘上"的报错从"附件不存在"改成说清事实（磁盘上没有这个文件，数据库那行还在），并给这条路径补了单测（分桶布局 / 扁平布局都读得到、找不到时说清是哪一种）。
- **插件管理面板的布局坏了：标题被压成"一个字一行"**（截图反馈）。根因不在新样式，而在 `.pm-item` 是**不换行的一行 flex**：信息块（`flex:1`）与操作条（`flex:none`）被当成同一行里的两个格子，7 个按钮占掉约 380px 之后信息块只剩 **58px** —— 于是「示例插件」竖着排、`<details>` 的标题也竖着排。
  - 顺带说明：`.pm-logs` / `.pm-facts` / `.pm-audit` 这些面板一直写着 `flex-basis: 100%`（作者以为会换行），但卡片不换行，于是它们也被挤在同一行里（实测 107/478px）。
  - 修法三步：`.pm-item` 加 `flex-wrap: wrap` + `align-items: flex-start`，`.pm-item-info` 与 `.pm-item-actions` 各 `flex: 1 1 100%`。信息在上、操作在下，面板各自占整行。实测：信息块 58px → 442px、标题 5 行 → 1 行。
- **新增一条"布局"门禁 `pnpm check:panel-layout`**：用真实 Chromium 加载**真实的 `App.css`** 与一段有代表性的结构（两张插件卡 + 索引面板），量关键元素的**几何**并断言：信息块与各面板占满卡片宽度、标题没被压成竖柱、操作条落在信息块下方。它进 CI。
  - 为什么必须有：这类问题的三种检查都看不见——单元测试（happy-dom 不做布局，`getBoundingClientRect` 全是 0）、类型检查、以及"我以为我看过了"。**变异验证**：把这版修复去掉 → 10 条里 7 条转红（包括"标题被压成 5 行""事实面板 107/478px"）。

### 变更

- **PDF 阅读区改成和 Markdown 阅读器一样：留在内容区里，不再盖住侧边栏**。此前它是 `position: fixed; inset: 0` 的全屏浮层——左竖条、页面树、右栏全被盖住，读 PDF 时等于进了另一个应用。
  - 现在桌面端它**就是内容区的一种视图**：铺满 `.main`，侧边栏与右栏都留着（窄屏仍是全屏浮层——那时侧边栏本来就是抽屉）。实现上把它从"根部浮层"挪进主内容链，CSS 里从 `fixed` 改成 `.main` 这一列里的普通 flex 子项——于是它**自动继承** `.main` 上的 `padding-right` 占位规则（目录 / AI / 插件面板打开时让位），与编辑器完全同一条路，不用再复制一份宽度计算。
  - 落点规则抽成 `pdfPlacement(open, isMobile)`（`inline` / `overlay` / `none`）并配了单测：这条规则以前是浮层、很容易被"顺手改回去"，而改回去的代价恰好是看不见的那种（面板照样能开，只是把侧边栏盖住了）。
  - 「最大化窗口」按钮在内容区模式下**不再显示**：它已经在内容区里铺满，留一个按下去什么都不发生的按钮比没有更糟。
  - 门禁 `pnpm check:panel-layout` 加了一组几何断言（沙盘里放上真实的应用外壳）：阅读器不是全屏浮层、**不压住左侧竖条与页面树**、不越过内容区右边界、铺满内容区。**变异验证**：把这版 CSS 去掉 → 18 条里 4 条转红。
- **Web 版有了两条自检，发布流程里那一步也从"可选"改成"必做"**。事出有因：这次发版自检发现**国内主站还停在 1.84.5**（GitHub Pages 已经 1.89.0）——`docs/RELEASING.md` 第 ⑦ 步一直写着"可选"，于是从 v1.84.5 起就没人跟过，而没有任何东西会提醒这件事。线上 Web 版与仓库里的版本可以静默差五个版本。
  - `pnpm check:web-build`：用真实 Chromium 打开**构建产物**（不是 dev server），断言版本号是当前版本、**数据库真的初始化了**（点「新建页面」→ 编辑器起来）、`sql-wasm` 与 `pdf.worker` 这类**运行时才加载**的资源取得到、插件管理能打开且如实说明"Web 版不支持磁盘插件"、没有未捕获错误与失败请求。它进 CI（每次 push）与 Pages 部署前（坏产物不上线）。
  - `pnpm check:web-deploy`：比对**线上两个入口**的 `version.json` 与 `package.json`，并把线上 `index.html` 引用的**每个资源**取一遍——只看版本号不够：v1.84.4 那种"页面能开、功能全废"（新 `index.html` + 旧 `assets/`）正是版本号看不出来的坏法。
  - 发布说明（GitCode / GitHub release）也补上了 Web 版一节：两个入口的地址、以及"多设备同步与磁盘插件需要桌面版"这句边界。
  - **Web 版整包随发布一起上传**：`release.mjs` 现在会校验 `dist-web/version.json` 与本次版本一致，再打成 `ShuyoNote_<版本>_web.zip` 挂到 release 上（内含 `SELF-HOST.txt`：别漏掉运行时才加载的 `sql-wasm`/`pdf.worker`、`.wasm` 要以 `application/wasm` 提供）。**它不进 `latest.json`**——更新通道只认真实安装包；`--no-web` 可跳过。这样"自己托管一份 Web 版"不再需要会构建：下载整包、解压到静态服务器即可。1.89.0 的整包已经补传上去（`ShuyoNote_1.89.0_web.zip`，52.89 MB，线上 sha256 与本地逐字节一致）。
  - 打包时踩了个小坑并修掉：说明文件的**文件名**改成了 ASCII（`SELF-HOST.txt`）——macOS 的 `zip` 不给非 ASCII 名字打 UTF-8 标记，中文名到 Windows 上解出来是乱码（实测过一次）。
  - `check-web-build` 增加 `--url` 模式：**直接验线上那一份**（不起本地服务器，其余断言完全一样）。于是"部署成功"与"打开能用"之间那一步也有了自动化——1.89.0 部署后就是用它确认的。顺带修掉它自己的一个子路径 bug：主站挂在 `/app/` 下，而脚本按 `/assets/…` 去取资源会被解析到域名根，于是把"检查脚本找错地方"误报成"线上资源 404"（凡自己拼 URL 的地方都要 `new URL(…, APP_URL)`）。

### 新增

- **插件作者入口补齐：一页纸规范 + 20 行教程 + 脚手架**。分发那条链已经通了，卡住的是**供给**——按计划，市场 UI（c）挂在"≥3 个真实第三方插件"的闸门上，而在此之前"想写插件的人能不能顺利写出第一个"才是瓶颈。三件东西：
  - **`pnpm plugin:new <id>`**：一条命令生成起点（`manifest.json` + 一个**零权限**就能跑的命令 + 一页 README）。刻意不生成"示例大全"（模板越长越要删），也**不替作者声明权限**（`permissions: []` 起步，缺什么自己加——生成一个"顺手要 5 项权限"的模板等于教人先把权限要满）。生成后**当场跑一遍作者 CLI**，不通过就以非零退出：脚手架自己生产废品是不可接受的。
  - **[`plugin-index-spec.md`](docs/plugin-index-spec.md)（公开规范，一页纸）**：最小可用索引、字段表与限制、应用会强制的规则（体积/解包/顺序）、两级签名（索引 / 发布者，含 TOFU 与换 key 的规矩）、两级撤回（版本 / 密钥，都离线生效）、发布三步 + 本机演示工具。清单里的"社区上线当天就能托管一份索引"从此有一条能照着走的路。
  - **[`plugin-first-plugin.md`](docs/plugin-first-plugin.md)（20 行写第一个插件）**：脚手架 → 目录结构 → manifest 与 `permissions` 的**三种写法**（不写=基线全给 / `[]`=一项不给 / 列出=只给这些）→ 第一个命令 → 要读笔记时怎么加权限 → 装进应用跑一遍 → 出问题看哪里 → 发布。目标是那个老验收标准：**只看文档、不读源码**。
  - 配套：生成物 `plugin-api.md` 头部加了"相关文档"（教程 / 规范 / 配方 / 政策）；CI 增加脚手架冒烟。
- **顺着写教程抓出三个真问题**（都是"文档说一套、应用做一套"那一类）：
  1. **作者 CLI 把 `permissions: []` 说成"未声明 → 基线全给"**，而应用侧（Rust `resolve_permissions`）对空数组是"一项都不给"——**正好相反**。作者会据此以为自己的插件拿到（或没拿到）一堆权限。现在 CLI 分三态说清，并加了一条**跑真 CLI 子进程**的测试钉住"CLI 与应用口径一致"。
  2. **示例插件里有一个 `"commands": [...]` 字段，而 `Manifest` 结构体根本没有这个字段**（命令是顶层 `register(...)` 跑出来的）——serde 默认忽略未知字段，于是它静静躺了好几个月，还教坏了照着抄的人。现在 CLI 会提醒"应用不会读这个字段"，并对 `commands` 专门给出正确做法；那个字段也从示例里删掉了。
  3. 教程里我第一版写的是 `api.pages.list({ limit: 10 })`，而真实签名是 `api.pages.list(10)`（位置参数）。**写教程时逐条对着 `plugin-api.md` 核**——这一步抓出来的错比"review 一遍"多得多。
  4. 另加一条文档门禁：公开规范里的那段"最小可用索引"会被**同一个 Rust 解析器**解析一遍（`include_str!` + 抠出 ```json 代码块），文档与实现从此不能各说各话。

## [1.89.0] - 2026-09-11

> **把「插件从哪来、是谁给的、还能不能用」这条链补齐。** 1.88.0 立起了索引与安装；
> 这一版补上它周围那几件事：**多源订阅**（一组索引，随时切换、一次检查全部）、
> **按发布者密钥撤回**（key 被滥用时能止损）、**事实清单**（治理里唯一能自动化的那块：
> 摆事实、不评分）、**内容指纹**（装完之后那份文件有没有被改过），
> 以及两份治理文档（开发者政策 + 安全政策里的插件一节）。
> 另外修了两个不显眼但会悄悄失效的问题：macOS 读内存不再起 `ps`，
> Linux 侧页大小不再写死 4 KiB（16 KiB 页的内核上，看门狗本来会少算四倍）。

### 变更
- **「一条订阅失败不影响其它」这句承诺，现在真的有测试盯着**。上一版把逐条检查的循环抽成不依赖 `AppHandle` 的形式（`check_subscriptions_into`），于是它可以对着两个**环回服务器**跑：一个正常索引（2 个插件、其中一个比已装的更新、还带一条撤回）、一个 404。断言四条：好的记成成功且数字对（`plugin_count=2`、`updates_available=1`）、坏的记成失败且错误里看得出是 **HTTP 404**、好的**没有**被拖下水、以及**撤回记忆被刷新**（"它说了什么我就记住什么"这句也一并验了）。
  - 写这条测试时踩了一个值得记的坑：第一版把失败的那条排在**后面**，于是"一条失败就整批中断"这个变异**照样能过**——因为前面那条已经记完了。把失败的那条排到最前（`added_at` 更大），变异才转红。顺序在这里是有意义的，代码注释里写清楚了。
  - 顺带修一处 Tauri 的硬约束：逐条检查里每个数据库操作都**单独取一次锁**，锁不跨 `await`（`MutexGuard` 不是 `Send`，而命令的 future 必须是）——所以多了一个 `lock_db(&Db)` helper，`conn(State<Db>)` 与它共用同一把锁的实现。

### 新增
- **「装完之后被改过吗」：安装时记下内容指纹，事实清单里能对**。下载时我们验 `sha256`、验发布者签名，但装到盘上之后那就是用户自己的目录了——此前没有任何东西能回答"它还是当初装下来的那一份吗"。现在安装完成时算一次目录内容指纹（只由相对路径与字节决定：**改名也算变化**，mtime/inode 不掺进来，否则每次读都"被改过"，这条事实就变成噪音），写进 `plugin_install.content_hash`（这一列此前是**死字段**——建了没人用，现在它有了真实含义）。
  - 事实清单里多一条，三种情况分开说：`内容与安装时一致（指纹 xxxxxxxx）` / `内容与安装时不同（安装时 xxxxxxxx，现在 yyyyyyyy）` / **`没有安装时的内容指纹可对（这一版之前装的），所以无法判断`**——最后这条必须说出来，否则用户会把它读成"没被改过"。作者自己改插件也会显示成"不同"，那同样是真的：它确实不是当初装下来的那一份。
  - 测试：Rust 三条（指纹只由内容决定——同样的内容在不同时刻读出来必须一样、改一个字节就变、**改名也是变化**、改回去能回到原指纹；三种文案各自说对话且都带可核对的前缀）。变异验证：把相对路径从哈希里去掉（改名/加文件就看不出来） → 那条转红。

### 变更
- **多源订阅：一组索引，可增删、可一次检查全部**（M11.11a 的「多源索引」部分，规范 §3.3）。此前每换一个索引都要重新粘地址与公钥，应用也不记得你订阅过谁。现在「从索引安装」面板顶部是**订阅列表**：备注/域名、签名公钥状态、上次检查结果（成功时写明「N 个插件，其中 M 个可更新」），点一条即切换过去拉取；「检查更新」一次把所有订阅拉一遍，**哪条挂了就说哪条挂了**（一条失败不影响其它，逐条记在自己的 `last_error` 里）。
  - **它仍然不是商店**：没有推荐、没有排序、没有评分、**不内置任何官方索引**，索引内容永远现场拉——用一份过期的清单做判断（"可更新"、"已撤回"）比不判断更糟。订阅只回答"从哪里找插件"，取消订阅**不会**卸载任何东西。
  - **可更新数跟安装判定同源**（共用 `install_action`）：界面说"可更新"、点下去却报"拒绝降级"这种不一致，比不显示更糟——所以同版本（重装）与降级都不计入。检查时顺带把撤回记忆刷新一遍（订阅的意义之一就是"它说了什么我就记住什么"）。
  - 订阅存后端（`plugin_index_subscription`，含公钥与上次结果），不是 localStorage：它是应用的既有事实，也该跟着数据走。加订阅时先校验 URL（只许 https，回环例外）与公钥形状——存错了会让之后每次检查都失败在验签那一步，而错误看起来像"索引有问题"。
  - 测试：Rust 三条（增删查 + 同 URL 重复添加只更新、**只有更新的版本算"可更新"**、失败的订阅记下自己的错误且不覆盖上次成功的数字）+ 前端 6 条（三种状态分开说、失败时**不许**混进上次的可更新数、标题备注优先、加载/添加/取消都刷新、检查有失败必须点名、全部成功报总数）。变异验证：把"更新的版本"放宽成"非降级" → 那条转红。

### 变更
- **macOS 读子进程常驻内存改成系统调用，不再起 `ps`**（M11.13 的一处错误取舍被纠正）。RSS 看门狗每 100 ms 轮询一次，而此前 macOS 上是 `Command::new("ps")`——每个在跑的插件都要持续付 fork+exec 的代价（本机实测每次约 1.5 ms、200 次约 290 ms），还依赖 `ps` 在打包环境里存在。现在走 `proc_pidinfo(PROC_PIDTASKINFO)` 一次系统调用（200 次约 0.2 ms），libc 本来就在依赖树里，于是这两条一起消失。
  - 顺带修掉一个**会悄悄失效**的错误：Linux 侧读 `/proc/<pid>/statm` 时页大小写死了 4 KiB。16 KiB 页的内核（Apple Silicon 上的 arm64 Linux、部分发行版）会让读到的常驻内存只有真实值的四分之一——看门狗据此判"没超限"，也就是**拦暴走的那一层悄悄失灵了，界面和日志还显示正常**。现在用 `sysconf(_SC_PAGESIZE)`（缓存一次）。
  - 两条新测试：读数**量级**要合理（读错单位——页数当字节、KiB 当字节——正好会落在断言之外）；读 200 次必须在 50 ms 内完成（系统调用约 0.2 ms，起进程约 290 ms，两头都不靠运气——**变异验证过：换回 `ps` 这条就转红**，第一次阈值定 400 ms 时它居然还能过，实测把 `ps` 的真实开销量出来才定到 50 ms）。
- **整条分发链有了一条从头走到尾的测试**。此前每一段都有自己的测试（索引解析、签名、`sha256`、解包、安装、记账），但**接起来**那一段只有人读过。为此把安装核心从 `AppHandle` 上解耦（改成吃"插件根目录 + 数据库连接"），于是可以在测试里用真夹具、真环回 HTTP、真子进程 discovery 走完：拉索引 → 下载 → `sha256` → 发布者验签 → 解包 → 下钻包装目录 → discovery（真起子进程）→ 落盘 → 记账 → 固定发布者密钥，再验"同版本重装会报出替换了哪一版"与"明确降级被拒"。

### 新增
- **插件的「事实清单」：治理里唯一能自动化的那块**（M11.11b）。插件管理里每个插件多了一个「事实」按钮，摆出**可查证**的东西：安装来源（本地文件夹 / zip 包 / 索引（域名）/ 随应用附带）、体积（目录大小 / 文件数 / 入口大小）、声明（权限清单、是否走了"旧 manifest 没声明权限"的基线授权、订阅了哪些事件），以及**静态扫描**看得出来的事实：出现 `eval(` / `new Function(`（会在运行时构造并执行代码）、大段连续编码文本（通常是内嵌资源或打包产物）、超长单行（压缩后的代码）、看起来在联网的写法。
  - **刻意不评分、不给结论**：一个假的安全感比没有更糟，而文本匹配也抓不住真正聪明的恶意代码。面板第一行就把这个边界写在用户眼前：「这是事实清单，不是安全评分……它抓不住真正聪明的恶意代码」。**事实必须是看得出来怎么来的**——所以在哪里出现、出现几次、多长，都写进那句话里。
  - 顺带一项对所有插件都成立、也值得让用户知道的**平台事实**：本版本插件的全部能力都作用于本机数据，**没有任何联网能力**（所以任何"联网写法"都只会是死代码，扫描会指出来）。
  - 测试：Rust 两条（干净源码不编事实、动态代码 / 编码段 / 超长行 / 联网迹象各自报对且带上可核对的细节；零代码插件只报"没有一行可执行代码"这一条）+ 前端 3 条（来源说人话、打开时拉数据、**拉失败不把上一个插件的数据留在屏幕上**）。
- **两份治理文档**（b 里不能自动化的那部分）：[插件开发者政策](docs/plugin-policy.md)——不审核也不假装审核、六条底线、必须写的三件事、撤回与换密钥的规矩、以及应用会摆出哪些事实；[SECURITY.md](SECURITY.md) 补上插件相关一节——我们特别关心什么（越权 / 绕过草稿 / 从插件进程拿到密钥与路径 / 逃出资源上限 / 供应链 / 偷偷联网）、撤回作为止损手段、以及**已知且不打算修的边界**（少报无用报告）。

- **按发布者密钥撤回**（M11.11b 补齐：发布者签名的另一半价值）。索引可以在顶层声明 `revokedKeys`（被撤回的发布者公钥 + 原因 + 时间）：**撤回一把密钥说的是"它签的东西都不作数了"**——没有这一条，签名只能证明"是谁签的"，不能在被滥用时止损。
  - 三条路一起收口：索引里**由这把 key 签的条目直接不可安装**（理由写明"发布者密钥已被索引撤回：…"）；**已装插件**如果当初固定的就是这把 key，**运行被拦下**（错误码 `publisher_key_revoked`）；**安装新包**时同样先看这把 key 有没有被撤回——被撤回连"验签通过"都不必给，那不是用户此刻该关心的事。
  - **离线也生效**：撤回的密钥落库（`plugin_revoked_key`，按指纹索引），不再依赖"下次还来拉索引"。与版撤回同一套语义：用户可以说「仍然使用」（索引拥有者不是用户的上司，这一层的作用是让他知道并明确表态），表态被记住后不再拦，但界面照旧如实显示。
  - 界面上两件事被分开说：**撤回一个版本**（「已被索引撤回，运行已被拦下：…（撤回的是 vX）」）与**撤回一把密钥**（「签名它的发布者密钥已被索引撤回：…（指纹 xxxx-xxxx-xxxx-xxxx）」）——严重程度不同，不能混成一句话。索引视图里也会列出「这份索引撤回了 N 把发布者密钥：…」，撤回了**谁**是要让用户看到的。
  - 索引解析顺手收紧：`revokedKeys` 里的公钥形状不对就拒（否则"撤回"会静默失效——永远匹配不上），同一把 key 重复撤回也拒。
  - 测试：Rust 六条（记住撤回并拦这把 key、别的 key 不受影响、用户表态后不再拦但记忆还在、索引条目被判不可安装且视图列出被撤回的 key、**运行闸门**、**安装前拦下**）+ 前端 6 条（两种撤回的文案必须一眼能分开、原因缺失不留空、列出撤回了哪几把、确认框说清"撤回一把密钥意味着什么"、取消则不写）。变异验证：让"已忽略"永远成立 → 两条转红。

## [1.88.0] - 2026-09-11

> **插件分发的协议层落地：一个 URL 就能装插件，装完还会升级、还会被撤回、还会记住发布者是谁。**
> M11.11a 与 M11.11b 的技术核心一起发：**索引协议 + zip/URL 安装**（先校验后落盘）、
> **升级 / 重装 / 拒绝降级**（先备份后动手，失败回滚）、**离线撤回列表**（索引说过「这个版本不该
> 再用」，离线也拦得住）、**发布者公钥固定**（TOFU：换了密钥就拒绝安装，并摆出新旧指纹）。
> 一句话：分发这件事的**协议**与**信任**都立起来了，只剩市场 UI 与治理部分。

### 新增
- **发布者公钥会被记住：换了密钥就拒绝安装**（M11.11b 第二块——发布者签名 + TOFU）。索引现在可以给每个插件声明 `signature`（对**包字节**的 minisign 分离签名）与 `publisherKey`（发布者公钥，两者必须成对出现）。安装前按它校验：不对就拒。
  - **说清它到底证明了什么**：key 来自索引，所以它**证明不了"发布者是谁"**——它证明的是"这个包与这份索引里声明的那把 key 一致"。真正的约束力在**第一次之后**：装成功之后把 key 固定下来（TOFU，和 SSH 的 `known_hosts` 一个思路），此后同一个插件**换了 key 就拒绝安装**，并把新旧指纹一起摆给用户看。**索引被换掉/被改，也换不掉你已经固定过的那把 key**——这才是它买到的东西。
  - 指纹是**后端算的**（解码后 42 字节的 sha256 前 16 位，按 4 位一组显示成 `xxxx-xxxx-xxxx-xxxx`），前端不另算一份：两个不一样的指纹恰好会让用户在最需要判断的时候判断错。
  - **用户是最终决定者**：确认无误后点「信任新密钥并安装」→ 带上显式同意（`trustNewKey`）重试，换掉信任记录并在插件日志里留一行「用户信任了新的发布者公钥：旧 → 新」。这条路径**必然经过确认框**：换信任对象是这一屏里最重的动作，两个指纹都要摆出来，并写明"可能换了密钥，也可能索引被动过"。
  - 索引解析也跟着收紧：`signature` 与 `publisherKey` 只给一个是**索引自己的矛盾**，直接拒；形状不对的公钥早拒（否则会变成"每次安装都失败在验签那一步"，而看起来像"签名不对"）。
  - **"自己签的包，自己验得过"这条端到端验收补上了**（此前几轮一直如实记着这个缺口）：本机与 CI 都没有 `minisign` 可执行文件，`tauri signer` 在这个环境也起不来，所以加了一个**测试向量生成器** `scripts/minisign-fixture.mjs`——用 Node 的 Ed25519 加一份**带官方向量自检**的 BLAKE2b-512 实现，签出一个真包，产物落在 `src-tauri/tests/fixtures/`（一个真 zip + 两把一次性密钥各自的签名）。用一个**独立实现**签出来的向量喂我们自己的校验器，比"同一份代码签、同一份代码验"更有说服力；它当场就抓出了我签名脚本里的一个真错误（全局签名我签的是 74 字节的整个盒子，而规范要求签 64 字节的签名本身）。**注意**：这只是测试夹具，正式签名仍然请用 minisign 本体。
  - 测试：Rust 十条（指纹稳定/文件形式与裸 base64 同指纹/换一个字节就不同、签名与公钥必须成对、包字节的签名校验（官方向量 + **我们自签的夹具**）、**夹具指纹写死在断言里**（改夹具或改算法就会红）、首次固定 + 一致 + 换 key 判成 Changed + 别的插件不受影响 + 形状不对要报错、接受新 key 后按新的比、**真包真签名走安装那一关：通过 / 改一个字节即拒 / 没声明 key 就整段跳过**、**包签名有效但签发者换了 → 必须用户明确同意，同意后 A 反而成了"变了"的那一个**） + 前端 10 条（三种签名状态各说各的话、公钥变了要同时摆出两个指纹、按钮变成「信任新密钥并安装」、确认框里写明这是替换信任对象、以及只有确认后才带 `trustNewKey`）。变异验证：让"与固定的 key 一致"永远成立 → 两条转红。

- **撤回会被记住：索引说"这个版本不该再用"，离线也拦得住**（M11.11b 的第一块——应用侧离线撤回列表）。此前"已撤回"只在**拉索引的那一刻**显示一次：用户要是不再联网、或者那份索引整个下线，撤回就形同不存在，手里那个有问题的版本照跑不误。
  - **记什么**：拉索引时把被撤回的条目落库（`plugin_revocation`：谁、哪个版本、为什么、什么时候看到的）。只有元数据，没有用户内容。
  - **拦谁**：**运行与安装两条路都拦**，且拦的是**那个版本**——索引后来发的修好的新版本不受影响（撤回撤的是版本，不是这个插件）。错误里带上原因与出口：「已被你订阅的索引撤回：…。你可以在插件管理里选择「仍然使用」，或者卸载它」。
  - **用户的上司是他自己**：「仍然使用」这条路必须存在——索引拥有者不是用户的上司，这一层的作用是**让他知道并明确表态**，而不是替他把插件关掉。确认框里写明代价（"撤回记录不会被删除，插件管理里会一直标着「你选择继续使用」"），表态被记住后不再拦，但界面照旧如实显示，不装作没这回事。
  - **一处刻意的语义**：同一个版本的撤回再看到一次，用户的表态保住（刷新索引不该复活它）；而换成**另一个版本**的撤回是新事实，会重新问他一次——否则一句「我知道」会顺着插件 id 无限延长到将来所有版本上，那正好是撤回最该起作用的时候。这条有专门的测试钉着。
  - 插件管理里那一行会显示成醒目的红框（已拦下运行）或中性色（你选择继续使用），并给「仍然使用」按钮；拉索引时每条撤回也会写进对应插件自己的日志（日志面板是按插件开的，挂在一个不存在的 id 上等于没人看得见）。
  - 顺带把"运行前的三道闸门"（**禁用 → 声明扩张 → 撤回记忆**）收进一个 `run_gates`：三条各自都对应一次真实的事故类型（禁用插件照样被跑、插件被换成更大声明后静默拿到新权限、有问题的版本撤回后照跑），而它们的判定只需要一个连接和一个 manifest——不必把整个命令（要 AppHandle）搬进测试。现在这三条有测试与变异验证。
  - 测试：Rust 六条（从索引记下撤回、只拦那个版本且离线也拦、用户表态后不再拦但记忆还在、刷新索引不复活已忽略的表态而换版本的撤回要重新问、全貌列表、**三道闸门一起跑**）+ 前端 6 条（三种状态的文案、原因缺失不留空、确认框里的代价、取消则一个字节都不写）。变异验证：把撤回闸门的版本参数改掉 → `run_gates` 那条转红。

- **插件能升级了：同 id 再装一次不再是一条死路**（M11.11a 的缺口补上）。此前同名插件已存在时一律报「同名插件已存在」——于是索引里出现第二版的那一刻，「安装」就变成了点不动的死胡同（要先卸载再装）。现在按版本判断该做什么：
  - **升级 / 重装**：整体替换，**先备份再动手，装不上就回滚**——备份放系统临时目录（插件目录会被扫描，多出来的备份目录里也有 `manifest.json`，会被当成"第二个同名插件"），跨卷也没关系（用的是拷贝不是改名）。回滚失败时**不删备份**，并把路径写进错误里（那是用户唯一还能拿回旧版本的地方）。
  - **明确降级一律拒**（`2.0.0 → 1.9.9`）：装一个更旧的版本几乎总是误操作，而代价是"功能悄悄退回去"，事后极难发现。要降级就先卸载——那是个明确的动作。版本比不出来时（作者写 `1.2` / `v2` / 日期串）**不拒**：那种情况下"谁更新"本来就无从判断，而用户已经明确选了这份包。版本比较与索引的兼容性判定共用同一个 `parse_version`，避免两处各有一套。
  - **升级不会把用户的启用状态冲掉**（`record_install` 冲突时不动 `enabled`），而授权快照同样不动——新版本要是多声明了权限/事件，`approval_state` 立刻就是 `required`，宿主会在用户「重新确认」之前**拒绝运行**它，安装结果里也会带上这个状态。
  - 界面：索引条目按已装版本变成「安装 / 升级到 vX / 重装 vX」，已装更新版本时按钮点不动并写明"要降级请先卸载"；确认框在升级时单独摊出「**这次新增了哪几项权限**」（连同理由）并说明"确认之后才会恢复运行"；装完的提示分三种说法（新装 / 已升级到 vX（原 vY）/ 已重装），不再一律说成"已安装"。
  - 插件日志里会留一行「已更新：1.0.0 → 1.1.0（来源：…）」，声明变大时另有一行 warn。
  - 测试：Rust 三条（版本判定：逐段比较、预发布尾巴、比不出来时不拒；替换会换掉内容且**删掉新版本里没有的旧文件**；**新版本入口文件加载失败 → 磁盘上仍是能跑的旧版本**）+ 前端 13 条（版本比较与后端同口径、四种动作、新增权限只算多出来的、确认框的升级文案、按钮文案、已装更新版本时点不动、安装提示的三种说法）。变异验证：去掉回滚里的还原 → 转红；去掉"已装更新版本不给装"的判断 → 转红。

- **插件分发的协议层落地：一个 URL 就能装插件**（M11.11a：索引协议 + zip/URL 安装 + 索引签名）。此前装插件只有一条路——把目录拷进插件目录、或者用「从文件夹安装」。现在多了一个**索引**：一份静态 JSON（`plugin-index.json`），可以放在任何地方（托管站 release / Pages / 企业内网 / 自己的服务器），用户在「插件管理 → 从索引安装（给 URL）」里填地址即可看到条目（来源、版本、体积、许可、**权限 + 理由**）并安装。
  - **拿到的每一条都经得起复查**：先下载 → 按索引里的 `sha256` 校验（对不上直接拒）→ 解包到临时目录 → 校验 manifest → 才拷进插件目录；`size` 与实际不符也拒。**任何一步失败都不留半个插件目录**，不会出现"装到一半、那个 id 被占住、连重装都不行"。
  - **索引签名**（阶段 1，沿用 updater 的 minisign 习惯）：用户在地址旁填一个公钥（裸 base64 或 `minisign.pub` 内容都认），索引旁必须能取到 `.minisig` 且校验通过，**取不到签名也算失败**——否则"签名服务器挂了"就成了绕过校验的开关。**应用不内置任何"官方索引"**：信谁是用户的选择（自托 = 自担），界面把来源（拥有者 + 域名）与签名状态（**验过 / 没验过**，两种颜色）都摊开，确认框里写明「索引没有人工审查」。
  - **发布者签名不在这一版**（`signature` 字段属于阶段 2）：索引里带了它，界面只会显示「带了、未校验」，不会假装已经归因到发布者——那是 M11.11b 的活。
  - **下载这一层的防线**：只允许 https（例外是本机回环地址，给自托调试）；索引 4 MiB / 签名 64 KiB / 插件包 64 MiB 上限，**读取途中**也守（只看 `Content-Length` 会被"不报长度慢慢灌"绕过）；重定向落地地址要再查一遍；`http://localhost.evil.com` 这种"看着像本地"的域名按外网处理。解包侧：zip-slip / 绝对路径 / 反斜杠 / 符号链接 / 文件数超限 / 解压后体积超限一律拒；`zip -r pkg.zip my-plugin/` 那种多包一层目录的常见产物会自动下钻（且只在"恰好一层且里面有 manifest.json"时下钻，其余不猜）。
  - 「从文件夹安装」旁边新增「**装 zip 包**」，走同一条安装路径（同一套校验顺序）。
  - 测试：Rust 12 条（索引解析与合规拒载、撤回/需要更新版本只在界面显示但不可装、**界面与安装判定同源**、sha256 不符、zip-slip / 绝对路径 / 体积与文件数上限、多包一层自动下钻、来源地址白名单、**真签名验过 + 内容改一个字节即拒 + 换成别的 key 也拒**、以及跑在回环 HTTP 服务器上的下载上限与非 2xx 报错）+ 前端 10 条（来源显示、签名状态不许含糊、权限理由缺了要写出来、确认框文案、地址草稿的容错）。变异验证：去掉读取途中的体积上限 → 那条转红。
  - **本地就能走通这条路**：`node scripts/plugin-index-demo.mjs weekly-review 8787` 会把示例插件打成 zip、只监听 `127.0.0.1` 就地生成一份索引，把打印出的地址填进面板即可完成一次真实安装（明文 http 只允许本机回环地址，正是给自托调试留的）。文档里的样例索引 `docs/plugin-index.example.json` 由一条 Rust 测试盯着——规范改了而样例没同步就会红。
  - 一处**如实记下的缺口**：本机没有 minisign 可执行文件、`tauri signer` 在此环境起不来，所以验签测试用的是 minisign **官方测试向量**（签的是 4 字节 `test`）——它证明这一层真在验签，但不等于"我们自己签的索引自己验过"。发布者签名（b）之前应当在真机上补一次真签名验收。

- **插件运行也能被复盘了：崩溃与峰值内存进审计**（M11.13 阶段 4 的可观测项）。之前审计里只有"能力调用"（插件碰了什么），看不到"这一次命令/事件跑完是什么结局、吃了多少内存"。现在多了一类**运行记录**（`host.run`）：结局 + 错误码 + **峰值常驻内存**；插件管理里的「活动」面板把它们显示成「命令运行 / 事件运行」+「峰值内存 X MiB」+「完成 / 错误码」。
  - **记哪些**：命令每次都记（用户点一下才跑、量小，正是他要复盘的）；**事件只在失败时记**——事件是后台高频行为（每次保存 × 每个订阅插件），每条都记会把 500 条容量的审计环灌满、把真正想看的能力调用挤掉。
  - 一个诚实的细节：插件**抛错**在宿主这一层是"跑完了、结果是一句话"（shim 把异常转成返回值），所以运行记录会按消息前缀把它认成**失败**（`plugin_error`）——否则审计会把这个插件记成"一切正常"，而那正是最误导的。更干净的做法是让 shim 回一个结构化标志（要动 ABI 生成物），留待有需要时再做。
  - 测试：Rust 两条（跑完一次命令后有 `host.run` 记录、`ok` 且**峰值内存真的读到**；抛错记成失败、错误码落在注册表；成功的事件**不**灌记录、失败的事件要记）；前端 4 条（`host.run` 说人话、峰值内存格式化、状态标签区分"ok/完成"、读不到读数时什么都不显示）。修掉两处受影响的旧断言（同一插件现在会多一条运行记录，能力审计按能力过滤）。
  - **仍待做**：Windows 的 RSS 读数、内核强制的硬上限（rlimit / Job Object）、打包产物手工验收。

### 变更
- **「取消」现在是真的终止插件，而不是"不再等它"**（M11.13 / D4 落地）。此前命令面板里的取消只是让界面不再等：结果被丢弃（无半途写入），但插件的代码还在后台跑完。现在前端发起调用时带一个 `runId`，点取消会调新命令 `cancel_plugin_run`，后端凭它找到**那一刻的宿主子进程并真的杀掉**。
  - 说清楚是"被你终止的"：后端把这次结束判为 `cancelled: 已终止插件（用户取消）`（而不是伪装成 `plugin_crash`），前端据此丢弃结果、**不弹错误**（取消是用户自己的动作）；提示文案从"已取消等待；插件代码可能仍在后台跑完"改成"**已终止插件**"。
  - 收尾干净：运行登记/注销都在 `run_via_host` 里成对发生，取消标记用掉即删——不会出现"取消了一个已经结束的运行"或"下一条命令莫名其妙被标成取消"。
  - 测试：store 三条（取消会带上 runId 调 `cancel_plugin_run`、后端以错误结束时按"已取消"处理且不弹错误、后端说"已经跑完了"也不报错）+ Rust 一条端到端（无限问能力的插件 → 登记 → 取消 → 立刻返回且错误里说"已终止"、**同时断言不是超时也不是内存看门狗动的刀**、标记与登记都被清干净）。变异验证：把取消里的 `kill` 去掉 → 那条转红（第一次写的版本太弱、被变异测试抓出来了，已加强）。
- **测试里"进程内执行插件"的面已清零**（D7 的债）：lib 测试里还剩 13 处直接调解释器入口（`run_command` / `run_event`），它们跑的是子进程内部那个入口、没有 IPC 传输。现在全部迁到生产那条路（两个薄适配器让它基本是一次改名；`collect_insert_request_from_plugin` 改成从返回值取插入文本——那个值现在产生在子进程里）。测试里已**没有任何**直调解释器入口。

### 新增
- **进程级资源兜底：RSS 看门狗 + 子进程环境白名单**（M11.13 阶段 3b 主体）。这两条补的是"就算前面几道都漏了，也不许把机器吃干 / 不许让插件在环境里捡到东西"。
  - **RSS 看门狗**：子进程跑插件期间每 100 ms 读一次它的常驻内存，超过 256 MiB（D6 拍板）就直接杀，并按 `out_of_memory: …常驻内存超过上限（256 MiB），已终止` 报错。Boa 侧的内存预算（限流分配器，64 MiB）先兜一道，但预算只统计走我们那条分配路径的量——碎片、原生用量它管不到，这一层是那条边界之外的兜底。读数：Linux 读 `/proc/<pid>/statm`，macOS 借系统 `ps`（不为这一件事引 libc/libproc）；**Windows 还没做**（要 `GetProcessMemoryInfo`），如实记在方案 §8.2。
  - **环境白名单**：子进程用 `env_clear()` 起，只回填"起得来"必需的少数几项（动态加载器的 `LD_LIBRARY_PATH`/`DYLD_*`、AppImage 的 `APPDIR`/`OWD`、Windows 的 `SystemRoot`、以及 `PATH`/locale/临时目录）。**应用自己的变量——尤其 token/密钥类——一律不递**。彻底清空是不行的：Linux/AppImage 上少了 `LD_LIBRARY_PATH`，子进程会死在动态加载器里（我们起的是同一个二进制），这个取舍写在代码注释里。
  - 实测（release 档、macOS）：空闲宿主子进程 **10.5 MiB**、跑一个分配约 4 MB JS 数组的插件峰值 **30.4 MiB**——256 MiB 的默认值对正常插件很宽松，拦的是暴走型。
  - 测试：环境白名单（构造出的 `Command` 里只有白名单键 + 应用环境里的 `*_SECRET` 不会被递过去）、RSS 读数（自己的进程读得到且为正、不存在的 pid 返回 `None` 而不是猜）、**超限即杀**（把上限调到 1 字节 → 必然 `out_of_memory` + 进程确实消失）。变异验证：把看门狗里的 `kill` 去掉 → 超限那条转红。
  - **仍待做**（方案 §8.2 记着）：Windows 的 RSS、内核强制的硬上限（Linux rlimit / Windows Job Object，现在这层是轮询兜底）、崩溃与峰值 RSS 进审计、取消接前端按钮、13 处进程内测试迁移、打包产物手工验收。

### 修复
- **测试并行跑时的假失败：审计环是进程级的，两条审计测试会在"清空之后、断言之前"被别的测试清掉**（CI 上真的红了：`audit_is_scoped_per_plugin_and_capped` 断言"缓冲必须封顶（我推的 505 条都在）"时只剩一条）。切流之后每个走能力的测试都会真的经过父进程推审计，撞车概率因此变高。
  - 修法：给"会走能力的那段"加一把**可重入**的测试串行锁（`capability_test_guard`）——整段测试（自己的 `clear` + 断言）持锁，测试装置（`call` / `run_*_in_host_for_test`）内部也拿同一把（同线程重复加锁不死锁）。两条审计测试顺便**改成走生产那条路**（此前它们直接调进程内解释器入口，正是 D7 不允许的分叉）。
  - 连跑 6 轮 `cargo test` 全绿（此前并行下 5/5 红）。
  - **留下的债如实记着**：lib 测试里还有 13 处直接调 `run_command` / `run_event`（进程内、无 IPC），按 D7 也该迁走，留待下一轮与 3b 一起做——见[方案 §8.2](docs/plans/2026-09-10-plugin-host-isolation-plan.md)。

## [1.87.0] - 2026-09-10

> **插件的最后两个入口 + 插件跑进独立进程。** 三件事：**触发面补齐**（插件命令现在能出现在
> 文件列表右键菜单与编辑器工具栏里，M11.8 全部落地）、**事件面补齐**（上一条已随 1.86.0），
> 以及最重要的——**插件不再与应用同进程**（M11.13 隔离：纯解释器子进程 + 能力走 IPC 回来，
> 超时即真终止）。另有若干处「说了做不到」与「文档查不到」的地方被门禁与注册表钉住。

### 修复
- **插件超时不再"只是不再等它"——现在是真的终止它**（M11.13 阶段 3a）。此前到点只是让调用方返回，那个线程与它起的宿主子进程会继续跑到自然结束：用户看到"已超时"，插件还在后台跑。现在到点就杀子进程（顺带收摊工作线程），并把这次调用判为 `timeout: …超时（>5s），已终止宿主进程`。
  - 崩溃语义分清：子进程**异常退出**（原生崩溃 / abort）报 `plugin_crash` 并带上退出码或"被信号终止"，与"协议/管道坏了"分开说——前者是插件作者的 bug，后者是宿主的问题，不该混成一句"插件没回结果"。
  - 为此给 `HostClient` 加了共享句柄（`HostKiller`）：父进程要能在一条线程死等它时、从另一条线程杀掉它（`std::process::Child::kill` 需要 `&mut`，所以句柄放进 `Arc<Mutex<_>>`）。
  - **错误码归一到注册表**：此前宿主自己造了 `plugin_budget` / `plugin_timeout` 两个码，作者文档里根本查不到；现在统一用注册表里的 `out_of_memory` / `timeout`，并给"崩溃"补了一个正式码 `plugin_crash`（含说明）。顺带把 Boa 的循环预算（`RuntimeLimit: Maximum loop iteration limit exceeded`）也归到注册表的 `loop_limit`——按文档找那个码原本是找不到的。
  - 测试（都会失败于旧行为）：死循环插件在预算内返回 `timeout` 且消息里说明"已终止"、崩溃（`--crash-on-run` 测试开关）报 `plugin_crash` 且带退出状态、**跑一半被杀**时调用立刻返回且不留孤儿进程；变异验证：把 `kill` 去掉 → 超时那条转红。
  - **仍未做（3b）**：三平台 OS 级上限（rlimit / Job Object）+ RSS 看门狗、env 清空、取消接前端按钮、打包产物手工验收。见[方案 §8.2](docs/plans/2026-09-10-plugin-host-isolation-plan.md)。

### 变更
- **插件现在跑在**独立进程**里（M11.13 阶段 2 完成：能力 RPC 上移 + 切流）。** 这是这一轮最重要的变化：插件的 JS 不再与应用的数据库、解密密钥、插件目录同进程——子进程是**纯解释器**（读一帧、跑 JS、回一帧），每一次 `api.*` 都走 IPC 回父进程，由父进程查库、校验权限、记审计、把写操作变成待确认草稿。
  - 切流范围：命令（`run_plugin_command`）与**事件派发**两条路都改走 `run_command_via_host` / `run_event_via_host`（装好运行上下文 → 起子进程 → **同步回答**子进程的每一次能力调用 → 合并两边的产出）。
  - **进程内执行路径已删除**（D7）：协议里的 `cap_mode` / 假应答（`cap_stub`）都没有了，只剩"子进程问、父进程答"一条路；那 14 处直接调 `run_command_timeout` / `run_event_timeout` 的测试**全部迁到生产这条路上**（测试自己起真子进程），176 个 lib 测试 + 7 个集成测试全绿——否则"两条路语义有差异"会恰好两边都测不到。
  - 实测开销（release 档、热启动、本机 macOS）：**进程启动 + 握手 ~5 ms**；**每次能力调用 ~0.1 ms**（20 次共 1.9 ms）；一次事件派发 ~4.6 + 1.5 ms。命令是点一下才跑，无感；事件路径（每次保存 × 每个订阅插件）会在阶段 4 的基准里盯。
  - 顺手修掉一处切流才会暴露的坑：结构化返回里的 `insert` 走的是**父进程**的能力 `editor.insertText`，而 `__insert(...)` 是**子进程**的 JS 原生函数——两边都要收，否则"插入文本"会静默丢掉（两条测试当场转红）。
  - **仍未做（阶段 3）**：超时**还是"放弃等待"**（`with_timeout` 语义未变），真正的"超时/取消 = 杀进程"、崩溃语义收口、三平台 OS 级上限与 RSS 看门狗、env 清空都还没做；打包产物上的手工验收（§6.3）也还没做。进展与实测见[方案 §8.2](docs/plans/2026-09-10-plugin-host-isolation-plan.md)。

### 新增
- **M11.13 阶段 2a：能力调用走 IPC 回父进程的通道打通**（仍是内部基础设施，**生产路径一行没变**）。阶段 1 里子进程的能力调用只有假应答；现在协议多了 `Cap` / `CapResult` 两帧，子进程每调一次 `api.*` 就把请求发回父进程、父进程查完再回值。
  - 关键分工没有变：**数据访问、权限校验、审计、写中介全部留在父进程**——子进程只是"问"。它没有库、没有密钥、没有路径，这一点从阶段 1 起就没变过。
  - 父进程侧的入口是 `HostClient::run_with_server(req, server)`：`server` 就是"能力怎么回答"，由调用方给（下一轮接 `dispatch_capability` 与恢复出来的 `RunState`）。文档里写死了那条铁律：**`server` 绝不能在持库锁时等子进程**（它是被同步调用的，子进程此刻正阻塞等这个回答）。
  - 集成测试三条：**值真的往返**（插件 `api.pages.count()` 拿到父进程给的 `7`、`api.kv.get()` 拿到父进程存的值，且父进程能断言收到了哪两次请求与什么参数）、**错误原样进插件的 JS**（插件能 `catch` 到 `bad_args: …`，而不是整次调用变成"插件坏了"）、**没接能力服务时说的是真原因**（消息里带 `cap_no_server` 与具体能力名，而不是一句笼统的"执行出错"）。变异验证：把 RPC 优先级拿掉 → 三条转红。
  - **为什么拆成 2a / 2b**：2b 一动就是"应用整体换执行方式"（命令与事件两条路都要切），而按 D7 不留进程内后端，那 8 个直接调 `run_command_timeout` 的测试**必须一次性迁完**；半切的状态最坏——一条路进程内、一条路子进程，能力语义有差异时两边测试恰好都测不到。所以先把通道打通并测住，下一轮一次做完"切流 + 迁移 + 删旧路径"。进展与限制见[方案 §8.2](docs/plans/2026-09-10-plugin-host-isolation-plan.md)。

### 新增
- **M11.13 阶段 1：插件宿主子进程化的协议与骨架**（内部基础设施，**没有调用点、功能零变化**）。方案里那 6 个待拍板的问题一并拍了（逐条采纳原文建议，见[方案 §8.1](docs/plans/2026-09-10-plugin-host-isolation-plan.md)）。这一阶段的边界意义：从此**不可信代码跑的进程里没有密钥、没有数据库、没有路径**。
  - `--plugin-host` 分流放在 `run()` 的**第一行**（在任何 Tauri / 单实例初始化之前）——放后面在 macOS 上会多一个 Dock 图标、single-instance 会把子进程当成"第二个实例"。
  - 传输是**同二进制 re-exec + 长度前缀 JSON**（4 字节大端 + UTF-8 JSON）：打包/签名/公证都不变；父进程一死管道就断，子进程的 EOF 语义免费拿到。
  - 子进程是**纯解释器**：读一帧 → 跑插件 JS → 回一帧。能力调用暂时回**假应答**（`cap_stub`，seam 落在 `dispatch_capability` 的最前面、先于任何数据库访问）；阶段 2 改成 RPC 回父进程，权限校验/审计/写中介仍然只发生在父进程那一侧。
  - `HostClient`：起进程、**先握手再发请求**（否则可能把"还没起来"误判成"跑完了"）、协议版本不一致直接拒绝、帧有 16 MiB 上限；`Drop` 兜底杀进程（**不留孤儿**）。
  - 测试：协议层 5 条单测（往返、跨写切分、超限拒收、坏帧报错而不是卡住、超限不写半个）+ 集成测试 4 条（**起真子进程跑真插件 JS**、错误语义、协议版本、drop 不留孤儿——最后一条正是方案 §6.3 的手工验收项）。CI 从 `cargo test --lib` 扩到 `cargo test`：集成测试要编译 bin 并起子进程，只有进了 CI 才有价值。
  - **已知限制（如实记着）**：阶段 1 没有墙钟超时与 OS 上限（属阶段 3），也**没有任何调用点**——父进程仍走进程内那条路。

### 新增
- **触发面第四档：`editor.toolbar` —— 插件命令进入编辑器顶部工具栏的「⋯」菜单**（与「导出 Markdown / HTML / PDF」同一处）。**M11.8 至此全部落地**：`/` 菜单、页面列表行菜单、文件列表右键菜单、编辑器工具栏四个入口都通了，加上事件面 7/7、命令参数、结构化返回、插件设置。
  - 为什么走「⋯」菜单而不是那排图标按钮：工具栏上本来是一排 28px 的图标，而**插件给不出图标**——一排一模一样的 🔌 只会更难认，文字项在这里正合适。注册表的 desc 把这条限制如实写给作者（不让人以为能自定义图标）。
  - **"当前页"是正在编辑的这一页**，所以省略 pageId 的能力调用（`api.blocks.list()` 之类）直接作用在它身上；带参数的命令照旧转交命令面板（表单只实现一份）。菜单跑完即收起（否则挡住正文）。
  - 示例 `page-to-md` 同时声明 `page.context` 与 `editor.toolbar`：一行 JS 没改，列表里点哪页就导出哪页、工具栏里按当前页导出。

### 新增
- **触发面第三档：`file.context` —— 插件命令进入文件列表的右键菜单。** `register({ id, title, run, menus: ["file.context"] })` 之后，在文件管理器里右键任一附件就会多出一组「插件命令」。
  - **入参由宿主给**，走的是已有的 `argsJson` 通道（与导入触发同一套，**没有新 ABI**）：`{ fileName, size, mime }`。**刻意不给绝对路径**——插件本来就没有读文件的能力（能力表里只有 `files.list` / `files.export`），把 `path` 递过去只会让人以为能读，那是最容易写出"在我机器上能跑"的插件的地方。
  - **"当前页"是这个文件所在的那一页**（不是你现在打开的那一页），所以省略 pageId 的能力调用（`api.files.list()` 之类）直接作用在它所属页上。
  - 这个入口**不渲染参数表单**：用户已经用"点了哪个文件"表达过意图，弹表单只会把刚拿到的文件信息丢掉。所以组件层在有宿主入参时**不再转交命令面板**，校验器也会提醒声明了 `params` 的命令（`menu_host_args_ignores_params`）——两条都有测试，含变异验证。
  - 与 `page.context` 共用同一份 `PluginMenuItems` 与同一套过滤规则；`.plugin-menu-*` 样式写成与容器无关的一份（行菜单与右键菜单里长得一样）。示例 `attachment-report`（教学示例：报告附件信息）。
- **页面列表的行菜单顺带进了文件管理器**：那里右键页面时走 `page.context`、右键文件时走 `file.context`，两个入口不会互相漏。

## [1.86.0] - 2026-09-10

> **插件体系补完。** 三件事：**声明式贡献面**（零代码插件的视图现在有两种落点：浮层 / 右侧常驻面板）、
> **触发面与事件面补齐**（插件命令进入页面列表的行菜单；`import.finished` / `sync.completed` 真的会发了），
> 以及此前攒下的 **UI 打磨**（侧栏拖拽收起、关于弹窗瘦身）。另有若干处「说了做不到」的地方被门禁钉住。

### 修复
- **插件被暂停后的「重新确认」按钮在桌面端点了没用**（自授权快照上线起）：`approve_plugin` 有前端契约、有 API、有按钮，**Rust 侧却忘了进 `generate_handler!`**——桌面点下去只有 `command approve_plugin not found`（web 平台的 stub 让它看起来一切正常）。这条直接影响"声明扩张后能不能恢复"：插件被暂停、用户点了按钮还是暂停。已补上注册。
  - 这个缺口能存在，是因为 `check-web-commands` 只查了**一个方向**（Rust 有 → web/契约必须有）。现在补上反向：**CommandMap 有的，桌面 Rust 必须注册**；确实是 web 专属的要显式登记并写明理由（`request_persistent_storage`、`export_wiki`）。
- **命令面板里的「导出当前空间为 wiki」在桌面端必然失败**：静态 HTML wiki 导出目前只有 web 平台实现（Rust 侧没有这条命令）。宁可不显示也不给一条必然失败的入口——该入口现在按平台收口（`when: () => !isDesktopPlatform()`），并有测试钉住两端。

### 新增
- **触发面第二档：`page.context` —— 插件命令进入页面列表的行菜单。** 用法是 `register({ id, title, run, menus: ["page.context"] })`：那行菜单里（**在行上右键同样是它**）会多出一组「插件命令」，与内置动作之间有一道分隔。
  - **关键语义：这次运行的"当前页"是用户点的那一页**，不是"现在打开的那一页"。所以 `page-to-md` 一行 JS 都没改，就能导出列表里随手点的一页——如果传错成"当前打开的页"，「导出这一页」导出的是别人，那比没有这个入口更糟（这条专门有测试）。
  - 入口渲染统一走新组件 `PluginMenuItems`：只列**启用中**的插件、带参数的命令不在这里渲染表单而是转交命令面板（表单只实现一份）、跑完把结果如实回显（草稿确认/导出对话框/toast 都在 `runPluginCommandWithUi` 里）。会越来越多的入口各写一份过滤逻辑必然漂——某处忘了"只取启用中的插件"，停用的插件就在那一处继续露脸。
  - 用户可见性：插件管理现在列出「命令会出现在：…」。菜单标题取自注册表的新生成物 `src/lib/capabilities/menus.meta.ts`（前端不手抄 id→标题，那样必然漂）；还没实现的入口（`file.context` / `editor.toolbar`）如实标着"宿主还没接"，校验器也会告诉作者"写了现在也不会出现"。
  - 作者侧：`PluginMenuName` 现在含 `"page.context"`（不进类型包的入口连名字都写不出来——与事件同一套机制）。

### 新增
- **事件面补齐 7/7：`import.finished` 与 `sync.completed` 现在真的会发。** 这两个事件在注册表里挂了一整轮，标记是 `hosted: false`——作者照文档写了 `on("import.finished", …)`、启用了插件，**却永远收不到**（校验器会提醒他，但那份声明仍然是白写的；它们也不进类型包，`on` 的名字都写不出来）。现在都接上了。
  - 它们和 `page.saved` 那种"用户做了个动作"不同，是**后台**事件：同步由自动同步每 5 分钟跑一轮、附件导入可能由别的界面发起，**用户看不到它们有没有发生**——这正是插件能以只读方式帮上忙的地方。
  - 只在**单一咽喉点**播报：`api.syncNow` / `api.syncWorkspace`（全仓 5 处同步调用都从这里过）与 `api.importAttachmentFiles`（4 个界面 + 编辑器 4 处都从这里过）。逐个调用点加必然漂——和这轮快捷键那次"两条路径各写一遍"是同一类错。
  - 播报规则都有测试：用户取消选择（导入返回空）不播报；同步**整次失败**不播报（那时叫醒插件、插件按"完成"去处理反而更糟，比如清掉本地待同步队列），部分成功只累加**成功那些**的数字；一次调用只播一次（多工作空间**求和**，不是每个空间叫一遍）。
  - 注册表口径跟着收紧：**不再允许 `hosted: false`**——要么接上、要么从注册表删掉（新增门禁测试钉住）。那条"宿主不发的事件不算订阅、且要明确告知作者"的保护改用**合成声明**继续覆盖，不会因为注册表里暂时没有这种事件就失去测试。
  - **升级影响（如实说明）**：已装且启用、又声明过这两个事件的插件，会在下次扫描时被判为「声明扩张」而**暂停并显示「重新确认」**。这是对的：以前那两个订阅从不触发，现在真的会跑代码了，用户该重新看一眼——顺带也证明了授权快照那条链是活的。
  - 新增示例 `activity-digest`（活动摘要）：把两件后台事记成一条摘要（日志明细 + 同步真有推拉时提示一次，累计计数存插件自己的数据区）——零笔记权限，只有 `kv:own`。

### 新增
- **声明式视图的两种落点：`views[].placement`（M11.9 收尾——面板的更多形态）。** 零代码插件此前只有一种显示方式：命令面板点开一个**浮层**。但浮层是"看完了就关"的形态，而"待整理清单 / 周回顾 / 写作时的参照表"这类东西**本来就该常驻**——每次都要开一次浮层、关一次浮层，那不是插件的错，是宿主只给了一种形态。
  - `"placement": "rail"` → **右侧常驻面板**：与正文并排、右侧竖条上占一个按钮、与 AI / 目录 / 评论**互斥**（一次只开一个抽屉）、桌面主区让位（窄屏整屏叠加，与其它抽屉同一条规则）。两条行为契约各有测试钉住：**点行不关面板**（常驻面板的用途就是连续查看）、**数据跟着页面走**（在别处改完一篇，表格跟着更新，不用关掉再开）。
  - 两种形态**共用同一张表**（新 `PluginViewTable`：查询、列、汇总、点行打开那一页完全一样），差别只在开在哪里、关不关。此前浮层里那份渲染逻辑被抽出来共用——否则同一个插件会因为落点不同而看到不同的表。
  - 口径与既有白名单一致：落点不认识**不拒载**（按 `overlay` 处理，视图永远打得开），校验器给出提醒并说明按什么处理；形态写错（写成数字/对象）会让整份 manifest 解析失败，所以是**错误**并直指是哪一项。Rust 校验器、作者 CLI、前端三处白名单同名同值（`overlay` / `rail`）。
  - 作者可见性做全三处：作者 CLI 的视图清单印出「→ 浮层 / 右侧常驻面板」、应用内插件管理列出「会加上这些视图」（`rail` 会往界面右侧加一个按钮，不说明的话用户只会看到一个不明来历的图标）、命令面板入口文案区分「插件视图：/ 插件面板：」。示例 `reading-board` 两种落点各示范一个（「最近更新」浮层 + 「本月新增」常驻面板）。
  - 这一条同时是对 M11.10（沙盒 UI 插件）启动闸门里那句话的正面回答：**"多数「我要一个插件面板」应当由声明式渲染器满足"**——现在它能满足了。

### 新增
- **侧栏：拖分隔条到底就直接收起；工具条顶部那个开合按钮现在桌面也常驻。** 原先这条链在桌面上只通一半——
  - **拖到底收不起来**：拖动只夹在 240–460px，想"把侧栏让出来"只能去点图标或按快捷键。现在继续往左拖过 180px 就收起（阈值取在最小宽之下 60px，留出余量免得手抖就收掉；判断在 `lib/sidebarDrag`，纯函数有单测）。收起时**不写宽度存档**——存档留着原宽度，下次展开还是原来那么宽，而不是一条 120px 的细缝。
  - **收起之后找不回来**：那个开合按钮（工具条最上面、标题「收起/展开侧栏」）原本 `display: none`，只在窄屏出现，理由是"桌面点活动图标也能开合、还有 hover 提示"。但那是**隐式约定**（提示只有 hover 才出现），而且拖拽收起后同样没有可见入口。现在它常驻——这是"侧栏还能找回来"的唯一可见保证。

### 修改
- **能力注册表门禁新增「参数口径」一条：声明 ⟷ 代码必须一致。** 这一轮手工撞到 5 处"文档说的和做的不是一回事"，其中**参数口径**这一类最坏也最难自己发现——`required: true` 而代码按可选读，作者省略参数不会失败、只是行为与他读到的不一样；`required: false` 而代码用 `arg_str` 读，作者照文档省略就直接收到 `bad_args`。两种都只坑作者、不坑写代码的人。
  - 门禁做法：按括号配对从 dispatch 的 match 块切出每条能力的 arm，看它怎么读参数（`arg_str` = 必填 / `arg_opt_str`·`arg_i64`·`args.get` = 可选 / `scope_arg` = `scope`），与注册表的 `required` 对照；再检查 desc 里**该参数那一段窗口**有没有「必填 / 可选 / 省略」这类与标记相反的说法。两个方向都实测过：植入"声明必填、代码按可选读"与"声明可选、代码按 arg_str 读"都能被逐条指出。
  - 顺手修掉审计出来的两处：`blocks.append` 的 desc 写着 `pageId (必填)` 而它一直是可选的（与刚修的 `backlinks.list`/`files.list` 同一类）；`settings.get` 的 desc 没写参数说明，与其它能力不一致。
  - 审计结论：**参数口径在代码层面本来就是全一致的**（22 条能力逐条比对无差异）——出问题的都在文字层。

### 修改
- **「关于」弹窗瘦身 + 版面配平**：去掉中文名「数友笔记」（只留 `ShuyoNote`）与那行产品说明（"本地优先 · 类 Notion 的知识管理笔记应用…"）。随之把只服务于这两行的 `APP_NAME_ZH` / `APP_DESCRIPTION` 常量与 `.about-desc` 样式一并删掉，不留没人用的死代码。窗口标题（桌面 `lib.rs` / Web `main.tsx` / `index.html` 静态标题）里的中文名**未动**——那是另一个界面。
  - 少了文字之后版面会"空"，所以按**间距与层次**重新配平：logo 从 88px 收到 76px（原尺寸是为两行标题配的比例）、名称升到 22px 成为唯一焦点、头部底部留出 18px（正是被删掉那句说明原先提供的呼吸——少了它第一段的分隔线会紧贴版本胶囊）、胶囊字号收到 11.5px 不抢焦点、logo 圆盘加一圈内描边（浅色主题下纯色圆盘容易糊成一团）。段落节奏与原来一致（首段 16px + 其余 14px）。
  - 新增 `src/components/aboutDialog.test.ts`（2 个，渲染级）：钉住"头部只剩 logo + 名称 + 两枚胶囊""名称行里不该再有别的元素""`.about-desc` / `.about-name-en` 不该回来"——版面被改歪不会再无声无息。

> **第一批「能直接用」的一方插件 + 顺手修掉一个把整类插件卡死的能力缺口。**

### 新增
- **一方参考插件**（分发策略里「一方先行」那一级）——都能直接装来用，也都进了回归测试：
  - `weekly-review`（周回顾）：一键把最近 N 天动过的页面汇成一篇「回顾」草稿；天数/条数走**命令参数表单**，没填就退回插件设置——参数表单第一次出现在示例里；
  - `page-to-md`（当前页导出 Markdown）：点「导出」把当前打开的页面写成 `.md`（保存位置由你选）；
  - `eye-care-theme`（护眼）与 `high-contrast-theme`（高对比，投屏/老花）：零代码主题；
  - `stale-triage`（陈旧页巡检）：找出 N 天没更新的页面并批量打 #待整理——**一次运行产出多条草稿、汇总成一次确认**，是"批量改也安全"的示范；
  - `orphan-pages`（孤立页面巡检）：逐页查反向链接，找出没人链过去的孤岛，生成清单草稿；
  - `csv-table`（CSV 转表格）：导入 `.csv`/`.tsv` → Markdown 表格草稿（带引号/换行的容错解析）；
  - `page-status`（页面状态）：当前页一键标状态，**有「状态」属性就写属性、没有就用同名标签兜底**（插件不能新建属性定义，所以降级而不是失败）；
  - `search-collect`（检索汇总）：关键词检索 → 一页清单草稿；
  - `reading-board` 从教学示例升级为「查询条件引用用户设置」的可用看板。
  - `examples/plugins/README.md` 相应分成「能用的（一方先行）」与「教学示例」两张表。

### 修复
- **修掉一个把整类插件卡死的缺口：`api.blocks.list()` 此前必须显式给 `pageId`，而插件又拿不到当前页 id**（`api.page.current()` 只给 content_json）。结果是「能往当前页写，却读不到当前页」，大纲 / 改写 / 导出当前页这一整类插件都做不了。现在省略 `pageId` 就是**当前打开的页面**，与 `blocks.append` / `tags.add` / `backlinks.list` / `files.list` 一致（顺手把 `backlinks.list` / `files.list` 描述里那句与事实不符的「pageId (必填)」也改对了）。这是写 `page-to-md` 时撞出来的——API 的验收本来就该由「真的写一个插件」来做。
- **修掉第二个被压出来的缺口：`api.pages.list()` 不返回 `created_at`**（写「孤立页巡检」时发现的：`updated_at` 会被编辑刷新，判断"这页是不是刚建的"只能靠创建时间；`weekly-review` 也因此说不出"这几天新建了几篇"）。给返回值**加一个字段**是非破坏性的（插件读不到就别读），比新加一条能力便宜得多，所以直接补。
- **补齐作者文档的 13 个空白格子**：22 条能力里有 13 条没有 `desc`，作者文档的能力表因此有 13 个空描述——而那份文档的定位是「只看这一份就能写出插件」。现在全部补齐，并把能力注册表门禁从「只要求 `ai:true` 的能力有 desc」扩到**全部能力**：这类"没人报错、但文档是空的"缺口，只能靠门禁兜住。
- 记录一个**还没修**的相邻缺口（带证据）：插件拿不到当前页的 **id 与标题**——`page-to-md` 只能用日期给文件命名。候选修法是加一条只读能力 `api.page.meta()`；等第二个插件也撞到再动（不为一条插件加能力）。

### 修复
- **关掉一个已上线的信任缺口：插件更新后新增权限/事件不再静默生效。** 插件是磁盘上的一个目录，更新它的方式就是「把新文件盖进去」，而权限每次运行都从 manifest 重读——于是用户当初在「没有事件、只读一项」的前提下点了启用，更新后它可能已经在后台收 `page.saved`、读全部页面，**而用户完全看不到**。这不是"多给了一项权限"的小问题：用户同意的那份东西已经不等于跑起来的那份东西，而这套体系卖的就是「用户敢装」。
  - **授权快照**：用户点「启用」的那一刻，宿主把他看到的那份声明（权限 + 事件，排序后的集合）记进 `plugin_install.approved_json`（一次幂等迁移加列）。比较时只认**新增**：收敛声明（删权限/删事件）不打断用户——他当初同意的是更多东西，缩减不会让他多担风险。
  - **后端强制**（不是界面提醒）：声明扩张后，`run_plugin_command` 直接返回 `approval_required`，事件派发也跳该插件并写进插件日志——**事件恰恰最该拦**，那是用户没点任何东西、插件自己在后台跑的情形。
  - **放行只有一条路**：插件管理里点「重新确认」。刻意**不**复用"启用"开关——用户要做的是「看了新增的那几项再确认」，点一个与权限无关的开关不会让他意识到自己同意了新东西。提示条会说清新增了哪些权限/事件、以及你当初同意的是哪一版。
  - **存量插件补记一次（grandfather）**：升级前装的插件从来没有"同意过某份快照"这一事实可查，一律暂停等于升级后所有插件集体停摆——那才是拿用户当测试。所以首次扫描时按当下声明补记，**之后**的扩张才受约束。
  - 只对**启用中**的插件跟踪：禁用中的插件根本不跑，没有什么需要现在同意；顺带避免作者工作流被噪音打断（插件装在那儿还没启用、作者一边改 manifest 一边点「校验」，不该每次编辑都被要求确认）。
  - 新增后端命令 `approve_plugin`、`PluginMeta.approval`（`required` + 具体新增项 + 用户当时同意的那一版）；命令面板里这类插件的入口会带上「（需重新确认）」——后端拒绝执行时给出的也是同一条明确原因。

### 新增
- **新能力 `api.files.export(fileName, content)`**（权限 **`export:files`**，风险 medium）：把内容保存成文件——**用户点「保存」才写**。
  - **它不直接写盘**：调用只是**登记**一次导出请求，命令跑完后宿主**逐个弹系统保存对话框**。与写笔记的草稿确认同一个中介思路：**插件申请、用户决定**；点了取消就什么都没写，而这一点如实回报（把「取消」算成「完成」就是骗人）。之所以这么做还有个硬约束：插件跑在后台线程上，而系统对话框只能主线程弹。
  - **插件给不出路径**：`fileName` 只是建议的名字（目录部分会被去掉、限长），存到哪里由用户在对话框里定。所以这条能力**不是「写任意路径」**——它没有那个自由度，也就没有那个风险。
  - 上限：**单文件 4 MiB、一次运行最多 4 个**（超出抛 `quota_exceeded`，插件可以 catch 后自行改写提示）；同名只保留第一次登记的那一份；**事件里无效**（事件没有保存对话框可弹，请求被忽略并写进插件日志）。
  - **ABI 上刻意没走另一条路**：给结构化返回加一个 `export` 副作用面。那会让「导出」成为一个特例通道，也绕开了权限/逐次校验/审计。写盘本来就该受这些约束，所以它进的是能力注册表——由此自动得到：权限声明、逐次校验、审计记录、类型包、作者文档。
- **`kind: "export"` 触发**：manifest 声明 `"triggers": [{ "kind": "export", "extensions": [".md"], "command": "my-plugin.exportMd" }]`，命令面板里多出「导出：用「插件名」保存为 .md」；点一下就是「跑命令 → 弹保存对话框」。与导入触发共用同一份声明与同一套扩展名规范化（`kind` 只认注册表里的值）。
- 示例 `examples/plugins/index-export/`：读页面清单 → 生成 Markdown 索引 → 用户选位置保存（演示「只读能力 + 导出」的组合）。
- 作者文档新增 §4.11.1（导出：权限、中介语义、上限、事件里无效），作者 CLI 同步这套检查。

### 修改
- 校验器：导出触发若**显式声明了权限却没写 `export:files`** → 提醒一句（否则用户点下去只会看到权限不足）。

### 测试
- Rust 新增 4 个：只认新增（同版本号、顺序变化、收敛声明都不该打断用户）、启用记快照 + 扩张后暂停 + 重新确认后放行 + 你同意的是哪一版、存量插件补记一次且之后受约束、走基线授权的**老 manifest 不会自己跟自己"看起来像新增"**。
- 前端新增 5 个（`src/lib/pluginApproval.test.ts`）：新增项必须摊在文案里（用户是据此判断的）、只有事件也要说、没有版本信息不留空括号、`needsApproval` 只认 `required`。
- Rust 新增 5 个（导出）：只登记不写盘（并验证"文件名里的目录部分被去掉"、目标路径确实不存在）、缺权限被拒、文件名/内容为空的 `bad_args`、体积与数量上限（直接调能力函数卡边界——在 JS 里造 4 MiB 字符串会先撞到插件自己的 64 MiB 内存预算，这条边界必须单独测）、文件名清理的边界（Windows 结尾点、控制字符、纯点）、导出触发的权限提醒。
- 前端新增 9 个（`src/lib/pluginExports.test.ts`）：扩展名解析、保存对话框选项、以及四种结果文案（全成功 / **全取消要说"没有写任何东西"** / 部分取消 / 有失败要带文件名与原因）。

> **M11.9 收口：声明式视图的参数化（零代码插件也能「用户可配」）+ 渲染加固。**

### 新增
- **声明式视图的参数化**：视图的查询字段除了写死，还能**指向一个设置**——
  `"query": { "updatedWithinDays": { "fromSetting": "recentDays" }, "limit": 20 }`。
  用户在「插件管理 → 设置」里改了值，视图下次打开就按新条件查。
  - 意义在于**"用户可配"不再必然意味着"必须有代码"**：设置表单由宿主渲染、宿主校验、宿主落库（`plugin_settings`），视图也由宿主渲染——两端本来就在宿主手里，接上之后声明式这一档才算真的够用（也是 M11.10「先穷尽声明式」那道闸门最缺的一块）。
  - **默认值只有一处**：设置声明里的 `default`（刻意不在视图那边再放一个，两个默认值必然漂）。没设过、也没 `default` → 该字段按「没给」处理（宿主默认行为）。设置表单仍然是宿主渲染的，插件依然读不到它（没有代码）——是宿主在渲染时把值解析进去。
  - **值不可用时按「没给」处理，绝不抛错**（视图永远打得开）；但写错的地方由校验器明确指出：引用的设置不存在 = **错误**；类型产不出这个字段要的值（例如数字字段引用布尔设置）= **错误**；`select` 的候选项不在白名单里 = **错误**（这条最阴——界面看着完全正常、筛选永远按默认来）；文本设置驱动数字/枚举字段 = 提醒；声明了设置却没有任何视图引用它 = 提醒。
  - 查询字段的**形态**只有两种（字面量 / `{ "fromSetting": "key" }`），写成别的（例如 `"limit": "20"`）会让整份 manifest 解析失败。为此校验器新增一层看**原始 JSON** 的形态检查：直接说清是哪一项、该写成什么——而不是让作者看到「必须声明 views 或 theme 之一」这种把人引向反方向的提示。
  - 前端新增纯函数 `resolveView` / `viewNeedsSettings`（`selectViewRows` 现在**只接受已解析的视图**，类型上就堵住"忘了先解析"）；视图浮层在设置读到之前**不画表**（否则用户会先看到一张没按他设置过滤的表）。示例 `examples/plugins/reading-board/`（原本就有的零代码示例）改成真实的参数化用法：两个设置 + 一张按设置查询的表。
  - 作者文档新增 §4.9.1（由注册表生成），作者 CLI 同步这套检查（含「settings 引用视图」的 `--json` 输出）。

### 修改
- **修掉一个静默失效的坑：视图查询的 `updatedWithinDays` / `titleContains` 从来没生效过。** 结构体字段是 snake_case，却漏了 `#[serde(rename_all = "camelCase")]`——而**作者文档与示例写的都是 camelCase**，于是这两个字段被 serde 静默丢弃（`kind` / `sort` / `limit` 单字段名两种写法同名，所以看不出问题）：文档说"最近 30 天"，实际从来不筛。现在按文档的 camelCase 解析，并顺手用 `alias` 收下 snake_case 写法；Rust 与前端各有一条测试钉住这条链路（前端 `PluginView.query` 也随之统一成 camelCase）。
- **声明式校验补上「加载器会不会拒」这一步**（原先只有逻辑档有）：manifest 解析失败、而各条具体检查又恰好都没报时，报告会显示 ok=true，可应用其实拒载——作者以为没问题，装上去才发现。
- **`select` 候选项的短写法现在真的能用**：作者文档 §4.8 给的是 `"options": ["最近更新", "标题"]`，但类型只认 `{ value, label }`，于是文档里那个例子**会被加载器拒载**（而且当时是静默的）。现在两种写法都收。
- 白名单外的 `kind` **按「没给」处理**（即不筛），与文档承诺的"写错的值只是那一项按默认处理"一致；此前它会被当成过滤条件，结果是一张空表。

- **根部补上渲染错误边界。** 事故的杀伤力不在"崩了"，而在"崩得毫无信息、也没有恢复入口"——所以分三层收口：
  - `main.tsx` 最外层包一道：App 自身（或任何没有自己边界的子树）渲染期抛错时，用户看到的是**错误文本 + 「重新加载」**（`components/AppCrashScreen.tsx`），而不是白图；文案里明确说"笔记没有受影响、内容仍在本地"，避免用户误以为数据丢了。
  - App 根部的浮层各自隔离（`components/PanelBoundary.tsx`）：**命令面板 / 插件视图 / 插件管理各自一道**——它们渲染的全是插件声明的数据（列、设置、查询、校验报告），是根部最可能崩的几个；其余浮层共享一道兜底。崩掉的那个浮层就地留下可见提示（`.panel-error`：谁崩的 + 原始错误文本），**其余界面照常可用**。刻意**不静默吞掉**错误：静默只会让排查变猜谜。
  - `ErrorBoundary` 顺带两处修正：`fallback` 支持函数形式（拿得到错误对象，整屏兜底靠它显示错在哪）、`label` 决定日志前缀；错误改在 `getDerivedStateFromError` 里就存下，兜底屏**第一次**渲染即显示真实错误（原先要等 `componentDidCatch` 的 `setState`，用户可能先看到一版「未知错误」并照着它反馈）。

### 测试
- Rust 新增 6 个：参数化视图零问题且设置进报告、各类参数错误的分档（未知设置 / 类型产不出值 / 候选项不在白名单）、形态写错时给出具体哪一项而不是"没写 views"、**文档写的 camelCase 字段真的被读到**（这条测试在修 rename 之前会失败——实测 `left: None`）、`select` 候选项两种写法都能装、以及"加载器会拒就必须报错"。
- 前端新增 12 个：`resolveView` 的取值优先级（字面量 / 用户设过的值 / 设置声明的 default / 按"没给"处理）、值不可用（非数字、0、白名单外的 sort/kind）、取整、不修改入参、解析后能直接喂给 `selectViewRows`、`viewNeedsSettings` 的判定；以及 `src/components/errorBoundary.test.ts` 的 3 个（边界内崩溃时**边界外的兄弟节点继续渲染**、就地提示带着原始错误文本、没出错时边界透明、函数式 fallback 拿得到错误对象）。

> **M11.9 第三档：导入触发（manifest `triggers`）**——插件能接住用户选的文件，**不需要新能力、也不需要新命令**。

### 新增
- **导入触发**：manifest 声明 `"triggers": [{ "kind": "import", "extensions": [".md", ".csv"], "command": "my-plugin.importMd", "title": "用 X 导入" }]`，命令面板里就多出一条「导入：用「插件名」打开 .md」。
  - 点击 → 系统文件选择器（按声明的扩展名过滤）→ **宿主**用现成的 `readTextFile` 读内容 → 把 `{ fileName, content }` 当 `argsJson` 交给 `run_plugin_command`；**用户取消选择就什么都不执行**（不弹错、也不拿空内容跑一次）。
  - **它与既有的「参数」通道同源**，所以权限模型与写中介**原样成立**：插件拿到内容后仍然只能通过 `api.*` 产出（写能力照样出草稿、照样要用户确认）。这条通道**不是数据通道**——插件要读笔记数据仍然只能用 `api.*`（宿主逐次校验权限与参数）。
  - **读文件的是宿主，不是插件**：插件里依然没有 `fs` / `fetch`，内容只是这一次调用的入参；`fileName` 只给**文件名**（不含路径）——插件没有文件能力，完整路径对它无用，却会白送用户的目录结构。
  - `kind` 目前只认 `import`（声明在注册表单一事实源里，与 `menus` 同一类事实）；`extensions` 一律规范化成 **`.md` 这种小写带点**形式（`"MD"` / `".MD"` / `" md "` 都等于 `.md`，去重、限量），不合法的一律**不接**（含空格 / 分隔符 / 通配符只可能是写错，猜着接住会变成"这个插件连 xx 文件都吃"）；`title` 不写就用默认文案。
  - 入口出现在命令面板的「导入」分组；插件管理里如实列出「会接住这些文件」（用户该在启用前就知道它会干什么）。**不新建面板**（与插件视图一样，复用命令面板）。
  - 零代码插件（`runtime: "declarative"`）声明 `triggers` **不生效**（它没有命令可调）：加载时一律不渲染该入口（否则用户点下去只会看到「命令不存在」），校验器会明确告知。
- **`MAX_ARGS_BYTES` 16 KiB → 1 MiB**（`src-tauri/src/plugins.rs`）。它是**行为的界**——够装下常见的文本 / 表格文件（一本几万字的 md、一张几千行的 csv），又不让单次调用携带不可控的数据量；**不是「参数必须是短值」的语义**（按错的意思去调这个常量会后患无穷）。注释里同时写明它**不是安全边界**（参数只流进插件自己的 JS），也**不是数据通道**。
- **作者工具链同步**：作者 CLI 镜像同一套触发检查（`--json` 也带规范化后的扩展名，CI 拿得到"用户实际会看到哪些入口"）；作者文档新增 §4.11（由注册表生成，`kind` 表不手写）。
- 示例 `examples/plugins/md-outline/`：选中 `.md` 抽出标题、新建一篇「大纲：文件名」页面——**宿主读文件 + 写能力照样出草稿**，被 `cargo test` / 作者 CLI / 示例检查三处钉住。

### 修改
- **触发校验做成独立函数、两档各显式调一次**（与主题检查同一个理由：此前在主流程里插条件分支已经错过一次——把声明式的早退嵌进了 `if !declarative`，逻辑档的检查全被截住）。严重度按「用户会不会白点一次」分：**`kind` 不认识 / `command` 为空 = 错误**（入口根本不会出现，或点了必然失败）；**`extensions` 为空或不合法 = 提醒**（宿主忽略该项，插件本身装得上）。
- 另在 discovery 之后**单独查一次「触发指向的命令是否真的注册了」**：命令 id 写错或忘了 `register` 时宿主什么都不报，用户点下去才看到「命令不存在」——作者不该靠用户点一次才知道。顺带提醒「这条命令声明了参数表单，而导入触发不会渲染表单（入参就是 `{ fileName, content }`）」。
- 命令面板的候选列表 `flat` 补齐了 `viewItems` / `importItems` 依赖（此前 viewItems 变化靠 `plugins` 变化捎带更新，是碰巧对的）。

### 测试
- Rust 新增 9 个：扩展名规范化（含各种不合法写法）、只渲染读得懂的触发（kind / 命令 / 扩展名三类丢弃）、声明式插件恒不产出触发、触发与扩展名双双限量；校验器侧的错误与提醒分档、干净触发零噪音、未注册的命令被指出、带参数命令的提醒、声明式插件的「不生效」提醒；示例插件的触发必须零问题（`cargo test` 140 → 149 全绿）。
- 前端新增 10 个（`src/lib/pluginImports.test.ts`）：启用中才出现、缺命令 / 缺扩展名不出现、默认标题、作者 title 优先、扩展名去重、老插件没有 `triggers` 字段也不炸、对话框扩展名去点、`fileName` 只取文件名（含 Windows 路径）、`argsJson` 形状、多扩展名全列在标题里。
- 前端新增 2 个（`src/components/commandPaletteHooks.test.ts`）：命令面板的开 / 关与参数表单路径不得违反 hooks 规则（这条回归测试随 1.85.1 热修复一起进的仓库，见下方 `[1.85.1]`）。

> **M11.9 第二档：主题插件（只出一组 token）**——零代码插件现在也能改外观。

### 新增
- **主题插件**：manifest 声明 `theme.tokens`（一组设计变量），启用即应用、停用即恢复（值不写进任何配置文件）。
  - **白名单只含外观变量**（24 项：颜色 / 圆角），**布局度量刻意不在内**——让插件改列宽、页宽、栏宽会砸掉版面，那不叫主题。
  - **值是安全边界，不是风格检查**：这些变量会被写进页面样式，所以 `url(` / `@` / 分号 / 花括号这些写法一律拒绝——一个 `url(` 就足以让主题插件对外发请求，而这是本项目「绝不跟踪」承诺不允许的口子。**后端与前端各筛一遍**（插件目录是用户自己放的，不能假设只经过一条路径）。
  - **同一变量只有一个赢家**：多个主题插件同时启用时按**插件 id 排序**取第一个，冲突会报出来（而不是「谁最后加载谁赢」这种不确定行为）；被抢先的插件贡献 0 项，不会出现在来源列表里。
  - 主题是纯数据，**声明式与逻辑档都能声明**；只出主题、没有视图的零代码插件也是合法的（主题插件正是如此）。
  - 白名单同步进注册表单一事实源，由此生成 Rust 表、类型包 `ThemeTokenName`、**运行时清单** `src/lib/capabilities/theme.meta.ts`（类型包只有类型，前端应用要用真值）与作者文档 §4.10。
  - 示例 `examples/plugins/warm-night/`（零代码、只有 manifest）被 Rust 测试、作者 CLI 与示例检查三处钉住。

- **主题检查进校验器**（两档共用同一个检查函数，避免在主流程里插分支）：白名单外的变量名给提醒、会造成外部请求的值给**错误**。此前这些只在加载/应用时被静默丢弃——功能是安全的，但作者得不到反馈。

### 测试
- Rust 新增 2 个（坏主题必须报错且不牵连合法项；逻辑档插件同样检查主题）。
- 前端新增 8 个（主题值的安全校验：挡住会造成外部请求的写法；解析：只取启用中的、单赢家、冲突报出、非法值再筛一遍；应用：停用后移除变量）。

> **M11.9 第一档：零代码插件（声明式视图）**——插件可以完全没有 JS。

### 新增
- **声明式插件（`runtime: "declarative"`）**：manifest 声明 `views`（查询 + 列），宿主负责查询、排序、格式化与渲染，**插件侧没有一行代码**——所以这类插件的信任成本最低（没有可执行的东西）。整个插件就是一个 `manifest.json`。
  - 视图出现在命令面板（搜「插件视图：…」），点开是宿主渲染的表格，点某一行打开那一页；顶部可显示一行汇总（共几篇 / 最近 N 天内更新几篇 / 是否被截断）。
  - `query`：`kind` / `titleContains` / `updatedWithinDays` / `sort` / `limit`；`columns` 与 `sort` 都是**宿主白名单**（宿主渲染什么，作者只能从这里选）。
  - **两档能力不同、不混着声明**：声明式插件不申请权限、收不到事件、读不了设置——写了这些字段会被**如实提醒**而不是默默生效；反过来 `logic` 档声明 `views` 也会提醒它不生效。
  - `runtime` 不认识的值**直接拒载**（与 `apiVersion` 同一思路：不认识就明说，别跑到一半零碎失败）。
  - 校验器为此走**独立路径**（`validate_declarative`）：不再套用逻辑档的「入口文件 / Boa 语法 / 命令注册 / 基线授权」判定——否则一个零代码插件会被误报成「缺 main.js、加载器会拒载、按基线授权 11 项权限」。作者 CLI 同步支持（打印视图清单，不再要求 `main.js`）。
  - 示例插件 `examples/plugins/reading-board/`（**只有 manifest.json，没有 JS**）同时被 `cargo test`、作者 CLI 与示例检查三处钉住。

### 测试
- Rust 新增 7 个（零代码插件零错误且不被误判拒载、没有 views 是错误、声明了 main/permissions 会被提醒、runtime 不认识被拒、视图列/排序/取值写错的提醒、加载器拒绝从声明式插件读代码、logic 档声明 views 被提醒）。
- 前端新增 13 个（视图的过滤/排序/limit/列过滤/单元格格式化/汇总行——这些规则作者没法用代码绕过，写错也不报错，只会显示成「结果不对」，所以必须钉住）。

## [1.85.1] - 2026-09-10

> **热修复：命令面板（`Ctrl+K`）一按就白屏。** 1.85.0 起，按 `Ctrl+K` 会让界面直接白屏——
> 主路径炸了，所以单独发一个补丁版，不夹带任何新功能。

### 修复
- **按 `Ctrl+K` 打开命令面板 → 界面白屏**（**自 1.85.0 起存在**，M11.8「命令参数」引入）。
  - **现象**：按 `Ctrl+K` 后面板不出现，整个界面变成空白；控制台是
    `Rendered more hooks than during the previous render`（生产构建为 Minified React error #310）。
  - **根因**：`CommandPalette` 把参数表单的三个 `useState` 放在了 `if (!open) return null`
    **之后**。React 的 hooks 不能有条件地调用——面板关闭时少调 3 个、打开时多调 3 个，
    于是「打开」这个动作本身在渲染期抛错；而 `CommandPalette` 挂在 App 根部、**上面没有
    ErrorBoundary**（仓库里唯一那处只包住编辑器），错误冒到根节点 → 整棵树被卸载 → 白屏。
  - **改动**：三个 `useState` 移到早退之前（状态仍在同一个 fiber 上，行为不变，没有任何逻辑调整）。
  - **为什么没被更早发现**：这类故障不报错、不警告，只在**渲染**时炸；而当时的验证全是
    **不渲染 React 组件**的——vitest 只跑纯函数，tsc / `cargo test` / 作者 CLI / 门禁都不碰 DOM。
    也就是说「按 `Ctrl+K`」这条主路径自 M11.8 起没有任何机器化覆盖。
  - **补上的回归测试** `src/components/commandPaletteHooks.test.ts`：真的把面板挂起来，
    关闭态挂载 → 打开 → 关闭，再单独走一遍「选中带参数的命令 → 就地切表单 → 关面板 → 再打开」。
    实测**修复前必失败**（`Rendered more hooks than during the previous render`），修复后通过。
  - 两个后续建议（本次未做，避免热修复夹带架构改动）：给 App 根部补一个 ErrorBoundary，
    让任何单点渲染崩溃不再等于整屏白；以及把「渲染级」检查纳入验证循环（这次是靠新测试补的）。

## [1.85.0] - 2026-09-10

> **插件体系从「能跑」走到「能长生态」的第二段：作者工具链 + 触发面与事件。**
> 上一版（1.84.6）给了能力注册表、`api.*` ABI v1、权限与写中介；这一版补上「作者怎么
> 写、怎么写对、写的东西在哪里出现、以及插件在你不点命令时能不能跑」。全程守住两条线：
> **插件永远不直接写你的笔记**（写操作一律产出草稿等你确认），以及**说了做不到的事必须标出来**
> （没接的触发面与事件不进类型包，校验器会明确告知）。

### 新增
- **插件作者工具链（M11.6 收口）**——此前文档承诺了校验与热重载，仓库里却没有：
  - **应用内「校验」**（`plugin_validate`）：一次列出插件的**全部**问题而不是只报第一个——manifest 字段、id 与目录名、`main` 规则、`apiVersion` 主版本、权限与理由、**JS 语法（用宿主同一个 Boa 引擎解析）**、能不能注册出命令、设置声明是否可用、触发面是否已实现；并回传命令清单与**实际授予**的权限。
  - **它与加载器同源**（同一份 `read_manifest` + 同一次 Boa discovery），且末尾有一道兜底：按加载器真实路径再走一遍，只要加载器会拒（`loader_rejected`），报告里必然至少有一条 error——「校验说没问题、应用却装不上」在结构上不会发生。
  - **命令行 `pnpm plugin:validate <目录>`**：编辑器/CI 用的对照检查（含 `--json`），权限清单（含风险等级与理由）、事件订阅、设置项一并打印；权限/事件/入口这些**会真正影响运行**的事实全部取自 `capabilities/capabilities.json`（与 Rust 侧同一个源）。局部 JS 语法由 V8 检查并明确标注「最终以应用内 Boa 校验为准」。
  - **热重载**：插件面板打开期间低频轮询插件目录指纹（文件名 + 大小 + mtime，**无新依赖**），文件一改就自动重扫并重跑已展开的校验。作者的循环变成「改文件 → 自动重扫 → 看日志」。
  - **三个示例插件**（`examples/plugins/`，可直接抄）：只读、写草稿 + 插件私有数据、先读后写作用于当前页。它们同时是回归测试：`cargo test` 用**与加载器同一条路径**断言「能加载、能注册命令、权限都认识且都写了 reason」，CI 再跑作者 CLI 与 `tsc`——示例不会随时间烂掉。
- **类型包两处补课**（写示例时被 `tsc` 抓出来的）：
  - **脚本式插件的全局声明** `packages/plugin-types/globals.d.ts`：插件是脚本不是模块（没有 `import`），而 `index.d.ts` 是模块，`// @ts-check` 的插件文件根本看不见 `api` 与 `register`——「有类型包但没补全」。现在编辑器与 `tsc` 都能对脚本式插件生效。
  - **返回值类型精确化**：13 条能力的返回值由 `unknown` 改为真实类型（**逐个核对 Rust 实现实际返回的字段**，不是照抄描述），例如 `api.pages.list()` 是 `{ id; title; updated_at }[]`、写能力返回 `{ drafted: true; summary }`——一眼看出「这是草稿，不是已写入」。
- **命令参数（M11.8）**：`register({ params: [...] })` 声明后，命令面板**照着声明**渲染表单（文本框 / 数字框 / 复选框 / 下拉框），填完才执行，`run(args)` 收到整理好的对象。声明与渲染只有一处来源，所以不存在「表单和实现对不上」。
  - 规则都可预期：必填留空**拒绝提交**（不传空串——空串往往是有效值）；非必填留空**不传这个键**（插件的默认值才生效）；`number` 转数字且 `0` 有效；`boolean` 恒传布尔；`type` 写错按 `string` 处理（宁可给文本框，也不让命令从面板消失）。
  - 宿主侧限参数体积并要求是 **JSON 对象**；不做第二套 schema 校验——参数只流进插件自己的 JS，真正碰数据的是 `api.*`，那一步宿主逐次校验权限与参数，多一套实现只会多一处漂移。
- **结构化返回**：`run()` 除字符串外还可返回 `{ message, insert, toasts }`，等价于调用对应宿主原语（`insert` 仍受 `write:page.current` 约束——结构化返回不是绕过权限的后门）。
- **事件钩子 v1（M11.8）**：插件可以订阅宿主事件，在用户**没点任何命令**时也能跑。**两处都要写、缺一不可**：manifest `events: [{ on, reason }]` 是给用户看的授权面（启用前展示，与权限同等对待），JS 里 `on(name, handler)` 才是实现——只声明不注册什么都不会发生，只注册不声明则收不到。
  - **只有启用中的插件会收到事件**；事件名不认识就忽略 + 警告（前向兼容）。
  - **与权限不同：没有基线授权**——没写 `events` 的插件（含所有老插件）**一个事件都收不到**。在后台跑代码更不能默认给。
  - **写操作仍然要用户确认**：事件里产出的草稿汇总成**一次**确认，绝不静默写入。这是整套设计最容易被绕过的缝隙（事件触发时用户正在编辑、没看确认框），所以草稿确认抽成共用链路并有测试钉住。
  - **事件里的 `insert` 被忽略**（没人在等你插入文本，凭空冒出文字更糟）；处理器有**更短的墙钟预算**（2s，保存路径上不该有慢活）；一个处理器抛错或被权限拒不会吃掉其它处理器；事件里的「当前页」= payload 的 `pageId`。
- **事件真的发出来了 + 说了做不到的标出来**：此前注册表宣传 7 个事件、只有 `page.saved` 会触发。现在已接 5 个（`app.started` / `page.opened` / `page.deleted` / `space.switched` / `page.saved`），`import.finished` 与 `sync.completed` **在注册表里标为 `hosted: false`**——不进类型包（写它会编译报错），校验器与插件日志明确告知「宿主还没开始发」。
  - 派发走**零依赖公告口** `src/lib/pluginEvents.ts`（`notes` / `space` / `App` 只「播报事实」，不 import 插件层，否则立刻绕成循环依赖），并带「**没人订阅就不发 IPC**」的快速路径（`page.opened` 每次切页都会播报）。
- **触发面 v1：编辑器 `/` 菜单（M11.8）**：`register({ menus: ["slash"] })` 声明后，命令出现在编辑器里输入 `/` 弹出的菜单中（分组「插件」）——插件命令不再只能靠 `Ctrl+K` 搜索才发现。
  - 合法入口进注册表单一事实源，**类型包只广告已实现的入口**（`PluginMenuName` 现在只有 `slash`，写别的会编译报错），校验器对「入口存在但宿主还没接」的值如实告知（`menu_not_hosted`），不静默丢掉作者的声明。
  - **带参数的命令被选中时转交命令面板**并用标题预填查询（参数表单只实现一份）；为此把命令面板的开关与查询词从组件内部 `useState` 提升到 `src/store/palette.ts`。
  - 插件命令的**执行与结果处理抽成共用链路** `src/lib/pluginRun.ts`（结果消息、`__toast`、插入文本、**待确认草稿**）——触发方式不该改变行为，尤其是草稿确认这条。
- **插件设置（M11.8 收口）**：manifest 声明 `settings`，宿主在「插件管理 → 设置」渲染表单；插件用新能力 **`api.settings.get(key)` 只读**。
  - **写只发生在宿主界面**：插件对 `setting:` 命名空间是只读的（`kv.set` / `kv.remove` 会被后端拒）。设置里往往是「归档到哪个文件夹」这类**只有用户本人该做**的决定，插件能自己改就等于绕过它。
  - **值由宿主校验**（`number` 一定是数字、`boolean` 一定是 true/false、`select` 一定在候选项里），所以插件不必防御「用户填了乱七八糟的东西」；`select` 声明了却没 `options` 在校验阶段直接报错。
  - **scope 由声明决定、不由插件选**：`space`（默认）随空间 SQLCipher 加密、`app` 落 `meta.db` **明文**（设置面板会就此提醒）。落库复用 `plugin_data` 同一张表、不同命名空间，没有新增存储。
  - **没设过返回 `null`**（据此退回插件自己的默认值）；**没声明的 key 直接报错**（key 名写错是最常见的低级错误，静默返回 null 会让人查很久）。
  - 顺带把「按声明渲染输入控件」抽成共用组件（命令参数表单与设置表单共用）。

### 修复
- **文档与代码的 id 规则不一致**：作者文档写「id 只能是小写字母、数字与 `-`」，而加载器与校验器实际接受 `_` 和 `.`（历史兼容）。现在文档写成**实际允许的字符集 + 推荐约定**，避免作者按文档改掉本来能用的 id。
- 插件面板日志空态此前教作者用老写法 `__log` / `__toast`，改为 ABI v1 的 `api.log` / `api.notify`。

### 测试
- **cargo test 131 个**（纯 Rust 单测口径）；其中本版新增：校验器 12 个（含示例插件端到端、id 不安全 / 主版本不支持 / Boa 语法错 / 入口缺失 / 未知权限 / 无命令 / **加载器会拒时报告必然有 error** 等负例）、命令参数与结构化返回 5 个、触发面透传 2 个、事件 8 个（含「订阅还没接的事件不算订阅成功」）、设置 4 个（值校验、插件不能改写用户设置、未设返回 null、未声明 key 报错）。
- **vitest 198 个**：新增参数转换规则 9 个、`/` 菜单筛选 4 个、热重载与校验契约 9 个、事件派发与宿主事件桥 10 个。
- **CI 新增「示例插件（类型检查 + 作者 CLI 校验）」步骤**。

### 文档
- `docs/plugin-api.md`（生成）新增 **§4.5 命令参数**、**§4.6 事件钩子**、**§4.7 触发面**、**§4.8 插件设置**、**§9 开发循环：写 → 校验 → 看日志**，并在快速开始处给出指引。
- 新增 `examples/plugins/README.md`（三个示例怎么跑、怎么在编辑器里获得补全）。
- 类型包补 `PluginCommandParam` / `PluginCommandResult` / `PluginCommandArgs` / `PluginEventName` / `PluginMenuName`（并写明**参数值不做静态类型推导**的理由：TS 在这里对字面量类型的推断不可靠，给出一个看着精确、其实会撒谎的类型不如诚实给 `any`）。

### 已知缺口与限制（如实记账）
- **插件更新后新增 `events` / 权限不会重新征求同意**：用户当初是在没有事件的情况下启用它的，更新后它就开始在后台运行。修复方向：把「授权快照」记进 `plugin_install`，发现声明扩张时**自动禁用并提示重新确认**（归 M11.11b 治理面）。
- **草稿落库后插件拿不到新页面的 id**：`api.pages.create()` 产出的是草稿，页面要等用户确认后才存在，而确认发生在插件这次运行之外——所以「先建页、之后往它追加」这类多步插件目前做不到（示例已如实标注，不假装能做到）。
- **类型包只「生成」未「发布」**：`packages/plugin-types` 仍是 `private: true`，作者靠 tsconfig `paths` 指到仓库内路径；发布到公开 registry 要先定 registry 与 npm scope（属分发决策）。
- **`dev` 热重载做在应用内**（面板打开即自动重扫），未做单独的 `dev` 子命令——桌面应用的作者循环本来就在应用里。

## [1.84.6] - 2026-09-10

> **插件体系从「能跑」走到「能长生态」的地基**：能力注册表成为唯一事实源、`api.*` 冻结为 ABI v1、
> 权限模型与写中介（草稿确认）落地、AI 工具层与插件合并到同一能力层；顺带修掉两个「装了也用不了」
> 级别的真 bug。另含 CI 首次真正跑测试、移动端适配、OCR 根因修复。

### 新增
- **插件能力层（M11.5–M11.7）**——此前插件只有 4 个宿主函数、能力定义散在 5 处：
  - **单一事实源**：`capabilities/capabilities.json` 是唯一事实源，`scripts/gen-capabilities.mjs` 由它生成 **6 类产物**——插件看到的 `api.*`（`capabilities/plugin-api-shim.js`）、Rust 绑定表（`src-tauri/src/capabilities_gen.rs`）、作者类型包（`packages/plugin-types`）、**面向作者的 API 文档**（`docs/plugin-api.md`，不读源码即可写插件）、AI 工具元数据；`scripts/check-capabilities.mjs` 门禁（注册表完整性 + 生成物一致 + **每条能力声明的实现函数真的存在** + 出现在作者文档/shim 里 + 无死权限 + AI 暴露项有前端实现与 LLM 可读 `desc`），**已进 CI 与 `pnpm build`**。
  - **`api.*` 成为唯一 ABI 面**：宿主只注册 `__cap(method, argsJson)` 一个原语；老写法（`__toast`/`__insert`/`__pages`/`__get_current_page`/`__log`）保留为兼容别名但走**同一套派发**，不构成绕过点。
  - **20 条能力**：读 —— `page.current`、`pages.count/list/get/search`、`blocks.list`、`tags.list`、`backlinks.list`、`files.list`（只给元数据不给字节）、`properties.list`；写 —— `editor.insertText`（即时）与 `pages.create`、`blocks.append`、`properties.set`、`tags.add`（**草稿确认**）；另有 `kv.get/set/remove`（插件私有数据）、`user.notify`、`log.write`。
  - **权限模型**：manifest `permissions` 带 `reason` 声明、**后端逐次调用校验**（不是 UI 隐藏）；未写 `permissions` 的老 manifest 走基线授权 + 警告（升级不失效）；未知权限忽略 + 警告（前向兼容）；`apiVersion` 主版本不认识**直接拒载**。
  - **写中介**：写能力**不落库**，只产出草稿 → 随结果回传 → 用户在命令面板确认后才落库；落库走**共用的** `applyDraft` 链路（AI 与插件同一条），不为插件再造第二套确认机制。
  - **运行时硬化**：Boa 循环/墙钟/**内存预算**（64 MiB thread-local 限流分配器，超预算只终结该次调用而不拖垮应用）、discovery 带超时、`list_plugins`/`install_plugin`/`run_plugin_command` 改 `async`、卸载清状态行、安装先校验后落盘、`enabled` 后端强制。
  - **可见性**：`__toast` 接通 UI、新增作者侧 `__log` + 日志环形缓冲（插件运行时连 `console` 都没有）、**能力调用审计**（「活动」面板可查，权限被拒同样留痕）、运行态可见 + 可取消。
  - **状态与数据**：`plugin_install`（安装记录）取代泛 KV 并附幂等迁移；`plugin_data` 在 meta（app scope，明文）与空间库（space scope，**随 SQLCipher 加密**）两侧建表——空间级插件数据不会逃出 E2EE 边界；每 scope 256 KiB 配额。
- **AI 工具层与插件合并到同一能力注册表（M11.7）**：AI 宿主的工具元数据（id / 描述 / 参数 schema / 是否写操作）由注册表生成，实现集中在适配表；**能力定义只有一处**，仓库里不再有第二套语义工具清单。
- **CI 真正跑起来**：新增 `.github/workflows/ci.yml`（push/PR 到 `main`/`dev` 触发）——`tsc` / vitest / `smoke-web`（350 断言）/ 两设备同步验收 / 版本·命令契约·**能力注册表**·文档链接 / 移动端布局验收（真实 Chromium）/ **Rust 单测**。此前两套 workflow 一行测试都不跑。
- **移动端适配**：≤768px 响应式断点（侧栏抽屉 + 遮罩、主区全宽、右抽屉全屏）、窄屏左侧竖条改为可收起浮层、侧栏三个展开入口（窄屏按钮 / 命令面板 / `Ctrl+B`）、WebView 壳 bridge 抽象、[docs/MOBILE.md](docs/MOBILE.md)；真实 Chromium 布局验收 20 断言。
- 分支模型落定：`main` 只收发版与 hotfix、`dev` 为集成分支、`feat/*` 为特性（写进 CONTRIBUTING / development / RELEASING）。

### 修复
- **插件命令此前从未出现在命令面板（P0，「装了也用不了」）**：宿主侧也注册了一个 `register` 全局用于收集命令元数据，但它被 BOOTSTRAP 里同名的 JS `function register` 覆盖，于是 discovery **恒返回空数组**——插件能装、能启停，命令却一条都不显示。改为由 `__describe()` 以 JSON 交回元数据（顺带修好一直是死字段的 `closeOnRun`），并加回归测试钉住「discovery 必须真的发现命令」。
- **插件 shim 把缺失的必填参数强转成字符串 `"undefined"`**：宿主因此把「没传参」当成「传了个字符串」——实测 `api.blocks.append("文本")` 的文本被当成 `pageId`、`text` 变成 `"undefined"`。现在 `undefined` 原样传下去 → 宿主明确报 `bad_args`。
- **OCR 取 blob: URL 被 CSP 拦截**（根因）：`new Worker` 就绪后，tesseract 的 `loadImage` 会对传入的字符串执行 `fetch()`。此前两个调用方都先 `URL.createObjectURL(blob)` 再传字符串，于是变成 `fetch('blob:...')`——而 Tauri CSP 的 `connect-src 'self' http: https:` **没有放行 `blob:`**（`img-src`/`media-src` 有，`connect-src` 漏了），请求被拦 → 抛错 → 被 `.catch(() => …)` 吞掉 → UI 一律显示「无法加载离线识别模型/语言数据」，把「取图失败」误导成「模型缺失」，排查方向被带偏数轮。
  - `src/lib/ocr.ts`：`recognize`/`ocrRecognize` 接受 `string | Blob`；**直接传 `Blob`**（tesseract 内部走 FileReader），不再产生 `fetch`。
  - `src/components/PdfAnnotationCanvas.tsx`、`src/lib/aiOutline.ts`：改为传 `Blob`，去掉 `createObjectURL`/`revokeObjectURL`。
  - `src-tauri/tauri.conf.json`：`connect-src` 补 `blob: data:`（兜底：任何 `fetch(blob:)`/`fetch(data:)` 路径都不再被拦）。
  - **失败原因不再被吞掉、并按阶段区分**：`OcrResult` 增加 `stage`（`load` / `recognize`）与 `detail`；接入 tesseract `errorHandler`，结果面板与 toast 按阶段给不同文案。
  - 顺手更正 `ocr.ts` 中关于 tesseract `is-url` 的过时注释（v7 的 `resolvePaths` 只做 `new URL()`）。
- **侧栏收不起来**（`hidden` 被 `.sidebar` 的 `display:flex` 压掉）；**移动端自动收起污染桌面端侧栏偏好**；**窄屏打开 AI/TOC 面板时主区被让位内边距挤成 0 宽**。
- **`syncDeviceId` 无守卫读取 `localStorage`**：Safari 无痕模式、禁用站点存储或配额耗尽时，`recordChange` 会在**每次写操作**时抛异常，表现为「什么都存不下」。现在退到进程内 id。

### 变更
- **新装插件默认禁用**：安装 ≠ 授权，用户看完「权限 + 理由」再自己启用；插件面板把权限与理由摊在插件卡片上（标题来自注册表，不是裸 id）。
- 内置命令组正式与「插件」解耦：`src/plugins/registry.ts` → **`builtinCommands.ts`**，类型 `Plugin*` → `Builtin*`，删掉已无调用方的内置启停死代码与无人使用的 `PLUGIN_META`（顺带消除 `PluginMeta` 同名两义）。
- 插件「打开插件目录」补齐 macOS / Linux（此前只有 Windows 分支，点了没反应）。

### 测试
- Rust 单测 55 → **102**（插件相关 ~30 条：沙箱逃逸回归、循环/内存预算、分配炸弹只终结该次调用、discovery 快失败、manifest 与 id 白名单矩阵、权限逐次校验、草稿而非落库、审计、kv scope 路由与配额、读能力真库查询等），并**首次进 CI**。
- 前端 vitest 114 → **139**；`smoke-web` 350 断言 / 两设备同步 14 断言 / 移动端布局 20 断言全部进 CI。
- 新增 `src/lib/ocr.test.ts`（5 例）：`stage=load` 带真实原因、`stage=recognize` 不误报为模型问题、成功路径返回文本、**传 Blob 时不调用 `fetch`**（锁定 CSP 回归）、空图不创建 worker。

### 文档
- 新增 [插件体系进化方案](docs/plans/2026-09-10-plugin-evolution-plan.md)（含 §3.11 资源与故障隔离矩阵：已核实 Boa 无分配预算 API；9 项不可逆决策；M11.5–M11.13 里程碑）与 [插件分发策略](docs/plans/2026-09-10-plugin-distribution-strategy.md)（协议而非平台 + 贡献阶梯 + 社区上线清单）；新增 [docs/plugin-api.md](docs/plugin-api.md)（面向插件作者）与 [docs/MOBILE.md](docs/MOBILE.md)。

## [1.84.5] - 2026-09-10

> 近实时协作收尾——评论/通知面板补样式、通知可跳转、作者可读

### 新增
- **通知点击跳转到目标**：标记已读后，若目标在别的空间先切空间并重载页面树，再打开目标页并收起抽屉。此前点击只标记已读，「被 @ 了却找不到在哪一页」。
- **评论与通知显示可读作者**：服务端带出 `author_email` / `actor_email`，通知文案改为「`xxx@example.com` 在评论中提到了你」。此前评论只显示 `author_id` 前 8 位十六进制，通知文案则完全没有说是谁。**需同步服务端 ≥ 1.2.1**；旧服务端自动退回原样。

### 修复
- **评论面板 / 通知中心此前完全没有 CSS**（20 多个类名在样式表里一个都没定义），在抽屉里渲染成裸 HTML。已按抽屉既有设计 token 补齐。
- **`syncDeviceId` 无守卫读取 `localStorage`**：Safari 无痕模式、禁用站点存储或配额耗尽时，`recordChange` 会在**每次写操作**（新建/修改/删除页面、上传附件）时抛异常，表现为「什么都存不下」。现在退到进程内 id。

### 变更
- 同步服务端升至 **1.2.1**（协作接口返回可读作者；`docs/api.md` 补齐 S10 端点文档）。
- 集成回归 `pnpm test:sync-collab` 扩充到 **27 断言**，新增 SSE 端到端推送（断言 < 3s 且帧分隔符为 LF 空行）与 presence 离线超时。

## [1.84.4] - 2026-09-10

> 近实时协作——同页冲突提示、在线状态、评论/@/通知、SSE 推送（配合 sync-server S10）

### 新增
- **近实时协作层**（配合服务端 `shuyonote-sync-server` S10 `collab.rs`）：
  - **同页冲突提示（P0.1）**：两设备同改一页时，拉取到"本地未推送 + 服务端新 seq"的冲突页 → 同步面板提示「保留本地 / 采用服务端」，不再静默覆盖。
  - **在线状态 + 谁在编辑（P0.2）**：标题栏显示「N 人在线 · M 人在此页」；15s 心跳 + 在线列表。
  - **评论 / @ 提及 / 通知中心（P1）**：页面右侧「评论」抽屉（评论列表 / 添加 / @ 成员 / 删除）+ 通知中心（未读 / 已读 / 全部已读）。
  - **SSE 变更推送（P1.5）**：浏览器端订阅 `changes-stream`，收到 push 即时刷新（桌面保持自动同步轮询）。
- 近实时集成回归脚本 `pnpm test:sync-collab`（presence / 评论 / 通知 / 权限 15 断言）。

### 变更
- `docs/development.md` 环境准备扩充为分平台完整搭建指南；README / CONTRIBUTING 补齐入口。

### 修复
- `src-tauri/Cargo.toml` rust-version 注释乱码。

## [1.84.3] - 2026-09-09

> 同步一致性加固——LWW 改服务端 seq 基准 + dirty 优先本地（根治团队多人同改时钟漂移丢改动）

### 新增
- 无。

### 变更
- **同步 LWW 改用服务端 seq 基准 + dirty 优先本地**（根治时钟漂移）：原 LWW 键为各设备本地时钟 `updated_at`，团队多人同改一页且设备时钟漂移时会**整页互相覆盖丢改动**。改为以**服务端单调 seq**（changes 自增 id）作为 LWW 键，并加 `dirty` 标记（本地有未同步改动时**优先保留本地**）：
  - `pages` 表加 `sync_seq`（最后接受的远端 seq）+ `dirty`（未同步改动）列（桌面 + Web 均迁移）。
  - 应用远端变更：`dirty=1` 保留本地；`sync_seq > 远端` 保留本地；否则 seq 更大则接受并记录 sync_seq。
  - 保存页置 `dirty=1`；push 成功后清 `dirty`。
  - 语义：本地未同步改动优先保留（保护最近编辑），已同步则按 seq 正常 LWW（团队同改不再因时钟漂移丢内容）。
  - 方案：`docs/plans/2026-09-09-sync-seq-lww.md`。

## [1.84.2] - 2026-09-08

> 附件按哈希前缀分桶存储（内容寻址 + 旧数据双读兼容）

### 新增
- 无。

### 变更
- **附件按哈希前缀分桶存储**：附件落盘从单目录平铺 `attachments/<hash>.<ext>` 改为 `attachments/<hash前2字符>/<hash>.<ext>`（sha256 前 2 字符分桶，避免单目录文件过多）。**旧数据双读兼容**：`find_path_by_hash` 桶路径优先 + 旧单目录回退，不迁移不删除旧文件。同步（`sync_attachments`）上传/下载均兼容桶目录；Web 端 blobStore（IndexedDB 按 hash 为 key）不受影响。方案见 `docs/plans/2026-09-08-attachment-hash-bucket.md`。
- **服务端对齐分桶**：空间附件桶内再按哈希前 2 字符分片（`attachments/<space_id>/<hash前2>/<hash>`），`resolve_hash_path` 双读兼容旧 `attachments/<space_id>/<hash>`。

## [1.84.1] - 2026-09-08

> 修复版本历史恢复丢内容 + 侧栏同步胶囊登出仍显示 + 测试基线修复；新增桌面 dev 启动脚本

### 新增
- **桌面 dev 启动脚本**：`pnpm run dev:desktop`（`scripts/tauri-dev.mjs`）。自动 `source ~/.cargo/env` + 自建干净 PATH（剔除 DSH 沙箱灌入的含空格路径，否则 `cargo-tauri` 会把它当子命令而崩）+ 端口 1420/1421 预检（可选清理残留）+ 后台拉起 `pnpm tauri dev`（日志 `/tmp/shuyonote-tauri-dev.log`）+ 打印健康 URL。

### 变更
- **测试基线修复**：`lexicalValidate` 在「无 root / 净化后无存活子节点」时返回合法空 root（不再是 `null`）——与 `edc8057` 起的实现契约对齐，`vitest` 由 86→88、`smoke-web` 由 347→350 全绿；`COVER_PRESETS` 断言下限由 ≥12 改为 ≥7（对齐 `649ba32` 用 7 张风景照替换 12 个渐变的现状）。

### 修复
- **版本历史「恢复」丢当前内容**：`restore_version`（桌面 + Web）在覆盖当前页前**先快照当前内容**（与 `save_page` 一致），恢复后可撤回/找回恢复前的状态；Web 端 `restore_version` 同时补上 `recordChange`（对齐桌面），恢复后同步到服务端。
- **侧边栏同步胶囊登出后仍显示**：胶囊只在「已登录（有 token）」时展示（与标题栏一致）；登出后 `sync_profiles` 行虽保留 `server_url`（供再登录）但 token 被清，侧栏不再误显示。Web 端 `set_sync_profile` 未传 token/space_id 时清空（与桌面一致），登出真的清除 token。

## [1.84.0] - 2026-09-07

> 块操作体系重构 + 文字选中优先 + 邮箱面板空态美化

### 新增
- **块操作菜单**：块左侧 `⋮⋮` 手柄**单击弹出「块操作」菜单**（复制 / 删除 / 清空选择），毛玻璃质感样式。
- **块多选三入口**：`Shift`+点手柄**连续多选**；**多选模式**（底部条「多选模式」或 `Mod/Ctrl+Shift+M`）逐个点块加入/移出；页面**空白处拖拽框选**一次选多块；底部「已选 N 块」条批量复制/删除/清空。
- **邮箱面板空账号引导态**：图标 + 标题 + 三步引导 +「去配置邮箱账号」按钮。

### 变更
- **文字选中优先**：段首/文本区做标准文字选择；块操作只认手柄、多选模式、页面空白框选。移除与文字手势冲突的**块选右键菜单**与**正文拖拽橡皮筋框选**（框选改为仅页面空白/空块触发）。
- 块手柄命中区不再越过手柄右缘伸进正文；拖选文字期间自动隐藏块手柄。

### 修复
- **文本格式工具条（B / I / U / S / <>）点击失效**：格式工具条纳入 mousedown 排除，点击不再被框选/清选劫持、不折叠选区。
- **块复制报错**：`$cloneWithProperties`（保留同 key）改为 `$deepCloneBlock`（递归深拷贝 + 新 key），消除「重复 key」异常。
- **版本历史「恢复」丢当前内容**：`restore_version` 覆盖当前页前**先快照当前内容**（与 `save_page` 一致），恢复后可撤回/找回恢复前的状态；Web 端 `restore_version` 同时补上 `recordChange`（对齐桌面），恢复后同步到服务端。（桌面 `src-tauri/src/versions.rs`、Web `src/lib/platform/web.ts`）
- **侧边栏同步胶囊登出后仍显示**：胶囊只在「已登录（有 token）」时展示，与标题栏一致；登出后 `sync_profiles` 行虽保留 `server_url`（供再登录）但 token 被清，侧栏不再误显示。登出时（`setSyncProfile` 只传 `server_url`）Web 端也真正清空 token，与桌面一致、胶囊随登出消失。（`src/components/PageTree.tsx`、`src/lib/platform/web.ts`）

## [1.83.0] - 2026-09-08

> **多账号聚合收件箱（邮件即笔记）**。功能版：打通 QQ/企业邮箱多账号 IMAP 聚合到一个统一收件流，配合账号筛选、按月直达、AI 总结、存为笔记（含属性自动填写）与回复/转发。

### 新增
- **多账号聚合收件流**（后端）：`email_fetch_all`（合并所有账号、按时间降序、分页；支持 `date_from/date_to` 日期区间与 `accounts` 账号筛选）、`email_fetch_all_months`（聚合各账号含邮件月份）、`email_test_connection`（IMAP 登录 + 选 INBOX + 可选 SMTP 认证，不发信）；`smtp.rs` 抽出 `connect_and_auth`/`verify`。
- **邮箱面板聚合视图**：账号「标签条」改**多选下拉筛选**（选哪些账号就聚合哪些）；列表新增**独立账号列**（与主题分隔、多账号才显示）；未读角标用聚合汇总 `unread`；工具栏**三级逐级收纳**防溢出。
- **设置 → 邮箱多账号管理**：账号列表（新增/编辑/删除/设为活动）、「测试连接」按钮、表单字段按视觉 token 美化。
- **AI 总结**：阅读区工具栏入口，结果在**酷炫弹窗**展示；「存入笔记」自动填邮件属性（发件人/主题/邮件日期）+ 发件人标签。
- **存为笔记**：单封/任务/AI 总结/批量四条路径统一**先写属性再跳转**，属性自动填写不再因竞态丢失；`writeEmailProps` 健壮化（失败可见 + 兜底查找）。
- 笔记标题改为**自动换行自适应**（超长不截断）；看板/数据库看板卡片标题 hover 显示完整说明（新增 `TruncatedText`）；数据库表格**新增/移除列后自动刷新**数据；「＋插入菜单」弹层按视口自适应高度。

### 修复
- **邮件 Date 解析**兼容 QQ 等格式（剥末尾 `(CST)` 注释、剥写错的星期、单位数天补零），老邮件按月直达/排序不再失效。
- **按月检索**改为拉全量后按邮件自身时区的年月在后端过滤（不再依赖服务端 `SINCE/BEFORE`）；月份选择器所有月份可点。
- **转发邮件收件人无法输入**（compose 聚焦改为打开时一次、转发聚焦收件人框）。
- 回复/转发光标自动定位到正文最前。

### 其它
- 邮箱聚合后端 `cargo test` 新增 `parse_email_date` 兼容用例；`check-web-commands` 契约全覆盖。
- 文档：`docs/plans/2026-09-07-email-multi-account-aggregation.md`（多账号聚合进度与第 4 步交接）。

## [1.82.18] - 2026-09-05

> 桌面/UI 打磨 + 附件流式 + 同步一致性。功能版。

### 新增
- **文件管理右键菜单**重做：列表形式 + **改名 / 删除** + SVG 图标 + 图标文字对齐；改名后侧边栏/网格及时刷新；菜单不再因自身 mousedown 关闭。
- **图片预览工具栏**美化：旋转 + 查看原图合并成组、SVG 图标、放在**右上角**；缩放提示移到**顶部居中**。
- **文件改名命令** `rename_attachment`（桌面 Rust + web + 命令契约；改名会记 change 供跨设备同步）。
- **同步状态/历史 UI 打磨**：状态条转圈 + 附件进度条；历史显示彩色 ✓/✗、相对时间、`↑/↓` 统计；下拉/清空按钮美化。
- **自动同步防重入** + **同步耗时显示**。
- **附件流式同步（web）**：下载流式写 IndexedDB（Blob）、上传用 Blob 流；仅非 SHA-256 时才整块重算哈希。

### 修复
- 侧边栏节点菜单不再被文件预览遮挡（z-index 归入 `--z-context`）。
- 同步历史「清空」语义澄清：仅清本地日志，不动增量指针/数据。

### 其它
- 同步一致性回归脚本 `scripts/sync-regression.mjs`（`test:sync`）+ 服务端 `/push` `accepted` 按实际插入计数。
- 文档：产品评价、鸿蒙 Web 天花板、桌面打磨计划、同步一致性整改方案、自托管 SYNC 手册。

## [1.82.17] - 2026-09-05

> 修复桌面端附件同步把 `.part` 临时文件误当附件上传导致的 400。

### 修复
- **桌面端附件同步**：扫描本地附件时**排除 `.part` 临时文件**（下载中断残留）。此前会把 `.part` 的部分内容当"本地待上传附件"上传，服务端按 SHA-256 校验与 URL 哈希不符 → 400；现只上传真正完整的附件文件。

## [1.82.16] - 2026-09-05

> 数据库视图工具栏整理 + 弹层 z-index 规范 + 同步状态/进度 + 属性区拖拽临时停用。

### 新增
- **同步状态条 + 附件进度**：同步面板底部实时显示「正在推送 / 拉取 / 同步附件…」+ 转圈；附件阶段显示「N/M 个附件」；同步图标上有脉冲点（含进度上报 store `syncStatus`）。
- **数据库视图工具栏整理**：把不常用按钮（导出 PDF、保存为模板）收进右侧「•••」更多菜单（SVG 图标 + 图标文字对齐 + 背景点击关闭）；记录数改「共 N 条」并移到标题后；「•••」置于最右。
- **弹层 z-index 规范**：在 `:root` 定义统一分层（`--z-content/bar/content-overlay/popover/modal/context/palette/toast`），迁移回收站 / 备份下拉到 `--z-popover`、文件预览到 `--z-content-overlay`——回收站弹窗不再被文件预览遮挡，后续弹层按规范引用。

### 变更
- **附件上传流式**：web 端附件字节改为可读流 body，分块推送（大文件不一次性缓冲整块）。
- 属性面板拖拽手柄（⠿）在拖拽停用时不再显示。

### 修复
- 回收站弹窗被文件预览遮挡（z-index 冲突）。
- 附件字节上传统一按真实 SHA-256（自愈旧 FNV 数据）。

### 临时停用
- 页面属性区**手工拖拽移动**（`DRAG_MOVE_ENABLED=false`，改回 `true` 即恢复）——项目属性调整只保留「上移/下移」按钮。

## [1.82.15] - 2026-09-04

> 回收站体验 + 副本保留图标/题头图 + 附件哈希迁移。功能版。

### 新增
- **回收站体验优化**：面板增加头部「回收站 · X 项 · 清空」；一键**恢复全部**；按**文件夹 / 页面**分组；每条显示**删除时间**（相对时间，超一周显示日期）；触发图标带**数量角标**且实时刷新；空状态更友好。
- **复制页面保留图标与题头图**：复制为副本时，图标、题头图及其高度/位置一并带上（此前丢失）。

### 变更
- AI 设置分区标题去掉图标，只留文字（简洁）。
- 回收站「清空」去重：只保留头部一个入口（此前头部+底部两个）。
- 网页端同步：把旧 16 位 FNV 附件哈希**一键迁移为 SHA-256 并强制重推**（老附件可端到端同步）；上传附件按真实 SHA-256 自愈。

### 修复
- 回收站数量角标在删除/恢复后**实时刷新**（此前需重开面板才更新）。
- 附件字节上传若用旧 FNV 哈希会 400，现按真实 SHA-256 上传（服务端校验通过）。

## [1.82.14] - 2026-09-04

> 修复：桌面版多设备同步拉取时因本地外键约束中断。修复版。

### 修复
- 桌面版多设备同步（`do_pull`）拉取变更时，若某条变更引用了「尚未先到达」的父页/关联页，会触发本地外键约束（`attachments.page_id` / `pages.parent_id` 等）而让整批同步失败（`FOREIGN KEY constraint failed`）。现改为批量应用期间临时关闭外键、应用完恢复，避免单条引用顺序问题打断整次拉取。
- 服务端同步服务：axum 请求体上限从默认 2MB 提升到 512MB（与 nginx 对齐），避免大变更批 / 大附件上传返回 413。

## [1.82.13] - 2026-09-04

> 同步面板可用性 + 官网「中文/EN」与主题联动 Web 版 + 编辑器体验。功能版。

### 新增
- **同步面板可创建组织空间**：登录后无空间时直接给「创建空间」入口 + 引导文案，创建后自动绑定。
- **官网中英双语**：顶部「中文｜EN」切换整站翻译，并把语言写入 `shuyonote:lang`；Web 版打开时读取，直接呈现对应语言。
- **官网主题与应用主题联动**：官网「亮/暗」与应用设置共用 `shuyo-theme`，双向同步。
- **标题回车进入正文**：页面标题上按回车自动聚焦正文编辑器（空页自动补段落）。

### 变更
- 点「同步」先做前置校验（服务器/登录/绑定空间），合规才发后端；同步失败时显示真实错误原因。
- 团队命令统一 camelCase 读取（修复成员/组织 404）；列表接口解包（spaces/members/orgs）。
- 导入/导出图标按文件读入约定统一（导入=向下、导出=向上）；AI 设置图标改为成对。
- 术语统一：「团队空间」→「组织空间」（UI + 文档）。
- 从同步面板打开输入弹窗确认时不再误关面板（popover 守卫）。

### 修复
- **多设备同步拉取不到**：web 端 `recordChange` 的 `device_seq` 恒为 0，导致服务端唯一约束把同设备变更合并成一条；改为按本地自增 `id` 作为 `device_seq`，变更不再合并。
- 注册邀请码未发送、同步保存的服务器地址/邮箱重开丢失、未绑定空间在不同步时被隐藏、同步错误显示成「上传 0 / 拉取 0」等同步面板问题。

## [1.82.12] - 2026-09-04

> 附件跨设备同步 + PDF/查看器修复。功能版。

### 新增
- **附件（文件）跨设备同步**：行元数据（增/删/改/移动/恢复）随 push/pull 走 `changes`，文件**字节**按内容哈希（SHA-256）经 `sync-server` 的 `/spaces/{space}/attachments/{hash}` 上传/下载；Web 与桌面同时支持，Web 端附件内容哈希统一为 SHA-256（与桌面/服务端一致）。

### 变更
- Web 端附件内容哈希固定为 SHA-256（纯 JS 实现，覆盖非安全上下文 http://）。
- 打开 PDF 时自动关闭 MD/图片/视频/音频预览，反之亦然（两个查看器互斥）。

### 修复
- CSP 放开 Excalidraw 字体（esm.sh）加载。
- PDF 关闭后再打开不再报 `blob:` 失效（清除页面图像缓存 + 阻断关闭后渲染回填）。
- 附件缺失时提示改为「文件内容缺失（可能未同步到本机，或已被删除）」。
- 文件管理器/图片缩略图不再使用过期的 blob 地址（按哈希重新解析）。

## [1.82.11] - 2026-09-04

> 属性/列顺序调节 + 属性 UI 打磨。功能版。

### 新增
- 属性块（页面右侧）/数据库表头列**拖拽排序** + 位置指示线；桌面(Rust)同步支持。
- 属性上移/下移/删除**统一线性图标并排、右对齐**、尺寸一致。

### 变更
- 位置指示线改单条 1px 实线（去发光、去双线）。
- CHANGELOG 小节标题改中文、去掉历史版本收敛说明段。

## [1.82.10] - 2026-09-04

> 文件管理器网格升级 + 多语言(i18n) + 修复。功能版。

### 新增
- 文件管理器**网格「照片墙」视图**：图片/视频/音频/文本/页面多类型预览、媒体优先排序、列数滑块、多选批量、右键菜单、满宽自适应。
- **多语言(i18n) 框架**（i18next）：zh-CN / en 语言包、语言切换器，核心界面（文件/导航/设置/命令面板/标题栏/侧栏/编辑器工具栏/关于）已迁移。

### 变更
- 网格卡片统一高度与底部名称、页面封面加载失败回退图标占位、批量删除改后端软删。
- 去掉右键菜单"删除"项（删除统一走"删除所选"）。

## [1.82.9] - 2026-09-04

> 模板卡片 + 菜单图标完善。体验版。

### 变更
- 页面树右键菜单图标换成统一内联 SVG（描边一致、矢量清晰）。
- 模板卡片预览把 `{{date}}/{{title}}/{{owner}}/{{selected}}` 替换为模拟值，题头图定位上部 1/4（更好看）。
- 模板 `{{owner}}` 占位符在创建页面时替换为真实值。

## [1.82.8] - 2026-09-04

> Web 同步放开 + UI 完善 + 修复。功能版。

### 新增
- Web 版**同步面板放开**（不再"不支持多设备同步"，web.ts 已实现同步）。
- Web 版模板中心内置模板正确归类（不再误入"我的模板"）。

### 变更
- 页面树右键菜单美化（图标/文字两列对齐、图标尺寸统一、hover 微移、危险项分隔、淡入）。
- 切换视图（笔记/看板/关系图/文件）自动关闭模板中心。
- 插件管理面板 z-index 提到设置之上（不被遮挡）。
- 工作空间下拉顶部名改用当前空间实时名（不再陈旧）。

### 修复
- 模板"删不掉/刷新重现"（内置模板误标可删）。

## [1.82.7] - 2026-09-04

> 同步 + 空间隔离 + 鸿蒙壳。功能版。

### 新增
- Web 版**同步引擎**：auth(邀请码)+changes 记录+push/pull 增量+绑定空间（桌面/Web/鸿蒙同协议互通）。
- 鸿蒙桌面版阶段0/1 ArkWeb 壳代码 + ArkTS SyncClient（`hongmeng/`）。

### 变更
- 切换空间后系统看板/关系图/属性分组看板按当前空间刷新（前后端过滤）。
- CSP `connect-src` 加 `blob:`（PDF 打开不再被拦）。

## [1.82.6] - 2026-09-04

> 看板视图打磨 + 标签调整 + 指南新增。修复版。

### 新增
- 使用指南新增「标签与属性」子页（数据库与属性下）。

### 变更
- 看板：分组字段支持 select/multi/tag，属性分组按属性 options 分组；未设置/未分类放最左；卡片/列拖拽不选中文本。
- 去掉系统预置的三个状态标签（未完成/进行中/已完成），含旧库清理。

## [1.82.5] - 2026-09-04

> 关系图体验 + 性能大幅提升。功能版。

### 新增
- 关系图**双击节点打开对应页面**（block 节点定位块、page 直接进页）。

### 变更
- 关系图性能：背链边 O(n²)→O(n×链接)、ref 边一次查询、不拉 `content_json`、静态阈值/收敛/节流/斥力拉开，节点充分展开不卡。

## [1.82.4] - 2026-09-04

> 性能优化版。修复版。

### 变更
- 关系图性能：大图(>400节点)用静态环状布局 + 收敛加速 + 图映射不随帧重建。
- Web 首页加载：恢复代码分割(主包 10MB→533KB 按需)，大库(katex/pdf/绘图/mermaid)按需加载，react 独立 chunk。

## [1.82.3] - 2026-09-04

> 属性区与代码块 UI 打磨 + Web 迁移修复。修复版。

### 变更
- 属性区背景/内容左右对齐正文，内容左右留白、值区不贴右、属性标题前留白。
- 代码块行号随布局变化刷新（折叠属性区/切换工具栏不再错位）。

### 修复
- Web 版数据库迁移先补 `tags` 列再写种子（修复 `no such column: t.color` 启动失败）。

## [1.82.2] - 2026-09-04

> 指南介绍更新。修复版。

### 变更
- 内置「使用指南」首页与「核心概念」产品介绍更新（接入数据库多视图/项目管理/双链/端到端加密同步）。

## [1.82.1] - 2026-09-04

> 体验微调。修复版。

### 变更
- 页面正文区底部留白 120px（滚动到底不再贴边，更透气）。

### 修复
- 点击页面底部空白自动追加空行并聚焦，可直接输入。
- 代码块右上角工具条改为 hover 显示、平时隐藏。

## [1.82.0] - 2026-09-03

> **代码块体验 + 大量稳定性修复 + lexical 0.50 升级**。功能版。

### 新增
- **使用指南**：数据库各视图(表格/画廊/列表/日历/时间轴/甘特图/看板/目录/ref关联/公式列)子页 + 编辑器(图片附件/表格块/代码块/待办)子页，均图文详解。
- 编辑器**代码块增强**：行号 + 语言切换 + 复制按钮(overlay 浮层，稳定不被 Lexical 清)。

### 变更
- **升级 lexical 全家 0.49 → 0.50**（支持 experimental extensions）。
- 移除 AI 文生图；正文文本可拖选；指南支持内联加粗。

### 修复
- 修复代码块**按 Enter 崩溃**(SafeCodeNode + CodeExtension)、保存 `NOT NULL`、`{}` 空页判空白、`editor state is empty`。
- 修复标题筛选/未保存提示等一批体验问题。

## [1.81.0] - 2026-09-03

> **数据库可保存为模板 + 修复一批数据库模板创建问题**。功能版。

### 新增
- **数据库可保存为模板**：数据库视图头部新增「保存为模板」按钮，连同**列定义**存入「我的模板」，从模板创建即还原列。
- 保存为模板入口(右上角/命令面板)对数据库页补齐 `kind`+`database_json`。

### 修复
- 修复**从模板创建数据库二次丢列**（`attr_defs.name` 唯一导致同名属性重复建列被静默跳过）；按名复用已有属性。
- 修复保存模板 `NOT NULL constraint failed: templates.created_at`（INSERT 参数顺序错位）。
- 修复数据库模板创建后列不显示（加列后 `bumpReload` 刷新视图）。
- 修复数据库模板文件名未带模板名（创建时传 `t.name`）。

### 变更
- 移除「我的一份简历」模板。
- 页面控制条下移；移除新页面「设置个人模板」占位按钮。

## [1.80.0] - 2026-09-03

> **模板体系升级 + emoji 图标选择器 + 页眉焕新**。功能版。

### 新增
- **模板中心**：内置模板专业化重做（深度读书笔记/会议纪要/项目复盘/旅行计划/家庭记账）+ 模板卡片**题头图预览**（封面在顶、内容快照在下）。
- **保存为模板**：右上角工具栏入口 + 保留页面**题头图/图标**（创建时还原封面+图标）。
- **页面图标**改为 **emoji 选择器**（左侧分组 tab + 搜索（可选可输入）+ 最近使用 + 网格 + 顶清除/随机），照 Notion 式布局。
- **使用指南**丰富：新增 甘特图 / 看板与标签 / 搜索与语义检索 / 封面与主题外观 四篇。

### 变更
- 页眉布局：页面图标**大号 + 一半叠题头图**；更换图标按钮与更换题头图同一行；标题与工具栏间距缩小。
- 右上角工具栏「⋯」折叠不常用（导出/宽度）；导出/历史菜单点击背景关闭。
- 编辑器工具栏「保存为模板」移入导出区。

### 修复
- 修复题头图**不能拖拽调整高度**（图标行遮挡拖拽手柄）。
- 保存为模板时图标丢失、从模板创建不还原图标。
- 页面操作行默认隐藏（hover 标题区显示）。

## [1.79.2] - 2026-09-04

> **甘特图列宽 + 标签面板修复**。补丁版。

### 修复

- **甘特图列宽拖拽最小限度**：min 160→430px（标题+负责人+2 日期+间隔）——拖太窄时日期列不再溢出截断。
- **点卡片进页面不再自动弹添加标签面板**：`addTagSeq` 单调递增永不复位，导致之前点过一次"添加标签"后每次进入页面都自动弹标签面板。加 `ackAddTag` 消费置 0——仅用户主动点"添加标签"才弹。

## [1.79.1] - 2026-09-04

> **桌面版架构图/样式修复——CSP 内联样式拦截**。补丁版。

### 修复

- **桌面版架构图 subgraph 叠成黑块、组件样式不应用**（Web 好、桌面坏）：
  console 报 `Refused to apply inline style ... style-src ... 'nonce-...'`——Tauri 自动给 `style-src` 注入 nonce，浏览器规则使其忽略 `'unsafe-inline'` → React/DOM 的 style 属性（mermaid SVG/组件定位）全被拦。
  加 `dangerousDisableAssetCspModification: true` **禁 Tauri 自动改 CSP**——保留 `style-src 'unsafe-inline'`，内联样式正常应用，桌面版架构图/UI 修复。

## [1.79.0] - 2026-09-04

> **数据库看板拖拽完善 + 桌面架构图根治 + 调试控制台**。含新特性，语义化次版本。

### 数据库看板（体验接近独立看板）

- **列(分组)拖拽换序**：pointer-based，列 header 拖动重排分组顺序；落点显示**插入位置竖线**(插前左缘/插后右缘)、浮动列标题条跟随、拖动列半透明。
- **卡片跨列拖动**（改分组值）。
- **「未设置」列**移到最左（固定）；**切换分组字段**后列顺序重置（可重新拖）、顺序存视图 config。
- **分组字段下拉**改视口 fixed 定位——不被侧边栏遮挡。

### 修复

- **桌面版架构图布局乱（Web 好、桌面坏）**：锁定为 mermaid **parser 独立 chunk 在桌面 `app://` 加载失败**。加 `inlineDynamicImports:true` 强制 mermaid/parser 等所有动态 chunk 内联进主 bundle——零独立 chunk，桌面/Web/开发版一致。
- **正式版开启调试控制台**：`.devtools(true)` + tauri `devtools` feature——正式版 `Ctrl+Shift+I`/`F12` 可开 WebView2 控制台。

## [1.78.2] - 2026-09-04

> **桌面版架构图根治 + 数据库看板拖拽 + 浮层层级**。补丁版。

### 修复

- **正式版架构图布局乱（Web 好、桌面坏）**：动态 `import("mermaid")` 在桌面 Tauri `app://` 下 chunk 相对路径加载失败 → 布局引擎(dagre)缺失 → subgraph 叠成一整块。改**静态 import mermaid 并入主 bundle**（移除 manualChunks）——零独立 chunk，桌面/Web/开发版布局一致。
- **统一浮层层级**：搜索面板/命令面板(Ctrl+K)/同步弹窗设为最高阶(1500)——不再被文件预览(600)遮挡；文件预览提到 600；数据库分组字段弹窗 300——不被侧边栏遮挡。
- **数据库看板视图卡片可拖拽**：原 HTML5 drag 被 Tauri 抑制，改 pointer 拖拽（浮动卡 + 落点列高亮 + 跨列移动改分组值）。

## [1.78.1] - 2026-09-04

> **Web 版 Mermaid 完整打包 + 日期校验**。补丁版。

### 修复

- **Web 版架构图布局乱**：`build:web` 用独立的 `vite.web.config.ts`，之前 `manualChunks` 只在桌面配置文件生效——Web 版 mermaid 仍拆成 `core/parser`(布局引擎不全)。给 Web 配置加同款 `manualChunks`，Web 版 mermaid 也完整加载（单 chunk 3020KB），与桌面/开发版一致。
- **甘特图日期输入校验**：文本输入仅接受合法 `YYYY-MM-DD`（含月/日范围校验）或清空，无效忽略（不存脏数据）。
- 数据库筛选框加说明（placeholder「按标题筛选…」+ 提示）。

## [1.78.0] - 2026-09-04

> **原生甘特图视图 + 数据库/日期增强 + 复制功能**。含新特性，语义化次版本。

### 新增

- **数据库「甘特图」视图（原生）**：用日期列（开始/结束，或 4 个 date 列计划/实际两组）渲染网格填色甘特图——时间轴、网格线、外围框线、今日标记、每行标题/负责人/开始/结束。
  - **日期可直接编辑**：文本输入（`YYYY-MM-DD`）+ 📅 SVG 日历选择器（`showPicker`），改动即存、图形实时刷新。
  - **列宽可拖拖调整**（标题/负责人/日期），"任务"表头右缘手柄。
  - **自适应**：日期范围贴合数据、日期刻度按跨度每天/每周、字体内置。
  - **主题跟随**：背景/边框/文字/网格/日期控件随亮暗主题；暗色下清晰。
- **内置「项目计划·甘特图」数据库模板**（开始/结束日期 + 类别/是否完成/负责人）。
- 数据库 `date` 列、属性栏 `date` 值也用**日期选择器**。
- **侧边栏节点工具弹窗**：fixed 不遮挡 + 点击背景关闭；「…」菜单加**复制为副本**、**复制到其他空间**。

### 修复

- **正式版 Mermaid 图布局乱（开发版好）**：`htmlLabels:false` 用 SVG label + **mermaid 打包不拆分**（manualChunks 完整加载布局引擎）。
- 暗色主题下表格/属性输入控件 `color-scheme` 跟随主题。
- 甘特图各项布局/对齐/列宽/刻度细节修正。

## [1.77.1] - 2026-09-04

> **正式版 Mermaid 修复 + 同步状态胶囊**。补丁版。

### 修复

- **正式版 Mermaid 图布局乱（开发版好）**：`htmlLabels:false` 用 SVG text label——HTML label 由浏览器/CSS 排版，发布版宿主样式不同导致换行错乱；SVG label 由 mermaid 自算布局，发布版/开发版一致。三处 `mermaid.initialize` 统一。
- **同步面板顶部"已登录"与当前空间一致**：顶部分胶囊原用全局 authed，当前工作区未绑 token 时显示"已登录"但下方是登录表单（矛盾）。改为反映当前激活空间的绑定状态。

## [1.77.0] - 2026-09-04

> **题头图定位 + 看板拖拽完善**。含新特性，语义化次版本。

### 新增

- **题头图上下拖动定位**：`pages` 加 `cover_pos`（背景位置 0-100%），封面区拖动画调整背景位置（`background-position`），实时预览 + 松手持久化；与高度拖拽 handle 分开。
- **题头图重建**：删除 12 个渐变预设 + 5 个 SVG 代码生成封面；新增免版权风景照片（峡湾/雪峰/海岸/绿雾/瀑布/树木）+ 保留秋山。

### 修复（看板列拖拽）

- **列拖拽体验**：加浮动列跟随 + 插入位置竖线（插前/插后）；修复竖线超出容器；"未分类"列移到最左且不允许拖拽。
- **列拖拽方向/生效**：`reorder_tag` 支持 before/after 侧；落点健壮化（X 最近列）；`onUp` 读 ref（修闭包旧值导致"移到不了最右"）；按拖动方向判定插入侧。
- **列卡片移动不影响页面树顺序**：卡片移动只改 tag（`move_card`），不重排 `sort_order`——页面树层级/顺序保持不变。
- **题头图背景拖拽方向**：鼠标向下→图片向上（抓起背景直觉）。

## [1.76.0] - 2026-09-04

> **看板列拖拽 + 封面题头图美化**。含新特性，语义化次版本。

### 新增

- **看板列(组)拖拽换序**：列头可拖动调整整列顺序（`reorder_tag`，tags 加 `sort_order`，board 按序）。
- **封面题头图美化**：
  - **渐变**换成科技感/空灵/素雅三组（量子/星海/极光/夜幕…）。
  - **新增 5 张免版权风景照片**（picums.photos）：峡湾/雪峰/海岸/绿雾/瀑布。
  - **删除 5 个内联 SVG 代码生成的封面**（山峦/科技/星空/海浪/城市）。保留秋山等。

### 修复

- **标签搜索框占满面板宽**：`.tag-input` 90px 覆盖了 `.tag-picker-input`，加更高特异性规则覆盖。

## [1.75.0] - 2026-09-04

> **标签体系 + 看板拖拽**。含新特性，语义化次版本。

### 新增

- **标签支持手动设置颜色**：`tags` 表加 `color`，`set_tag_color` 命令；`tagColor` 支持自定义 hex（软=透明）。预设常用色板 + 调色板 + **hex 输入保存**，选色后自动关面板。
- **系统预设状态标签**：未完成(红)/进行中(黄)/已完成(绿)——migrate 预置（幂等），看板按标签即这 3 列。
- **看板卡片拖拽**：改 pointer-based（修复 HTML5 drag 在 Tauri WebView 失效）+ 浮动卡片跟随 + 拖后不误触打开 + 视图禁文本选择。**同列拖拽换序**（`reorder_card`，落点卡片插入 + 重排 sort_order）。
- 标签面板：管理标签**不点击即编辑**（用 ✎）、搜索框加宽。

## [1.74.0] - 2026-09-04

> **搜索大改 + AI 配置重构**。含大量新特性，语义化次版本。

### 新增

- **搜索支持多关键词**：空格分词、多词**都出现**（AND，子串 LIKE 匹配，不受 trigram 短中文词影响）。
- **全空间搜索 + 跨空间跳转**：搜索默认「全空间」；点击属于其他空间的结果**自动切到该空间**再打开（`SearchResult` 带 `workspace_id`）。
- **AI 助手与语义检索彻底独立**：两个独立功能/开关，互不依赖（`enableEmbedding` 独立开关；支持 DeepSeek 对话 + 本地 Ollama 嵌入）。
- **服务商预设**（国产优先，DeepSeek 第一）：DeepSeek/Ollama/智谱 GLM/通义 Qwen/Kimi/硅基流动/OpenAI，选预设自动填地址/模型。默认服务商 DeepSeek + 模型 `deepseek-v4-flash-vision-exp`。
- **AI 设置界面重构**：配置块并排/等宽等高、黄金比例面板、宽一倍、酷炫渐变图标、启用开关右上角 + 关闭禁灰、模型下拉来自探测结果并自动选第一项、独立测试按钮。

### 修复

- **搜索中文内容崩溃退出**（`build_like_snippet` 字节切片越界 panic → db 互斥锁 poison → 崩溃）：切片前 `floor_char_boundary` 对齐字符边界。
- **桌面搜索卡「搜索中…」**：`embed_text` 无超时挂起，改 8s 超时 + FTS 兜底。
- **切换看板/关系图视图时自动关闭文件预览**。
- **Mermaid 复杂图渲染**：`useMaxWidth` 默认自适应容器。

## [1.73.2] - 2026-09-03

> **侧边栏工具栏折叠**。补丁版。

### 改进

- **侧边栏节点浮动工具栏折叠成「…」菜单**：hover 树行原直接显示多个按钮（重命名/新窗口/复制/新建/删除）太宽，改为 hover 显示一个「…」按钮，点开弹出动作菜单（重命名 / 新窗口打开 / 新建子页面 / 子文件夹 / 删除）。菜单开启时保持显示（`is-open`），避免鼠标移开树行菜单消失。

### 说明

- 原「复制到其他工作空间」（CopyPageAction）从工具栏移除（其独立复制菜单不再嵌入「…」）——复制入口暂缺，后续补。

## [1.73.1] - 2026-09-03

> **Mermaid 渲染修复**。补丁版。

### 修复

- **Mermaid 复杂图（嵌套 subgraph + `<br/>` + 跨 subgraph 引用）渲染布局错乱**：在 ShuyoNote 预览 `.md`/编辑器 mermaid 块时，architecture.md 这类图会堆叠错位。三处 `mermaid.initialize` 补健壮配置（`securityLevel: loose`、`flowchart.htmlLabels`、`curve: basis` + `useMaxWidth: false`），覆盖 md 预览 / 编辑器节点 / 导出。

## [1.73.0] - 2026-09-03

> **组织共享空间 + 双向导航**。含新特性，语义化次版本。服务端 `create_space` 支持 `org_id`（详见 sync-server）。

### 新增

- **组织下创建共享空间**（组长）：组织卡片加「创建共享空间」按钮 → 输入名 → 空间归属组织（`spaces.org_id`），**组员默认可访问**（创建时组织成员快照进空间成员）；之后组织新成员可单独加（灵活）。
- **同步面板 ⇄ 账户页 双向导航**：理清职责（同步面板=同步操作高频，账户页=账号+组织管理低频）。同步面板当前账号加「管理」→ 跳账户页；账户页同步身份加「去同步」→ 返回主界面。
- **生成邀请码后自动复制**：组长生成即复制到剪贴板，直接可用。

### 修复

- **新建组织用应用内 inputDialog**：原用浏览器原生 `prompt()`（丑），改为应用内输入弹窗（与 confirmDialog 同风格）。

## [1.72.1] - 2026-09-03

> **UX/修复补丁**。补丁版。

### 新增

- **侧栏条目加「重命名」按钮**：改名入口原只能双击（隐藏难发现），现 hover 侧栏条目可见 ✎ 按钮，点击即改名（文件夹内文件/子节点通用）。改名底层（`save_page` 部分更新 + 同步）本就完整，仅补入口。

### 修复

- **文件预览层不再遮挡新建/同步弹窗**：`.fm-preview-overlay` z-index:50 > 弹窗 40，预览视图打开时盖住新建菜单/同步弹窗。把两者 z-index 提到 60。
- **登出成功不显示「已登出」**：回到登录表单已说明状态，提示是多余噪音，改为登出成功清空状态。
- **Web 版同步面板整体禁灰**：Web 不支持多设备同步，下面面板禁灰（opacity + grayscale + 不可交互），避免用户填了也用不了。

## [1.72.0] - 2026-09-03

> **注册流程闭环**（注册→入组→进空间→同步）。含新特性，语义化次版本。服务端已支持注册邀请码准入（详见 sync-server）。

### 新增

- **注册 tab + 注册邀请码**：账号区改为「登录/注册」tab。登录只需邮箱+密码；注册展示邮箱+密码+**注册邀请码**。服务端 `/auth/register` 已要求 `register_code`（公开服务器防外人注册），客户端 UI 补齐输入——用户能凭码注册（不再被 400 拒）。
- **注册后「未入组」引导**：新注册用户（无组织/无空间）不再看到误导的「创建组织」，而是清晰列出加入方式——用组织邀请码入组 / 被组长邀请（批准）/ 被加为空间成员（才能同步空间）。关键提示「加入组织 ≠ 能同步空间」。
- **分支**：注册邀请码准入（`register_code`）在服务端（`server_config` 表 + admin「设置」tab 可设置/轮换），客户端表单已接。

### 工程

- `team_register` 命令/契约/API 支持 `register_code`；`EditRow` 增加 `loginRegisterCode`/`authMode`。

## [1.71.3] - 2026-09-03

> **单实例唤醒修复**。补丁版。

### 修复

- **二次启动唤起最小化实例到前台**：单实例回调原只用 `set_focus()`——最小化的窗口 set_focus 不取消最小化，二次打开像没响应。改为先 `unminimize()` 还原最小化 → `show()` → `set_focus()`，二次启动自动还原并调到前台。

## [1.71.2] - 2026-09-03

> **客户端产品/架构改善**：单实例、组织成员只读、邀请友好提示。

### 新增

- **单实例限制**：第二个实例启动时唤起第一个，禁止多开。理由：客户端是本地优先单库（meta.db 一个 device_id / token / auth_sessions），多实例互相覆盖 token、device 绑定冲突（同机不同账号各起实例会导致 403）。架构 ADR 已记录。
- **组织成员只读**：任一组织成员可看成员列表（只读）；管理操作（邀请/停用/移除/改角色）仅组长（admin）。服务端 `list_org_members` 放宽 + 客户端管理按钮按角色显示。

### 修复

- **组织管理只对组长拉成员**：member 拉取成员被 403，改为只对 admin 组织拉取（配合成员只读）。
- **空间邀请未注册用户友好提示**：不再生硬 404「成员操作失败」，提示「该邮箱尚未注册：请对方先注册，或由组长发邀请码」。

## [1.71.1] - 2026-09-03

> **同步明细补全**。补丁版。

### 修复

- **同步明细包含附件**：上传/下载的附件（md 等）也计入同步明细（此前 sync_attachments 同步附件但不进明细，看不到）。
- **删除的文件夹/页面在明细显示名称**：delete 变更嵌入节点标题，不再只显示 id 前段。

## [1.71.0] - 2026-09-03

> **多设备同步链路增强 + 修复**：同步历史/明细、记住邮箱、空间名修复、自回传修复。含多个新特性，语义化次版本。

### 新增

- **同步历史**：每次同步记录结果（✓/✗、时间、上传/拉取数），底部展示，可**清空**。
- **同步明细**：历史每条可展开**逐实体明细**（方向/类型/操作/**页面标题**），看这次同步动了哪些页。
- **记住邮箱**：同步/保存过的空间，登录表单默认填入上次登录的邮箱（不用重输）。
- **同步面板只显示当前活动空间**（不再全列所有工作空间）。

### 修复

- **同步后刷新历史**：同步完成立即把最新一条加到历史列表（含明细）。
- **刷新后空间名显示为 id**：已绑定空间刷新后变回裸 id——改为重新拉取 remoteSpaces，显示空间名。
- **去掉重复的「同步全部」按钮**：与卡片内「同步」重复，删除。
- **同步自回传**：同一设备推上去的变更又被自己拉回来（"上传N/拉取N"冗余）——pull 支持 `exclude_device` 跳过自己设备的变更（服务端+客户端）。
- **同步面板美化**：登录/注册主次分明、字段分组、卡片呼吸。

### 工程

- 锁 `tauri-plugin-updater` 至 2.10.1（匹配 npm 侧，tauri build 不再拒绝）。

## [1.70.2] - 2026-09-03

> **同步面板打磨 + 管理性 UI 收敛**。聚焦同步面板，补丁版。

### 改进

- **同步面板只显示当前活动空间**：不再列出所有工作空间，聚焦当前正在编辑的空间；切空间/关面板时刷新到当前空间。
- **同步面板美化**：登录/注册主次分明、字段分组清晰、卡片留白呼吸。
- **「成员管理」只对空间管理角色显示**：普通成员（viewer/editor）不再看到成员管理（管理性操作收敛到 owner/admin），回归"绑定空间 + 同步"的简洁。

### 工程

- 服务端管理后台（`/admin/*`，用户/空间/组织/审计）已上线（`/admin/` 页面），给部署方运维视角；客户端管理性 UI 按其定位收敛。

## [1.70.1] - 2026-09-03

> **多设备同步链路修复 + 账号邮箱可视化 + 设置面板打磨**。服务端新增 `/auth/me`。
> 修复主导，补丁版。

### 新增

- **登录账号可视化**：同步面板 / 账户页「已登录」卡显示**当前登录邮箱**（不再只显示服务器地址），换邮箱登录能看清身份。
- **设置对话框可拖拽调整大小**（`resize: both` + 上下限）。

### 修复

- **启动时校验登录 token 有效性**：恢复 token 后调服务端验证，失效则清空并引导重新登录——根除了"本地存无效 token 却显示已登录"导致的组织管理 /orgs 401。
- **登录切换时清理旧空间 token**：新账号登录后，同服务器其它空间 sync token 覆盖为当前 token，避免残留旧账号会话导致 401/数据错乱。
- **同步须绑定团队空间**：服务端 S5+ push/pull 强制 `require_space`，单用户模式（space 留空）无法同步——入口提前拦截并明确提示"需绑定团队空间"，修正了"未配置同步目标"的假象与 403。
- **账户页面板美化**：卡片式布局 + 状态胶囊 + 区块标题强调条。

### 工程

- 服务端新增 `GET /auth/me`（返回当前用户 email），已部署生产。
- 团队版文档链补充：账号邮箱绑定方案（`team-account-email-binding.md`）、账号注销（毕业交接）。

## [1.70.0] - 2026-09-03

> **团队版组织交互补全**：账号注销（毕业交接）、邀请待加入/批准、邀请码加入组织、同步按钮规范化、标题栏胶囊修复。服务端已上线，本版为客户端侧接入与打磨。含多个**新特性**（注销 / 邀请码 / 邀请待加入），语义化次版本。

### 新增

- **账号注销（毕业交接）**：账户页「注销账号」+ 组织管理成员「注销」——注销后账号作废，数据转交给组织组长（科研毕业交接）；需二次确认。
- **邀请待加入**：组长邀请未注册成员 → 显示「待加入」，成员自注册后组长批准/拒绝入组（修复此前"自动建号+随机密码"的死账号缺陷）。
- **邀请码加入组织**：组长生成邀请码，新用户凭码加入（组织不公开，契合含密定位）；组织管理顶部有「凭邀请码加入」输入。
- **同步按钮规范化**：加「同步」中文标签 + 云端同步图标，与「＋ 新建」同款幽灵按钮风格。

### 修复

- **标题栏同步胶囊**：登录后即时出现、登出后即时消失（此前需刷新页面；登出仅清 token 而保留 server_url 导致胶囊残留，现改为仅在已认证时显示）。
- **同步按钮竖排/图标不显示**：`.btn-sync` 被 28px 方形幽灵按钮组（1831）覆盖、且缺 `white-space:nowrap`，导致图标被挤掉、文字竖排——移除冲突规则并补 `nowrap`。

### 工程

- `SHUYONOTE_STATE` / 团队版文档链补充：账号注销（毕业交接）、邀请码加入组织方案（详见 sync-server `team-account-deactivation.md`、`team-org-invite-code.md`）。

## [1.69.0] - 2026-09-03

> **团队版 · 组织管理 P0（课题组）**：组长建组织、按邮箱开通成员、停用/启用、两级角色。服务端已上线，这是客户端侧接入。

### 新增

- **组织管理（桌面端）**：设置中心「账户」页新增「组织管理（课题组）」区块——登录团队账号后，组长可：
  - **新建组织**（课题组）
  - **查看成员**（成员列表，含角色 / 停用状态）
  - **按邮箱邀请**成员（未注册者自动开通账号并入组）
  - **停用 / 启用**成员（停用立即拒绝登录与鉴权，但保留其数据）
  - **移除**成员（组织内移除，不删数据）
  - 对应服务端 `/org/*` 端点（`orgs` / `org_members` / `spaces.org_id`，schema v5）。
- **两级角色**：组长（admin）管理组、成员（member）看自己的空间——契合科研课题组"导师看全组、学生看自己"的模型。

> ⚠️ **Web 版不支持组织管理**（仅桌面；team_* 命令在 Web driver 抛"仅桌面"）。
> ⚠️ 服务端需为新版（含 `/org/*`）；跨平台部署须在目标平台编译（见 sync-server `deploy.md` §7）。

### 架构预留（本期不实现，仅文档）

- **部门层级**：org 下将来可加 `departments`（多级）服务中大型企业，用纯增量加表加列（`org_members.department_id` + `org_roles`），`require_space` 空间权限模型不变。
- **SSO / 外部身份**：将来加 `user_identities`（provider + external_id，用 IdP 稳定标识而非 email）；SSO 只是"另一种获得本地 session 的方式"，复用 `auth_user` 中间件 + `sessions` 表。具体实现见 sync-server `team-edition-implementation.md` §3.4。

### 工程

- 服务端 schema v5 迁移（`orgs`/`org_members` + `spaces.org_id`，幂等向后兼容）；`auth_user` 中间件拒绝 disabled 用户（停用立即生效）；`deploy.md` 补跨平台构建警示。

## [1.68.0] - 2026-09-03

> **文件预览体系**（markdown/图片/视频/音频/PDF 五类点文件名应用内打开）+ 插件面板重做 + MD 阅读版式。新特性为主，次版本。

### 新增

- **文件预览体系**：文件管理器与侧栏点击文件名为以下类型在应用内打开（与 PDF 一致，不再跳系统外部应用）：
  - **markdown**：阅读版式（列宽 `--doc-width`、内容列居中、内部左对齐），带**目录侧栏**（从标题 h1–h6 收集、点击滚动定位、可拖拽 160–480px 调宽）、**适配窗口/文档宽**切换、`mermaid` 渲染。
  - **图片**：专业看图器——滚轮缩放（0.1x–4x）、指针捕获拖拽平移、**旋转 90° 逆/顺时针**、双击复位、中心缩放、纯色衬底、**查看原图**（系统看图器）。
  - **视频**：应用内播放（居中、限宽限高、圆角阴影、`preload=metadata`）。
  - **音频**：居中卡片（图标 + 文件名 + 播放器）。
  - **office/zip/csv 等无内置预览**：点击时 **toast 提示「正在用系统默认应用打开…」**再调系统，避免静默跳系统。
- **插件面板重做**：改为**卡片网格**（图标色 chip、状态灯、命令数、描述），并**重定位为管理真正的磁盘插件**——之前误把内置命令分组（设置/帮助/PDF 等）当作可开关插件展示。PDF 插件图标改为带"PDF"角标的红文档；右上角状态与控制在**一个开关**上合一。

### 变更

- **MD 预览阅读版式**：从裸 HTML 文档流升级为阅读版式——限宽居中、标题层级用字号/字重区分、引用/代码/表格/图片精致化；修顶部被垂直居中裁掉的问题（`align-items:stretch` + 内容列 `margin:0 auto`）。
- **统一拨动开关**：四种开关（设置中心文字胶囊 `.set-toggle`、AI `.ai-toggle`、插件 `.plugin-switch`、About 外链）统一为 `.ui-toggle`（on=accent、off=灰、knob 平移 + focus-visible）。
- **布局变量**：新增 `--titlebar-h`（自绘标题栏 32px/系统 0）、`--activity-w`（左竖条 48px）；预览/TOC 抽屉等 fixed 层据此避开顶级 chrome，不再覆盖标题栏。

### 工程

- `SHUYONOTE_STATE.md` 新增 §3.1 **文件预览体系**（五类预览实现、布局变量、XSS sanitizer 说明）；W5 技术长文成稿（`docs/content/`），推荐软文移交私有仓库。

## [1.67.1] - 2026-09-02

### 修复

- **标题栏 / PDF 阅读器头部拖不动窗口**：Windows 上窗口默认带内置 drag-drop handler，它会禁用 HTML5 拖拽 API，而 `data-tauri-drag-region` 正是靠它拖窗口——所以自绘标题栏与 PDF 头部都拖不动。主窗口 `drag_and_drop(false)` 后拖拽区生效，并为 PDF 阅读器头部补上 `data-tauri-drag-region`。

  > ⚠️ **取舍**：`drag_and_drop` 在 Windows 上是二选一——关之后标题栏可拖，但 **OS 文件拖入上传失效**（两者互斥）。文件视图的「＋ 上传文件」对话框入口保留，未退化到无法上传。若不能接受，可考虑只留左半段标题栏可拖、右半段放文件拖入区。
  > 注：Tauri 2 的 Rust API 只有 builder 侧 `drag_and_drop`，没有运行时 `set_drag_drop_enabled`，故「文件视图临时打开」方案不可行，已放弃。

## [1.67.0] - 2026-09-02

> 桌面端窗口外观：自绘标题栏 + 系统标题栏染色 + **材质（Mica）**。新特性 + 用户可感知的行为变更，故为次版本。

### 新增

- **自绘标题栏（桌面端）**：顶栏显示「当前页面 · 空间」与同步目标，右侧为最小化 / 最大化 / 关闭。尺寸与交互沿用 Windows 习惯（32px 高、46×32 按钮、关闭悬停变红），拖拽与双击最大化由 `data-tauri-drag-region` 提供。可在**设置 → 外观 → 自定义标题栏**一键退回系统标题栏，切换即时生效、无需重启——Windows 上无边框窗口需自行接管 Aero Snap 与边缘缩放，保留退路以防个别机器手感不对。
- **系统标题栏跟随主题**：即使关掉自绘标题栏，系统标题栏也会随明暗主题染色（Win10 1809+ 转暗；Win11 22H2+ 用 `DWMWA_CAPTION_COLOR` 精确匹配侧栏配色）。颜色取自 CSS 变量，换强调色会跟着变。
- **材质（Mica）开关**：顶栏透出桌面壁纸，`Win11 22H2+ 生效，旧系统静默降级`；默认关（壁纸较花时可能影响观感）。与标题栏染色互斥——由全局标记协调，切主题不会覆盖 Mica 状态。
- **系统窗口菜单**：右键标题栏/`Alt+Space` 唤出真正的系统菜单（还原 / 移动 / 大小 / 最小化 / 最大化 / 关闭）——用 `GetSystemMenu`+`TrackPopupMenu` 调原生菜单，而非自绘仿制品（仿制品做不到「移动 / 大小」那种进入系统拖拽模式的行为）。位置用 Rust 侧 `cursor_position()` 取物理坐标，避免 DPI 缩放错位。

### 变更

- **取消 AI 额度门槛**：此前免费额度用尽会拦截并提示「升级 Pro」，但 AI 推理成本由用户自带的模型端点（本地 Ollama 或自己的密钥）承担，我方既不代付算力就不应限制；且 Pro 无支付入口、`plan` 仅存 localStorage。现改为**用量只统计不拦截**，相关提示一并移除。将来若提供托管推理，可由 `ENFORCE_QUOTA` 一处开关恢复。
- **窗口标题反映真实内容**：从固定的「ShuyoNote 数友笔记 · vX」改为「页面 · 空间」，开多个独立页面窗口时任务栏可区分。关掉自绘标题栏时同样生效。
- 同步状态芯片移入标题栏，侧栏不再重复显示（关掉自绘标题栏时会回到侧栏）。
- 新页面引导的四个动作项去掉底色与描边，改为 hover 才显淡底。

### 修复

- **独立页面窗口与主窗口不一致**：`open_page_window` 建的窗口此前仍是系统标题栏；同时 capability 作用域只含 `main`，导致这些窗口调用窗口 API 会被**静默拒绝**（按钮点了没反应）。现统一为无边框 + 自绘标题栏，作用域扩至 `page-*`。
- **系统菜单 DPI 错位**：浏览器 `screenX/Y` 是缩放后的逻辑像素，在 1.25×/1.5× 屏上直接传 `TrackPopupMenu` 会错开数十像素；改为 Rrust 侧取物理光标坐标。
- **失焦变淡**：原生标题栏在窗口失焦时标题会变淡，自绘的若不实现，多窗口时分不清哪个是当前窗口。

### 工程

- `syncTagLabel` / `syncTagColor` 抽到 `lib/syncTag.ts`：已被侧栏、标题栏、同步面板三处使用，同一服务器地址在各处必须同色。
- 记录 **i18n 决策**（暂不做 + 触发信号 + 三阶段路径）与新代码的止血约定，见 `docs/SHUYONOTE_STATE.md` §6 与 `docs/development.md` §7。
- 渠道首篇长文草稿《本地优先笔记应用的存储布局》就绪（`docs/content/w5-local-first-storage.md`）。

## [1.66.0] - 2026-09-01

> 这一版集中重做了**左侧导航与全部弹层面板的信息架构**：新增最左侧竖条（activity bar）、独立设置中心，并把散落各处的入口按「高频/低频、可逆/不可逆」重新归位。团队版（M27）客户端也在本版打通。

### 新增

- **左侧竖条（activity bar）**：常驻最左侧，承载全局导航（笔记 / 文件 / 看板 / 关系图）与全局工具（搜索 / 回收站 / 模板 / 设置 / 关于）。点当前活动图标可收起/展开侧栏；活动与侧栏状态持久化。侧栏原先上下各一排图标的布局就此取消。
- **独立设置中心**：左侧标签栏 + 右侧内容，八页——外观 / 空间 / 账户 / 数据 / 插件 / 安全 / AI / 关于。命令面板新增 `打开设置`、`加密与安全设置`、`锁定笔记（加密）`。
- **团队版 M27 客户端**：注册 / 登录 / 登出、团队空间绑定、成员管理（邀请 / 改角色 / 移除，按 admin·owner 权限门控），全部经 Rust 代理调用同步服务端（绕过 WebView2 同源限制）。会话按服务器存在 `auth_sessions`，同步优先使用它。
- **空间根下可上传文件（收件箱）**：文件可直接传到空间根目录并标记「未整理」，支持拖入、一键移到文件夹。
- **搜索键盘导航**：`↑`/`↓` 选择、`Enter` 打开、`Esc` 关闭，选中项高亮并自动滚入视野；空查询时展示可点击的用法示例（`prop:属性=值`）。
- **Web 版部署版本标记**：`version.json` 随构建自动生成，「检查更新」据此对比线上版本。

### 变更

- **端到端加密移出主题面板**，进入设置「安全」页：三态状态卡、开启需两次输入口令（≥8 位）、入口处明写「口令即密钥，丢失无法找回」；**关闭加密移入红色危险区并要求二次确认**（此前它与「禁用插件」长得一模一样，误点即触发全库解密重写）。
- **账户中心并入设置「账户」页**；备份 / 恢复与存储清理并入设置「数据」页；空间的配色 / 删除 / 导入导出并入设置「空间」页——侧栏底部栏整条移除，页面树占满高度。
- **四个面板重做**：同步、工作空间切换、搜索、存储 / 空间管理。统一为三段式布局、状态徽章、危险操作与常规操作视觉分离；存储面板新增占比条与图例，一眼看出空间被谁占用。
- **同步面板登录即落盘**：登录 / 注册 / 选定团队空间后自动保存，不再需要手点「保存」；登出同样落盘，避免重开面板时旧令牌被读回。

### 修复

- **确认对话框被模态面板遮挡**：重新定义并固化层级（弹层 1000 / 拖拽 1100 / 模态 1200 / 迁移进度 1300 / 确认框 1400 / toast 1500）。此前从存储面板点「清空回收站」，确认框会渲染在面板之下，看起来像点了没反应。
- **团队版命令参数名**：Tauri 2 只接受 camelCase 参数键，`team_*` 命令一直传 `server_url`，导致注册 / 登录 / 成员管理全线报「missing required key serverUrl」。命令契约检查已加入静态守卫，防止再犯。
- **空间导出漏掉根目录文件**：导出按内连接收集附件，`page_id IS NULL` 的文件会被整个漏掉（导出包缺字节、导入端留下坏引用）。已改为包含无归属附件，并加单测锁定。
- **已删除的工作空间仍出现在同步面板**，且会被「同步全部」推拉——现按 `meta.workspaces` 过滤。
- **Web 版「检查更新」误报未部署**：改为绕过缓存请求，并显示真实失败原因（HTTP 状态 / 异常）。

### 工程

- 新增 `scripts/check-doc-links.mjs`（文档相对链接检查）并修复仓库内 28 处死链；命令契约检查新增「参数键必须 camelCase」守卫。
- 新增文档 [Web 同步能力边界](docs/web-sync-boundary.md)：Web 版不支持多设备同步的四层原因与开启路线。

## [1.65.5] - 2026-09-01

### 修复

- **PDF 导出带批注副本清晰度下降**：导出栅格化由 `image/jpeg` 0.85 提升到 **0.95**（大幅减少文字 / 线条边缘的有损伪影），并把导出渲染分辨率从 `scale=2` 提升到 **`scale=3`**（A4 ≈ 225 DPI，原 ≈150 DPI），页面面积上限由 4M 提到 12M 像素以容纳更高 scale。体积会有所增加，但清晰度显著改善。

## [1.65.4] - 2026-09-01

### 新增

- **PDF 导出带批注副本**：PDF 阅读器新增「导出带批注副本」——逐页把原页面 + 该页批注（高亮/画笔/矩形/下划线/便签含正文）合成为一张位图，用 pdf-lib 组装成新 PDF（不动源文件；文本层退化为图像）。修正：页框改用引擎 PDF-point 尺寸（物理尺寸与源一致）、JPEG 压缩（体积/性能）、pdf-lib 懒加载（不进入主 chunk）、一次预取批注（避免 N+1）、逐页进度 + 取消、便签正文栅格化、页间让出主线程。桌面保存走「另存为」对话框（新增 `write_binary_file` 命令），Web 直接下载。核心坐标转换收敛到 `annPxBox`（屏幕 SVG 与导出 Canvas 共用同一几何）。

## [1.65.3] - 2026-09-01

### 修复

- **PDF 预览「未响应」**：桌面端 `render_pdf_page` 原是**同步** command，MuPDF 栅格化（扫描版大幅页面尤甚）在**主线程**执行，阻塞 WebView2 消息循环 → 窗口标题显示「（未响应）」、页面内容渲染不出来。改为 **async command**，把栅格化放到阻塞线程池（`spawn_blocking`），后台渲染、UI 不冻结。（这是 v1.65.2 加 `'unsafe-eval'` 后仍卡死的真正原因——与 CSP 无关；pdf.js 的 CSP 修复按需保留。）

## [1.65.2] - 2026-09-01

### 修复

- **PDF / 附件预览卡死**：CSP 收紧时 `script-src` 只允许 `'self'`，但 pdf.js 的 worker 依赖 `new Function` / WebAssembly 做动态解码（`pdf.worker.*.mjs`），被 CSP 拦截后 worker 挂起，`loadPdf` 永不返回，PDF 预览界面假死。现为 `script-src` / `worker-src` 追加 `'unsafe-eval' 'wasm-unsafe-eval'`（pdf.js 必要需求；保留无 `'unsafe-inline'`，仍防注入的内联脚本）。

## [1.65.1] - 2026-09-01

### 修复

- **PDF / 附件读取回归**：恢复 attachment:// 协议响应的 `Access-Control-Allow-Origin`。此前安全加固时移除了该头，导致桌面端 `fetch()` 附件 URL 时被浏览器 CORS 拦截，PDF 阅读器报「无法读取 PDF」（图片走 `img-src` 不受影响）。现改为回显允许的应用源（`tauri.localhost` / `localhost`），而非 `*`，兼顾安全。

## [1.65.0] - 2026-09-01

### 新增

- **本地静置加密 E1（SQLCipher）**：口令 → Argon2id → 会话内存密钥（不落盘）→ SQLCipher 加密空间库 + 附件；启动默认锁定 / 解锁门控；明文 ↔ 密文双向迁移；锁定态不读；备份 / 导入 / 空间导入兼容加密空间；附件预览按 hash 解密。默认关。
- **服务端 H1 单机加固**：定时备份（WAL 安全快照 + 附件目录，保留 7 份）+ `/health/db` 深度探活（`PRAGMA quick_check`）+ 恢复 / 演练脚本（`restore-backup.sh` / `verify-backup.sh`）。
- **前端 Vitest 单测地基**：88 断言覆盖 10 个纯函数模块（treeReorder / pdfAnnotation / pdfLayout / lexicalValidate / columnsText / drawingText / llm / semanticEmbed / mdToHtml / mdPreview），含 markdown → Lexical 完整往返。
- **Web 版平台能力边界显式降级提示**：同步 / 加密 / 插件三入口显示「Web 版不支持，请用桌面版」。

### 修复（安全加固）

- **服务端**：附件下载路径穿越（补 hash 校验）、legacy `/attachments` 无鉴权（挂 auth）、移除 permissive CORS、登录失败限速（防暴力破解 + 时序侧信道）、过期会话清理、push device_id 绑定用户（防伪造设备）、空间 owner 不可变（admin 不能降级 / 移除 owner）、register 口令强度 ≥8、S6 迁移后 2 个红灯测试。
- **客户端**：attachment:// 协议路径穿越（canonicalize）、E1 加密 × 附件同步断裂（上传前解密 / 下载后加密）、Markdown 预览 XSS（sanitizer）、CSP 收紧（script-src 去掉 unsafe-inline，启动脚本外置）、zip-slip（safe_join）、write_attachment_bytes hash 校验、space_id 校验、E1 迁移 sqlcipher_export 显式检查 + 失败清理 tmp。

### 修复（正确性 / 性能）

- AI 流式错误路径（后端错误用 error 字段而非 delta + 前端 catch 防永久运行中）+ outbound 请求 120s 超时。
- push 批量 INSERT 改单事务（一次 fsync、更短持锁、失败原子回滚）。

### 工程

- 版本号一致性检查脚本（`check-versions.mjs`，接入 build）。
- web 命令契约：未知命令改为明确报错 + 补齐 10 个缺失命令 + `check-web-commands.mjs` 覆盖率检查。
- 前端测试环境引入 happy-dom；`pnpm test` 纳入验证循环。

## [1.64.16] - 2026-08-31

### 新增

- **账户中心看板（U4）**：按服务器分组列身份 + 挂载空间，可同步该组 / 全部（多服务器 × 多空间身份管理）。

## [1.64.15] - 2026-08-31

### 修复

- **updater 根因修复**：`setDownload` 改存对象，避免 React 把函数当 updater；去掉新手引导按钮的 hover 强调。

## [1.64.14] - 2026-08-31

### 修复

- **updater 进度回调 try/catch**：静默下载进度通道误报，进度回调异常不再打断下载流程。

## [1.64.13] - 2026-08-31

### 修复

- **updater 改用 `downloadAndInstall` 单步**：并带出堆栈，便于定位安装失败。

## [1.64.12] - 2026-08-31

### 新增

- **SyncPanel 登录 + 空间绑定（U3）**：登录拿 token + 列出我加入的空间下拉绑定，替代手敲 token / space_id。

### 修复

- **release 脚本**：修复 basename 导入 + `--no-build`；产物按当前版本筛选，避免历史 installer 污染 `latest.json`。

## [1.64.11] - 2026-08-31

### 新增

- **空间切换器同步身份标签（U1）**：每工作空间行显示其同步身份小标签。
- **当前同步目标 pill（U2）**：页头显示「正在以 公司@server 同步」，避免误认账户。

### 修复

- **Web 子路径资源 404**：改用相对 base，修复 Web 在 `/app/` 子路径下资源 404。

## [1.64.10] - 2026-08-31

### 修复（Web 版 PDF 阅读链路）

- **`process` shim 无 `toString/valueOf`**：`main.tsx` 的 `process` 曾用 `Object.create(null)`（无原型），导致 pdf.js 的 `process + ''` 强制转换抛 `Cannot convert object to primitive value`；改为普通对象字面量。
- **pdf 引擎资源路径相对化**：`cMapUrl/standardFontDataUrl` 由绝对 `"/pdfjs/..."` 改为相对 `"pdfjs/..."`，修复 `/app/` 子路径下 cmap/字体 404。
- **pdf worker MIME / 缓存**：nginx 对 `.mjs` 补 `application/javascript` MIME；worker URL 追加 `?v=版本` cache-buster，避免命中旧 `immutable` 缓存。

## [1.64.9] - 2026-08-31

### 修复 / 增强

- **Web 正确性修复**：`web.ts` 平台驱动与桌面后端系统性对齐——修正标签（增/改/删/查/`pages_by_tag`）与 `search_blocks` 的参数形状（api 传扁平 camelCase，此前读 snake_case 导致静默 no-op）；`add_tag` 支持按名 get-or-create 与按 id 关联；`create_tag` 去重、`rename_tag` 命名冲突合并；`get_page` 过滤已删除页；`set_page_cover_height` 钳制 120–720；`create_*` 默认 `"{}"` 内容 + 同级尾插；`clear_trash` 级联删子表并释放孤立附件；补齐 `list_workspace_pages` / `list_all_pdf_attachments`；`import_backup` 兼容桌面/Web 两种 schema。
- **Web 启动性能**：pdf.js 引擎改为按需动态导入，入口 bundle **719KB → 418KB**（gzip 220→127KB），仅在打开 PDF 时加载。
- **Web PWA**：manifest/Service Worker 改用相对路径以在 `/app/` 子路径工作；新增 192/512 及 maskable 图标；SW 缓存匹配全部相对化，可离线。
- **Web 更新检查**：Web 版检测改为对比服务器部署版本 `version.json`，发现新版提示「刷新页面」。
- **侧边栏**：底部工具条在窄栏下不再换行（内容自适应 + nowrap + 短标签）。

## [1.64.8] - 2026-08-30

### 新增

- **下载/安装进度反馈**：「关于 → 检查更新 → 下载并安装」从原来黑盒式的 `downloadAndInstall()` 改为**分段可见**——`下载中 X%`（按字节实时进度条，未知总量时转不确定态动画）→ `正在安装` → `更新完成，即将重启`。下载/安装失败会显示错误并恢复按钮，不再静默吞掉未处理的 Promise 拒绝。涉及 `updater.ts`（拆 `download()`+`install()`、新增 `UpdateProgress`）+ `AboutDialog.tsx`（进度态/阶段文案/错误态）+ `App.css`（进度条样式）。

## [1.64.7] - 2026-08-30

### 修复

- **Prism 启动修复（最终版）**：v1.64.6 将 `prismjs` 标为 external 会把 `import "prismjs"` 留在 bundle 里成为裸说明符，浏览器无法解析（`Failed to resolve module specifier`）。现改为 **index.html 普通 `<script>` 加载 prism 全局（设 `window.Prism`，先于 module）+ prism 正常打包**——bundle 内组件对 `Prism` 的裸引用在运行时解析到该全局，不再报 undefined 或 module 解析失败。

## [1.64.6] - 2026-08-30

### 修复

- **过渡版本（已被 1.64.7 取代）**：将 `prismjs` 标为 external，使 `import "prismjs"` 残留为浏览器无法解析的裸说明符（`Failed to resolve module specifier`），启动问题未解决。

## [1.64.5] - 2026-08-30

### 修复

- **过渡版本（已被 1.64.7 取代）**：显式引入 `prismjs` 并设全局 `Prism`，但 prism 的 UMD 顶层裸引用仍在全局就位前求值，`Prism is not defined` 未根治。

## [1.64.4] - 2026-08-30

### 修复

- **启动诊断捕获运行时错误**：内联脚本除资源 404 外，也捕获主 bundle 执行时的**运行时错误消息**（`window.onerror`），splash 上会显示真正的报错文本，便于定位根因。

## [1.64.3] - 2026-08-30

### 修复

- **启动诊断内联化（不依赖主 bundle）**：主 JS bundle 加载失败/未挂载时，`index.html` 内联脚本会在 splash 上显示**具体失败资源**或"主 bundle 未执行"诊断——即使主 bundle 404 也能截图定位根因。

## [1.64.2] - 2026-08-30

### 修复

- **启动页（splash）永久卡死**：splash 隐藏改为 `DOMContentLoaded` + 硬超时 + 错误兜底——即使 WebView 资源挂起、缓存残留或 JS 加载异常，splash 也**必定隐藏**，不再无限卡在启动图。
- **启动错误可见化**：若启动期间资源加载失败（如 hashed asset 404，旧版本残留）或 JS 运行时报错，错误详情**直接显示在 splash 上**（含失败的资源路径/错误信息），无需开发者工具即可截图定位根因。

## [1.64.1] - 2026-08-30

### 修复

- **升级后卡启动页（splash）**：`index.html` 内联 Service Worker 自愈脚本——在**任何 JS bundle 加载前**检测并清除遗留 SW/缓存，若检测到曾受控则强制刷新到新 bundle。修复旧版本残留在桌面注册过 SW 时，升级后引用已删除的旧 hashed 资产导致前端不挂载、splash 卡死。（该修复未根治——根因实为 Prism 加载时序，最终在 1.64.7 解决。）
- **AI 额度门控（Pro 占位）**：为 AI 能力（视觉识别/文生图/AI 目录/PDF 提问/内联起草）加免费额度记录，用尽时提示"升级 Pro 可继续使用"。核心笔记与语义检索不阻断；真实支付/许可为后续（当前前端占位）。

### 其他

- sync-server 拆分 `main.rs` 为模块（`db`/`sync`/`attachments` + `auth`/`space`/`audit` 占位），为多用户化铺路，行为不变。

## [1.64.0] - 2026-08-30

### 新增

- **文件夹内 MD 应用内打开**：点侧边栏或文件夹里的 `.md` 文件名，直接在应用内**只读预览**（铺满主内容区、不遮侧边栏），预览里可一键「转为笔记」生成可编辑页面（复用 Markdown 导入路径）。
- **Mermaid 图渲染**：MD 预览与编辑器内 ```` ```mermaid ```` 代码块渲染为图，**随明/暗主题自适应**，**切换主题即时刷新**（源码保留 + 主题响应式重渲染）。
- **Mermaid 暗色可读**：Mermaid 主题跟随 app 的 `data-theme`，暗色下不再难以辨认。

### 修复

- **弹窗层级**：md 预览改为内容层（z-index 50），侧边栏弹窗（主题设置/空间管理/备份等）提升至 1000——预览打开时这些弹窗不再被遮挡。
- **打开页面自动关闭预览**：`openPage` 关闭正打开的 md 预览，避免切换页面后预览残留。
- **md 预览布局**：预览渲染恢复为 body portal（避免作为 `.app` flex 子项挤乱布局），铺满内容区且避开侧边栏。
- **Mermaid 转义**：mermaid 源码用 `<pre>`+`textContent` 读取（而非 HTML 属性），修复 `-->` 被转义成 `--&gt;` 导致的 Parse error；渲染时保留源码（否则主题切换读不到）。

### 其他

- sync-server 版本 1.0.0 → 1.1.0；忽略 `docs-private/` 私有规划目录。

## [1.63.0] - 2026-08-30

### 新增

- **升级红点 + 升级说明**：侧边栏底部新增「关于」按钮，检测到新版本时显示红点；「关于」里检查更新后展示**本次更新的说明**，用户可自主选择「下载并安装」或「稍后再说」。
- **公式编辑器 / 手写板可手动调大**：公式编辑弹窗与手写板都支持拖拽右下角调整大小（画布跟随伸缩、保留笔迹）。
- **关于对话框中文名**：显示「ShuyoNote 数友笔记」，英文/中文字号颜色一致、并排基线对齐。
- **使用指南新增子专题**：数学公式 / 绘图 / 分栏 作为「编辑器」下的子页，含插入方式、符号面板、图片/手写识别、Mermaid、AI 文生图、分栏调宽等说明；指南索引与编辑器页交叉链接。
- **更新器根治（稳定 `latest` 通道）**：updater endpoint 改为单一稳定 `releases/download/latest/latest.json`，不再随版本钉死，避免旧版本永远"检查不到更新"；新增 `?updateDebug=<version>` 调试开关预览更新流程。

### 修复

- **关系图缺连线**：`create_page` / 程序化创建页面（如使用指南）时未重建反链，导致这些页面的 `[[双链]]`/块引用不进入关系图；现在创建时也重新构建块/反链索引。
- **检查更新看不到新版信息**：「关于」的检查更新与启动红点检测不一致，现已统一，调试参数下两者都响应。

### 其他

- 图形引用图标（Info / 笔 / 橡皮）统一为描边线性风格。

## [1.62.0] - 2026-08-30

### 新增

- **数学公式**：块级 `/公式`（或 `$$…$$`）与行内 `$…$`，渲染为 KaTeX（懒加载，独立 chunk 不进首屏）；公式编辑器弹窗（Notion 风格：希腊字母 / 运算符 / 关系式 / 式子 / 箭头 / 化学六类符号面板 + 实时预览 + Ctrl+Enter），**主弹窗紧贴公式块下方弹出**，分类符号面板向上。
- **识别图片 / 手写公式 → LaTeX**：公式编辑器左下 🖼（上传/拖入/粘贴含公式图片 → 自动转 LaTeX）与 ✎（canvas 手写板 → 自动转 LaTeX），复用视觉大模型（需在 AI 设置配置支持图像的模型）；识别结果回填、可改后提交（保留人工确认）。
- **关系图居中放大**：初始视图一档放大 + 居中（不再缩在角落）。

### 修复

- **公式块不可输入**：块级公式为纯装饰块（`contentEditable=false` + `mousedown` 阻断），点击仅打开编辑弹窗，块内不可输入。
- **手写板笔画跟手**：canvas 逻辑尺寸按显示尺寸×DPR（坐标 1:1）+ 同步 `drawingRef` + pointer capture，笔画连贯。
- **编辑弹窗定位**：主弹窗贴公式块下方；二级分类面板向上弹出（`.formula-editor` `overflow:visible`）。
- 关系图 / 公式块样式（无边框、无多余空行、主题/个性化配色）。

### 其他

- KaTeX 0.16 → **0.18.4** + 补引 katex.min.css；公式/识别文档体系更新（docs/README、roadmap M26、内置使用指南、README 功能清单）。

## [1.61.0] - 2026-08-30

### 新增

- **编辑器内双链可点击跳转**：正文里 `[[标题]]` / `[[标题|别名]]` / `[[标题#块]]` 渲染为内联可点击链接（`PageLinkNode` + `PageLinkPlugin`），点击跳转到对应页面；序列化仍保留字面 `[[…]]`，全文检索 / 反链 / wiki 导出兼容不变。
- **使用指南升级为多篇双链 Wiki**：内置「使用指南」扩展为「主索引 + 10 篇主题页」（快速开始 / 核心概念 / 编辑器 / 数据库与属性 / 文件夹＝网盘 / PDF 阅读与批注 / AI 助手 / 数据安全与备份 / 常用快捷键 / 常见问题 FAQ），互相 `[[双链]]`，`/帮助` 或命令面板打开。
- **文件夹＝网盘补充指南**：新增「文件夹＝网盘」主题页（上传 / 预览 / 搜索下载 / 版本 / 移动引用）。

### 修复

- **自动更新真正可用**：`capabilities/default.json` 补 `updater:default` 权限（此前 `plugin:updater|check` 被 ACL 拒绝导致「检查更新」失败）；更新端点改为可解析的具体 tag 直链。
- **文件管理视图 PDF 直达阅读器**：点击 PDF 文件名改为打开内置 PDF 阅读器（不再调起系统外部 PDF 应用），去掉了 PDF 的预览按钮。
- **命令面板上下箭头滚动**：高亮项随 `sel` 变化自动 `scrollIntoView`，条目多时列表正确滚动。
- **启动白屏**：主窗口深色背景 + 内容加载完成后再显示（`background_color` + `visible(false)` + `on_page_load`），消除 WebView2 冷启动白屏。

### 其他（上批已并入）

- 更新端点、Cache-Control 缓存头、启动页 splash、wix/nsis 中文安装器、只出 NSIS。

## [1.60.0] - 2026-08-30

### 新增（PDF 阅读器全链路 + OCR/AI 增强）

- **PDF 阅读体验**：`select` 工具光标修正（默认箭头，仅绘制类用 `crosshair`）；便签钉美化 + 默认显示内容气泡；**按住便签即拖**；**双击便签即编辑**；修复控制条操作无效（注册控制器陈旧闭包）。
- **护眼模式（多档位）**：目录头部「眼睛」下拉（关闭/柔光/暖黄/夜间/淡绿），暖色纸底 + 页图降蓝/柔光滤镜，默认柔光。
- **OCR 彻底离线**：`scripts/copy-tesseract-assets.mjs` 本地打包 tesseract worker/core/**完整 4.0.0 双语模型**；修复 `is-url` 相对路径误判走 IndexedDB；`ocr.ts` 重构 `createOcrWorker`（复用单 worker）+ 超时 + 结构化结果。
- **AI 视觉识别**（`src/lib/ai/ocrVision.ts`）：「AI 识别」把页图直发视觉大模型。
- **AI 一键生成目录（视觉大模型优先）**：逐页发图 → 标题候选 → 文本 LLM 整合为**带层级（章/节）目录树**；范围可选（30/60/120/自定义/整本）；本地持久化（重开保留）；可随时「AI 重新生成」。
- **系统朗读**（`src/lib/speech.ts`，Web Speech）：「朗读本页」+ 识别结果弹层「朗读/停止」。
- **识别结果弹层**：居中可缩放（`resize:both`），分类显示 + 朗读/复制全部/写入便签。
- **侧栏/目录可拖拽调宽 + 双击归位**（持久化）；目录/侧栏可滚动；AI 目录去重、标题命名推断层级、旧平铺数据重建树。

### 修复

- 标注后右侧批注侧栏及时刷新；侧栏批注精准定位到视口中央；跳转闪烁框贴合实际绘制几何；选中描边对齐（便签 26px 方块）。
- OCR 识别不出字（`is-url` 相对路径 + `4.0.0_best_int` 不兼容 → 改绝对 URL + 完整 `4.0.0`）；识别结果面板始终可见/居中；单页 OCR 用高分辨率重渲染 + PSM=6。
- 目录：重开丢失（`pdfOutlineStore` 持久化）、内容重复（两级去重）、无层级缩进（命名推断 + 重建树）。
- 拖动面板卡顿（指针捕获 + 拖拽期间暂停舞台尺寸 React 更新）。

## [1.59.190] - 2026-08-29

### 优化（PDF 连续滚动：批注工具栏改为顶部单份固定）

- **批注工具栏只留顶部一份**：此前连续滚动时每个页块都自带一套工具栏（选择/高亮/画笔/便签/撤销/导出批注 + 状态条），满屏都是。现改为**固定在阅读器内容区顶部**的唯一一份，作用于当前活动页，不再每页重复。
- **工具选择跨页共享**：选择/高亮/画笔/便签工具提升为全局状态，切页后仍沿用当前工具。
- **页句柄注册机制**：每页 `PdfAnnotationCanvas` 通过 `registerController` 暴露自身的批注句柄（撤销/导出/删除/摘录/AI 帮读/复制引用/编辑便签/OCR + 状态快照），顶部工具栏作用于 `currentPage` 对应的句柄；页内状态变化（新增/选中/撤销）通过通知刷新顶部工具栏。
- 状态条（文本层 + OCR）随顶部工具栏一起，只显示当前页信息。
- **缩放下拉项优化**：去掉不合理/不常用的档位——原阶梯（6400%→8.33%，照搬桌面阅读器）里超过 400% 的档（6400/3200/1600/800）因缩放封顶 4× 选中后显示值与实际不符，且 25/12.5/8.33 过小无实用价值。现改为 **50%–400%** 共 9 档（400/300/250/200/150/125/100/75/50），每档都在 MIN/MAX 范围内真实生效；`MIN_SCALE` 上调为 0.5。
- **页间距收紧**：此前连续滚动时每页块顶部预留给自带工具栏的 `CHROME=96px` 在工具栏提升为顶部唯一一份后成了纯空白，页间距实际被拉大到 ~114px。现把 `CHROME` 降为 12px（页内少量顶留白）、`GAP`=16px，页间距收窄到 ~28px，阅读更连贯。
- **页面水平居中**：页块由左对齐（`left:0`）改为水平居中（`left:50%; translateX(-50%)`），`.pdf-continuous` 保持满宽，页面内容在舞台中央显示。
- **目录/侧栏跳转提速**：跳转到远处页时，目标页（及相邻页）图像原先要等视口 range 更新后才开始光栅化（桌面 native mupdf 每页可能 >100ms，感知延迟明显）。现改为跳转时立即对目标页发起图像预取（`launchPageImage`，走缓存/去重守卫），与滚动并行，目标页图像即可提前就绪。
- **native 渲染改用 JPEG + 跳转低清优先**：native 路径页面图像由 PNG 无损编码改为 JPEG(0.92)——PNG 编码在主线程对整页 RGBA 很慢、JPEG 快一个数量级且体积小、`<img>` 解码快；同时补白底合成（PDF 透明底→白，避免 JPEG 黑底）。并让跳转预取用 0.4× 低分辨率先出图占位，跳转后瞬间看到页面内容，再由正式加载补高清。
- **跳转不再"从小变大" + Rust 文档缓存**：低清预览会产生"先小后大"的视觉跳变，已移除——跳转预取直接按当前缩放一次成型。并把提速重心放到 Rust 侧：`render_pdf_page` 用 attachment hash 缓存已打开的 mupdf 文档（`Mutex<HashMap<String, CachedDocument>>`，buffer 与 doc 同生命周期），同一 PDF 连续渲染不再重复开/解析文档（大 PDF 的主要开销），每页光栅化更快；MuPDF 非线程安全，用全局锁串行化访问。
- **跳转不再重复读文件**：`read_attachment_bytes` 每次调用都遍历 attachments 目录 + 读整个 PDF 进内存；即使 mupdf 文档已缓存（缓存持有 PDF bytes 副本），反复跳转/滚动仍反复读同一文件。现加 `pdf_native::has_document(hash)` 查询，文档已缓存时跳过磁盘读文件——这是大 PDF 反复渲染的又一主要 I/O 开销。
- **上下箭头/翻页平滑滚动**：键盘 ↑/↓ 与页面导航箭头此前是瞬间跳到目标页顶（翻页跳跃）。现改为平滑滚动——↑/↓ 像滚轮一样逐帧平滑滚动一屏（90% 视口高），←/→ 与「上一页/下一页」按钮平滑滚动到相邻页顶；目录/侧栏跳到远页仍保持快速瞬时到达（兼顾「丝滑」与「远距跳转快」）。↑/↓ 步进进一步复刻滚轮：固定 ~100px/格、平滑逐格累积（连续按像滚轮连续滚动）。**PageUp/PageDown 上下翻页**：平滑滚动到上一页/下一页顶（并阻止浏览器默认整屏滚动）。
- **选中标注高亮描边**：选中标注后，在页面上给该标注画一个明显的蓝色虚线描边框（高亮/矩形/画笔/便签均按包围盒；拖动中的便签描边更粗、实线且跟随指针），让"选中"状态可视；拖动便签时便签本体也实时跟随指针移动。
- **修复拖动便签"飞了" + 描边美化**：此前拖动便签的位移被加到每帧变化的框上（位移反复叠加、指数放大→便签飞离）。改为记录拖动起点的框 `originBox`，每帧用 `originBox + (指针-起点)` 计算（纯函数验证线性跟手、不累积）。选中描边改为简洁的两层（外层柔和半透明蓝光晕 + 内层细实线圆角边框），替代原先粗笨的虚线。
- **选中描边与绘制几何对齐**：此前选中描边直接按便签 `box`（0.04×0.06 长条）画，与实际绘制的 ~26px 方块错位且巨大。新增 `drawBoxPx` 按「实际绘制区域」计算描边（便签≈26px 方块、高亮/矩形按 box、墨迹按 points 包围盒），无头验证三者同心贴合（便签 22×22 / 光晕 26×26 / 描边 24×25）。
- **移动便签时光标跟随状态**：拖动便签时光标即时变为「正在抓取」(grabbing)，松手恢复十字准线；悬停在已选便签上显示抓手(grab)提示可拖动。SVG 光标用 imperative 立即设置（不等 React state，避免拖动初期的光标滞后）。

### 修复（PDF 批注：标注后右侧批注侧栏及时刷新）

- **标注后右侧栏及时更新**：此前右侧「批注」侧栏的 `annRecords` 只在打开 PDF 时加载一次，新增/撤销标注后侧栏不刷新。现 `PdfAnnotationCanvas` 在 `persist`/`undo` 后触发 `onChanged`，`PdfReader` 通过 `refreshAnnRecords` 回调重新拉取 `listPdfAnnotations` 并更新 `annRecords`——新增/撤销标注后右侧栏立即同步。
- **「选择」工具光标修正**：`select`（选择）工具是「点击选中已有标注」，并非绘制，此前画布一律用 `crosshair`(＋) 光标误导用户。现按工具区分——`select` 用默认箭头（`default`，悬停便签仍显示抓手），仅绘制类（高亮/画笔/便签）用 `crosshair`。
- **便签拖动简化**：此前拖动便签需先点击一次选中它、再第二次按下拖动，两步很繁琐。现 `select` 工具下**按住便签即直接拖动**（同时立即选中）；仅轻点不拖动时等价于选中，仍可编辑/删除。
- **侧栏批注精准定位**：点击右侧批注侧栏条目，此前只滚到该标注所在页的**页顶**，若标注在页面中下部目标不落于视口。现改为把标注的垂直中心**精确滚到视口中央**——用连续布局的页块顶部 + 标注归一化 y × 页面图像高算出绝对滚动位置，瞬时到达（不平滑）保证精准；`annCenterY`（墨迹取 points 包围盒中心 / 便签·高亮·矩形取 box 中心）做成纯函数入库并单测。
- **便签跳转描边贴合**：侧栏跳转到便签时，闪烁定位框此前直接用便签的 `box`（0.04×0.06 逻辑矩形，高度 0.06×H 常远大于实际绘制的 26px 方块）→ 描边框比便签色块大、不贴合。现闪烁框与选中描边**统一用 `drawBoxPx`**（便签按实际 ~26px 方块、高亮/矩形按 box、墨迹按 points 包围盒），跳转定位框便签精确贴合色块。
- **便签美化 + 显示内容**：此前便签只画一个 26px 黄块（内容只在悬停 title 里）。现改为**便签钉 + 内容气泡**——便签钉做成圆角小方块带右上折角（更精致），并在钉旁渲染一个**显示便签文本的 HTML 气泡**（自动换行、点缀边框、阴影、限高截断），默认即显示内容。气泡 `pointer-events:none`，不干扰拖动/选中/描边，定位与便签钉一致、拖动中跟随。
- **便签可编辑**：此前编辑便签文本需先选中再点顶部工具栏「编辑」，不直观。现支持**双击便签（或内容气泡区域）直接打开内联编辑**——按住仍为拖动、双击即编辑（命中区为纯函数 `stickyEditRegion`，覆盖便签钉 + 内容气泡并随舞台尺寸折算，入库单测）；顶部工具栏「编辑」按钮仍可用。
- **修复：OCR 识别没反应**：顶部「OCR 识别本页」按钮调用的 `runOcr` 注册进控制器时是不随渲染重建的闭包，它从 state 闭包读 `pageImageUrl`——而页面图像是异步加载的，注册那一刻 `pageImageUrl` 仍是 `null`，于是 `if (!pageImageUrl) return` 直接退出、点击毫无反应。现改为经 `pageImageUrlRef`/`ocrBusyRef`（每次渲染更新）读取最新图像与忙碌态，识别恢复正常；并让按钮在识别中显示「识别中…」并禁用（`PdfPageState.ocrBusy`）。
- **修复：OCR 识别卡在「识别中」再无动作**：tesseract.js 默认从 jsdelivr CDN 拉取 core wasm 与语言 traineddata，受限网络下会一直挂起，且失败被静默吞掉（返回 null、不提示）——读起来像"没动作"。现 `ocrRecognize` 加**超时兜底**（默认 60s，超时终止 worker 并区分 `timeout`/`error`/`none`），`runOcr` 据此弹出明确提示（识别超时/失败/未识别到文字），不再是无限"识别中"；并支持经 `VITE_TESSERACT_CORE_PATH`/`VITE_TESSERACT_LANG_PATH` 指定可达镜像或本地资源（CDN 受限时的逃生通道）。
- **OCR 彻底离线**：把 tesseract 运行依赖全部本地化，不再碰任何 CDN——新增 `scripts/copy-tesseract-assets.mjs`，构建/dev 前把 `tesseract.js/dist/worker.min.js`、`tesseract.js-core`（wasm 加载器 + .wasm）、`@tesseract.js-data/{chi_sim,eng}` 的 **best_int 模型**（`.traineddata.gz`，整数量化、体积小：中文 1.6MB/英文 2.9MB）拷进 `public/ocr`（已 gitignore；dev 由 Vite serve、build 拷进 dist），`ocrRecognize` 默认用 `/ocr/...` 本地路径、`workerBlobURL:false` 直接同源 `new Worker`、`cacheMethod:'none'` 每次读本地模型，识别完全离线且更稳。新增 devDeps：`tesseract.js-core`、`@tesseract.js-data/chi_sim`、`@tesseract.js-data/eng`，并在 `dev`/`dev:web`/`build` 前运行拷贝脚本。
- **扫描版电子书「一键 AI 生成目录」**：扫描版 PDF 没有内置目录，现可在左侧目录面板（空态）点「AI 生成目录（本段）」——从**当前打开的页往后 60 页**逐页处理，把每页片段喂给已配置的 AI，让它输出章节 JSON `[{"title","page"}]`，解析后填入目录、点击可跳转。`PdfOutline` 空态入口 + 进度/取消按钮，`PdfReader` 接入 `generateAiOutline`；`ocr.ts` 重构支持 `createOcrWorker` 批量复用。
- **AI 生成目录改进（视觉大模型优先）**：目录生成从"tesseract 逐页 OCR 文本 → LLM 提取"改为**逐页把页面图像发给视觉大模型**（`generateOutlineFromVision`，`src/lib/aiOutline.ts`），由模型直接识别章节标题+页码（每页发专门提示、可取消/进度/缓存）。对中文/复杂排版质量更好；需要已配置**支持图像**的模型（如 gpt-4o / qwen-vl / llava），否则提示无法识别。
- **AI 生成目录更细致（带层级）**：逐页视觉先抓「疑似目录条目」，再交给一个**文本 LLM 整合**——去噪（剔除正文句子）、**判断层级**（章=1 / 节=2 / 小节=3）、排序、合并跨页同一章、纠正错字，页码不变；按 level 构造成**带 children 的层级目录树**（`buildIntegratePrompt` + `toOutlineItems` 树化，纯函数可单测）。目录面板按缩进显示章/节。
- **AI 生成目录范围选择**：目录面板「AI 生成目录」入口改为**可选手顺**（往后 30 / 60 / 120 页 / **自定义输入** / **整本**，`PdfOutline` 范围下拉 + 自定义输入框），去掉易误解的「（本段）」文案；整本 = 从当前页到书尾。
- **修复：AI 目录重开丢失 + 更全**：新增 `src/lib/pdfOutlineStore.ts`，把生成的目录按 PDF 附件 id 存 localStorage，**重开 PDF 时自动恢复**（仅当该 PDF 无内置目录即扫描版时）；生成成功即保存。同时放宽视觉/整合 prompt 的**召回**——每页**尽量多抓**疑似目录项（章/节/部分/短标题，不要因不确定而省略），整合时**尽量保留**、只剔明显正文长句，减少漏章节。
- **修复：AI 目录层级缩进**：整合模型未给 `level` 或输出平铺时，按标题命名规则**推断层级**（`inferOutlineLevel`：章/`第X章`=1，`x.y`/`第X节`=2，`x.y.z`=3），`toOutlineItems` 用「模型 level 与推断取较大值」构造成带 children 的层级树——目录面板自动按章/节缩进。
- **修复：旧存储的平铺目录重开也无缩进**：对已保存的目录列表，加载时用 `rebuildOutlineTree` **检测并重建树**——只要全是平铺项（旧版本存的、无 children），就按标题命名推断重新树化；已是树则原样返回。保证重开 / 历史目录也能缩进。
- **目录栏可拖拽调宽**：目录面板右缘新增拖拽手柄（`col-resize`），拖动改变目录宽度（160–520px），松手持久化到 localStorage（`shuyonote.pdf.outlineWidth`，重开保留）。
- **目录可随时重新生成**：目录树头部新增「**AI 重新生成**」按钮（已生成目录时也能重新识别当前范围并覆盖），不再只能在空态首次生成。
- **目录/侧栏拖拽调宽 + 双击归位**：左侧目录栏与**右侧批注侧栏**均可拖动边缘改宽（目录 160–520px / 侧栏 220–560px），并持久化（`shuyonote.pdf.outlineWidth` / `shuyonote.pdf.sidebarWidth`）；**双击手柄**恢复各自默认宽度（目录 240 / 侧栏 260）。
- **修复：侧栏拖拽方向反 + 卡顿**：右侧侧栏在右，向左拖应加宽（此前方向相反）；拖动时直接改容器 DOM 宽度（不再每帧 `setState` 触发整屏重渲染），松手/双击才 commit + 持久化——更顺滑、方向正确。
- **修复：左右侧相继拖动后极卡**：改「拖拽手柄**指针捕获**」——`pointermove/up/cancel` 绑定到手柄自身、结束必清理，**不再往 window 累积监听器**（否则每多拖一次 move 就跑 N 个 handler、越来越卡）；并对舞台 `ResizeObserver` 做 **rAF 节流 + 值未变不 setState**，减少拖动面板时对整屏布局/缩放的每帧重算。
- **修复：目录/侧栏不能滚动**：给 `.pdf-outline-col .pdf-outline` 与 `.pdf-sidebar-col .pdf-sidebar` 补 `flex:1; min-height:0`（撑满面板高度），并给目录头部 `flex-shrink:0`——内部 `.pdf-outline-list` 的 `flex:1 + overflow-y:auto` 才能获得可滚动高度；目录项多时可滚动。
- **修复：AI 目录内容重复**：同一章节标题常在相邻页被逐页识别多次。新增**两级去重**——收集视觉候选时按标题（trim）去重（保留最小页），`toOutlineItems` 树化时再兜底按标题去重；重复条目不再出现。
- **修复：拖动侧边栏严重卡顿**：拖动面板使舞台宽度持续变化 → 每帧触发 ResizeObserver→`setStageWidth`→整屏重渲染+缩放/布局重算。现**拖拽期间暂停舞台尺寸的 React 更新**（`isResizingRef` 标记，ResizeObserver 跳过），只在实际拖动/双击结束时应用一次实际尺寸——拖动时不再每帧重渲染，流畅。
- **修复：目录生成"识别完没改变"的反馈**：此前 OCR 若静默失败（每页返回空/error）或 LLM 未返回有效 JSON，代码只笼统提示"未识别到章节标题/失败"，读起来像没变化。现强化提示让模型**只输出 JSON 数组**（不输出 `[第 N 页]` 或复述原文）；编排返回 `recognizedPages/totalChars` 诊断；按情况给出明确提示——「未识别到有效文字（检查 OCR 模型/是否扫描页）」或「已识别 N 页但 AI 未提取到目录（可重试/换起点）」，并在 AI 提取阶段显示「正在让 AI 提取目录…」；LLM 有返回但解析为空时把原始回复记到 console 便于排查。
- **PDF 阅读护眼模式（多档位）**：阅读器头部「眼睛」按钮改为**护眼档位下拉**（本地持久化 `shuyonote.pdf.eyecare`）：**关闭 / 柔光 / 暖黄 / 夜间 / 淡绿**。开启后阅读区背景换为对应暖色纸底（浅色下护眼米黄/暖黄/淡绿，暗色下昏暗暖褐），并给 PDF 页面图像叠不同强度的**降蓝/柔光滤镜**（`sepia`/`hue-rotate` 等，只作用于页图、不影响高亮/便签等批注 SVG）。各档位用 CSS 变量定义、共享规则应用；暖黄/夜间比原单一档更明显。顶部 `眼睛` 打开下拉选档位，点击外部关闭。**默认开启**（无偏好时默认「柔光」，选过则沿用）。
- **修复：OCR 结果面板不可见**：此前只在识别到文字时才渲染「OCR 识别结果」面板，识别为空/失败时完全无反馈（用户看到"没有文本框"）。现结果面板**始终显示**（识别中/成功/未识别到文字/超时/失败各有文案），并在页面下方明确提示失败原因（如离线模型未就绪、本页无文字等）。同时给 OCR worker **创建阶段加超时**（默认 60s），避免模型加载卡住导致永久"识别中"。
- **修复：OCR 识别不出文字的根因**：tesseract.js 用 `is-url` 判断 `langPath` 是否为 URL——此前传的是相对路径 `/ocr/tessdata`（无 scheme）被判为**非 URL**，浏览器 worker 因而走 `readCache`(IndexedDB) 而非 `fetch`，导致离线语言模型加载失败、`recognize` 返回空/乱码（表现为"识别后无文本框"）。现把 `workerPath/corePath/langPath` 统一转成**绝对 URL**（基于 `location.origin`），离线资源经同源 `fetch`/`importScripts` 正常加载；首次构造输出 `[ocr] local assets` 便于排查。

- **修复：OCR 模型加载失败的真正原因（换用完整 4.0.0 模型）**：经本地校验，`@tesseract.js-data` 的 `4.0.0_best_int`（整数量化、中文仅 ~1.6MB）在 `tesseract.js-core v7` 的 worker 里报 `Failed loading language`——模型加载失败导致识别为空；而**完整 `4.0.0` 模型可正常加载**（Node 实测：语言加载成功、`recognize` 正常执行）。故 `scripts/copy-tesseract-assets.mjs` 改拷 `4.0.0`（中文 ~19MB / 英文 ~10.4MB 的 `.gz`），体积更大但可靠。
- **修复：OCR 结果显示为居中弹层**：OCR 结果此前埋在连续滚动页块底部、且所在页块带 `transform: translateX(-50%)`（会约束 `position:fixed` 子元素），导致结果面板难以看到甚至错位。现将「OCR 识别结果」改为 `createPortal` 到 `document.body` 的**居中弹层**（必定可见，带关闭按钮），并分类显示识别文字 / 未识别到文字(empty) / 超时(timeout) / 失败(error)。
- **优化：单页 OCR 用高分辨率重渲染**：此前单页 OCR 用的是**当前缩放**下已渲染的页面图（fit-width 时仅约 600–800px ≈ 100 DPI），分辨率过低导致识别错误多。现单页 OCR 通过 `renderPage` 回调以 **3.5×** 重渲染页面（约 250 DPI）再识别，并给 tesseract 传入 **`tessedit_pageseg_mode=6`**（书籍单栏正文、单一文本块分割，通常优于自动），提升精度（受原扫描清晰度上限约束）。
- **新增「AI 识别」视觉大模型 OCR**：在顶部工具栏（无文本层时）新增「AI 识别」按钮——用已配置的 AI provider（Ollama / OpenAI 兼容）的多模态能力**直接识别页面图片文字**（`src/lib/ai/ocrVision.ts`，高分辨率渲染 + 发送 `data:image` 给模型）。对中文/复杂排版/低清扫描件通常远优于 tesseract；若你的 provider 不支持图像（如 DeepSeek 纯文本），会提示需配置支持图像的模型（如 gpt-4o / qwen-vl / llava）。识别结果同样显示在居中结果弹层。
- **优化识别结果文本框**：美化居中结果弹层的文本区（更大字号/行高、中文字体、滚动限高、聚焦高亮），并新增「复制全部」「写入便签」操作——「写入便签」把识别文本一键转成页内便签批注（可后续编辑/跳转）。弹层默认更大（720px×72vh），**可拖动右下角自由调整尺寸**，文本区撑满剩余空间，长文本也看得全。
- **系统朗读（AI 朗读）**：新增 `src/lib/speech.ts` 封装 Web Speech API（`speechSynthesis`，zh-CN，零配置/离线/免费）。顶部工具栏加「**朗读本页**」（有文本层拼 `textItems` 读全文；扫描版提示先识别），OCR/AI 识别结果弹层加「**朗读**」按钮（读识别文本，再点停止）。

- **修复：OCR 识别不出字的后续诊断**：结果面板按状态细化为「识别失败(error)/未识别到文字(empty)/超时(timeout)」三类明确文案，失败时提示查看控制台 `[ocr] local assets` 打印的实际资源路径（应为 http(s) 开头）与刷新页面。
- **修复：便签控制条操作无效**：顶部工具栏面向当前页的所有操作（摘录/删除/AI 帮读/复制引用/编辑便签/导出）此前点击无效——注册到 `controllersRef` 的控制器在注册 effect 里用**陈旧闭包**捕获了各动作方法（其从 state 闭包读 `selected`/`annotations`），而注册 effect 依赖不含这两者，导致动作读到挂载时的初值（`selected=null` 时删除等直接返回）。现已把 `selected`/`annotations` 加入注册 effect 依赖，选中/批注变化时重新注册出新鲜闭包的控制器，控制条操作恢复生效。

### 验证

- `tsc` / `pnpm build` / `smoke`（326）全绿；无头 Edge 实测：顶上仅 1 份工具栏、滚动到第 4 页仍固定顶部、工具切换跨页生效、状态条显示当前页文本层状态；缩放下拉仅显示 50%–400% 且选中 400% 真实放大到 4×（blockW=refW×4，无封顶错位）。

## [1.59.189] - 2026-08-29

### 优化（PDF 缩放下拉重构 · 参考桌面阅读器）

- **缩放下拉改为桌面阅读器式**：触发器变为 `− [当前值 ▾] ＋`（左右各一个步进按钮）。下拉包含：
  - 顶部适配模式：**实际大小 / 适合页面 / 适合宽度 / 适合内容 / 自定义缩放**；
  - 底部百分比阶梯 **6400% → 8.33%**（含常用档位），当前值打勾；
  - 底部「**设置默认缩放比例**」（存到本地，下次打开 PDF 默认用它）。
- **缩放模式化**：缩放状态改为 `ZoomMode`（具名适配模式 或 固定百分比），由 `resolveZoomScale(模式, 基准页宽/高, 视口宽/高)` 解析出实际倍率——适配模式随视口变化自动重算（连续滚动），百分比精确对应。
- `−`/`＋` 沿阶梯步进；键盘 `+`/`-` 同样步进、`F` 适合宽度、`Esc` 先关下拉再关阅读器。
- 缩放到 4×（MAX_SCALE）封顶，避免页面光栅化过大/无穷宽。

### 验证

- `scripts/smoke-web.mjs` 325 项全绿（300 + 9 布局 + 16 缩放语义：`resolveZoomScale`/`stepZoom`/`zoomLabel`/`ZOOM_LADDER`）；`tsc` / `pnpm build` 通过；无头 Edge 实测下拉渲染 + 150% 缩放真实放大。

## [1.59.188] - 2026-08-29

### 修复 / 优化（PDF 缩放 & 直达阅读器）

- **修复缩放「迟钝 + 抖动」**：此前连续模式下页块宽固定为视口宽、与缩放无关，`scale` 只改栅格分辨率、且从不重新光栅化——点 +/− 只滚回页顶、页面毫无变化。现改为页块显示宽随 `scale` 真实放大（`contentWidth = 基准页宽 × 缩放`），缩放后对每个可见页按新缩放重新光栅化（`${i}@${scale}` 缓存、命中跳过、LRU 淘汰跳过仍挂载页），图像铺满页块宽；`meta`/文本层仍是缺失时一次性拉取（不随缩放重拉）。
- **缩放下拉菜单**：把 `−`/`＋` 换成一个显示当前 `%` 的下拉菜单，点开选预设（50/75/100/125/150/175/200/250/300%）或「适配页宽」；键盘 `+`/`-` 微调、`F` 适配页宽、`Esc` 先关下拉再关阅读器。
- **点击 PDF 直达阅读器**：文件管理器附件（打开按钮 + 文件名）+ 文件树里的 PDF 节点，改为直接进内置阅读器做批注/阅读，不再用默认程序打开。

### 验证

- `scripts/smoke-web.mjs` 314 项全绿（300 + 9 布局 + 5 缩放语义）；`tsc` / `pnpm build` 通过。

## [1.59.187] - 2026-08-29

### 新增 / 优化（PDF 连续滚动 · 方案 B）

- **连续滚动（虚拟化）**：PDF 阅读器从「单页翻页」升级为「整篇纵向连续滚动」——所有页块纵向堆叠，一次可自由滚过整篇；只挂载视口 ± 1 页缓冲的页块（其余页占位不渲染，内存可控），滚到远处即时出现（图像缓存命中）。
- **批注随页块**：每页批注/工具条/撤销/选中都在该页块内，翻到即见、坐标对齐。
- **导航升级**：侧栏/目录跳页改为滚到目标页顶；←/→/↑/↓ 逐页滚动（取代原「滚动边缘自动翻页」）；F 适配页宽；打开时自动适配一次。
- **布局稳定性**：布局数学抽成纯函数 `pdfLayout.ts`（前缀和 `tops`/`total` + 视口挂载范围），首屏预取全部页尺寸使滚动轴高度稳定，不再逐页加载时跳变。
- **修复：暗色主题下 PDF 不可读**：页面图像是透明底 RGBA（MuPDF `alpha=true`），暗色主题下正文浮在透明上看不清；给页面图像/舞台加白纸背景。

### 验证

- `scripts/smoke-web.mjs` 309 项全绿（300 + 9 布局断言）；`tsc` / `pnpm build` 通过。

## [1.59.186] - 2026-08-29

### 新增 / 优化（PDF 阅读/批注体验）

- **批注体验打磨 ×3**：点页面外空白取消选中；批注侧栏「全部/高亮/便签/画笔」类型筛选 + 每页显示「第 N 页 · x 条」；「导出批注」按钮把本页全部批注导出为带 `pdf://` 回链的笔记块。
- **默认最大化**：打开 PDF 阅读器默认铺满页面区域（还原按钮仍可用）。
- **高亮/画笔跟手**：拖拽中实时预览临时框/墨迹，不再等松开才出现。
- **批注工具栏不滚动**：工具栏+状态条 `position: sticky` 吸顶，滚动查看放大页面时始终可见。
- **页面留白优化**：阅读器画布减小留白、背景改用表面色，暗色下页面更协调。
- **上下滚动自动翻页**：滚动到顶/底自动切上一页/下一页（350ms 去抖 + 方向锁）。

### 验证

- `scripts/smoke-web.mjs` 300 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过。

## [1.59.185] - 2026-08-29

### 新增 / 优化（标注体验）

- **A1 画完自动回「选择」**：画完高亮 / 画笔 / 便签后自动切回选择模式（无需手动点回）；便签保存/取消同理。
- **A2 撤销**：工具栏新增「撤销」按钮（↺，内存快照栈），撤销最近一次批注变更，无可撤销时置灰。
- **C8 便签可拖动**：选中便签后拖动画块即可移动位置（钳制到页面内），拖完持久化。
- **B6 侧栏删除批注**：批注侧栏每条悬停出现删除图标，点它删除该条并持久化。

### 验证

- `scripts/smoke-web.mjs` 300 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过。

## [1.59.184] - 2026-08-29

### 新增（M10.4b 收尾打磨）

- **跨空间复制选父级**：把「复制到其他工作空间」从"只能复制到目标空间根"升级为"可指定目标文件夹"。选目标空间后进入该空间的**文件夹树**（含「根目录」+ 各文件夹按层级缩进），点某个文件夹即复制到其下。
  - 新增 Rust 命令 `list_workspace_pages(workspace_id)`（独立打开目标空间库返回其页面，不切换活动空间）；前端 `CopyPageAction` 选空间后构建父子树并传 `newParentId`（`copy_page_to_workspace` 已支持并校验父级在目标空间）。

### 验证

- `scripts/smoke-web.mjs` 300 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过。

## [1.59.183] - 2026-08-29

### 新增（M9 / M20 打磨）

- **M9 模板 · `{{selected}}` 接入编辑器真实选区**：用模板建页时 `{{selected}}` 变量填入编辑器当前选中的文本（此前恒为空；复用 `useEditorStore.editor` → `$getSelection()`）。选了什么文字，模板里 `{{selected}}` 就带上它。
- **M20 语义检索 · 搜索结果相关度提示**：`SearchResult` 新增 `score` 字段（Web + Rust 都传递），搜索面板每个结果标题旁显示「相关 NN%」语义相关度徽章（`formatScore`），让"为什么排在前面"可见。

### 验证

- `scripts/smoke-web.mjs` 300 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过。

## [1.59.182] - 2026-08-29

### 新增

- **对整篇 PDF 提问（M24 阶段 3 延伸，方案 B 相关页检索）**：阅读器顶部新增「对这篇 PDF 提问」按钮（波形图标），底部提问栏——提问时段提取整篇文本（`getPageText`，仅字符串），用 **char-bigram Jaccard 相关页检索**（`rankRelevantPages`，离线/无向量端点依赖）只挑最相关 ≤5 页喂给模型，流式回答＋标注「依据 N、M 页」，可一键存成带 `pdf://` 回链的笔记块。省 token、更准；长文档有提取缓存、复用不重复提取。
  - 纯函数 `rankRelevantPages`（`searchSemantic.ts`）+ 引擎可选 `getPageText`；新组件 `PdfAskBar.tsx`。
  - 落地文档：`docs/plans/2026-08-29-pdf-ask-document.md`（决策/数据流/改动/边界/验收）。

### 修复

- **桌面端 AI 流式不可用（`ai_complete_stream missing required key runId`）**：Tauri 命令顶层参数为 camelCase（`run_id`→`runId`），`api.ts` 此前误传 `run_id`，导致桌面后端流式命令收不到 `runId`。改为传 `runId`，AI 帮读/对 PDF 提问在桌面端即可正常流式返回（此 bug 此前未暴露，本次首次真正触发后端流式）。
- 清理 `fitWidth` 里的临时调试 `console.log`。

### 验证

- `scripts/smoke-web.mjs` 300 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过。

## [1.59.181] - 2026-08-29

### 新增

- **AI 帮读（M24 阶段 3）**：划选 PDF 中的一段文字 → AI 总结要点 → 生成**带 `pdf://` 回链的笔记块**（可点击回跳）。复用现有 AI 薄 Agent 管线（`runInlineDraft`/`useAiStore`），不新增后端命令。
  - 批注工具栏「选中一条标注后」新增 **「AI 帮读」** 按钮（✨）＋流式生成预览面；便签正文优先作为 AI 输入，高亮/区域标注则用新增的 `textInBox` 从 pdf.js 文本层抽取与该标注框相交的文字（这才是 AI 真正读的 PDF 原文）。
  - 结果插入当前页（摘录块的 pdfref 引用语义，可点击回链）或无当前页则新建「AI 帮读 · 第 N 页」页；生成中/失败均有 toast＋预览。
- 纯函数 **`textInBox`**（`pdfTextLayer.ts`）：从文本层抽取选中区域文字，冒烟可断言（smoke 296→**298**）。

### 验证

- `scripts/smoke-web.mjs` 298 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过；桌面 `tauri dev` 实测。

## [1.59.180] - 2026-08-29

### 新增（PDF 阅读/批注界面重构，思源式）

- **入口全面易达**：文件管理器 PDF 行新增直达「标注」按钮（跳过多余预览层）；页面正文里的 PDF 附件点击直达阅读器（含「标注」徽章提示）；预览弹窗「阅读并批注」改为强调色大按钮＋图标；命令面板新增「打开 PDF」（`list_all_pdf_attachments` 列全部 PDF 附件）。
- **思源式阅读器**：默认**近全屏**（铺满页面区域）+ 可最大化到全屏；**左侧目录（书签）树**（`PdfOutline`，点击跳页、当前项高亮）；**右侧批注侧栏**（`PdfSidebar`，列出全部页批注、点击跳页定位）；**键盘导航**（←/→/↑/↓ 翻页、+/− 缩放、F 适配页宽、Esc 关闭，输入框外生效）；**适配页宽**按钮。
- **批注工具栏图标化**：选择/高亮/画笔/便签 转为图标＋文字、激活态明确；选区操作（摘录成块/复制引用/删除）常驻可见；无文本层状态条＋OCR 按钮更友好；便签/摘录改用**内联气泡输入**（替换 `window.prompt`）。

### 修复

- **目录点击不能跳转**：pdf.js `getOutline()` 的 `dest[0]` 是 `Ref` 对象而非数字，旧的 `toOutline` 恒判失败导致 pageIndex 落 0；改为用 `doc.getDestination`/`doc.getPageIndex` 异步解析真实页码。
- **跳转/翻页卡顿**（实测定位）：native 端每次把整页 PNG 编码（大页 >1s，占 85% 耗时）→ 改为**直接返回 RGBA8 原始字节 + 宽高**（`tauri::ipc::InvokeResponseBody::Raw` 二进制通道，避免 6.8MB 转 JSON number 数组）；前端用 `<canvas>` 绘制；渲染 effect 并行化（图像/元数据/文本层互不阻塞）+ `getPageMeta` 去除慢的文本检测 + 页面渲染缓存（object URL）。
- 移除 `png` crate 依赖（不再需要 PNG 编码）。

### 验证

- `scripts/smoke-web.mjs` 296 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33）通过；桌面 `tauri dev` 实机翻页（适配页宽）从 ~1.3s 降至 ~0.12s（native 光栅化边际）。

## [1.59.179] - 2026-08-28

### 新增

- **桌面 native PDF 渲染引擎（M24，后续增强）**：桌面端用 **MuPDF（经 `mupdf-sys`）** 本地光栅化复杂/大体积 PDF 页面，替代 pdf.js 的 WASM 路径提升首屏与翻页速度；Web 端仍回退 pdf.js。PDF 页元数据与文本层仍走 pdf.js（`pdfEngine/pdfjsEngine.ts`），native 仅用于出图。
  - `render_pdf_page` Tauri 命令：按附件 id 取文件 → MuPDF 载入页 → 按缩放渲染 → PNG 编码返回字节。
  - `src/pdf_native.rs`：对 `mupdf-sys` 便捷 C API（`mupdf_new_base_context` / `mupdf_open_document_from_bytes` / `mupdf_page_to_pixmap`）的薄安全封装（RAII 守卫 + `Result` 错误），MuPDF 源码编译、自包含、无二进制下载。
  - `Platform.pdfRender` 双引擎驱动：桌面 `nativeAvailable`=true，Web 回退 false；`PdfReader` 有 native 优先、否则 pdf.js。
  - 依赖取舍：高层的 `mupdf` crate 在 MSVC 上无法编译（bindgen 不输出 `max_align_t`），故改用编译通过且已链接的 `mupdf-sys`。
  - **崩溃修复**：MuPDF base context 包装进程级全局静态 `CRITICAL_SECTION` 锁；此前每次渲染都 new/drop context，反复 `InitializeCriticalSection`/`DeleteCriticalSection` 同一组全局锁是未定义行为，导致 `0xc0000005` 崩溃。改为 **base context 全局只创建一次、进程生命周期复用、永不 drop**（`shared_context()` + `OnceLock`），渲染对象（doc/page/pixmap/buffer）仍按 RAII 按时释放。新增 `render_min_pdf_roundtrip` 单测。
- **[MuPDF.js vs pdf.js] 落地文档**：`docs/plans/2026-08-28-pdf-render-engine-mupdfjs-vs-pdfjs.md`——决策结论（默认保持现状 / 只换光栅化 / AGPL 前置）+ 接口兼容性核对 + 坐标/文本层/OCR 连带影响 + 许可证（AGPL 一票否决）+ 回退灰度 + 迁移步骤 + 验收清单。

### 验证

- `scripts/smoke-web.mjs` 296 项全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（33，含 `render_min_pdf_roundtrip`）通过；桌面 `tauri dev` 实机 45s 无崩溃。

## [1.59.178] - 2026-08-27

### 新增

- **PDF 批注（M24，阶段 1 完成）**：纯函数层（`pdfRender` 双引擎接口/选型、`pdfAnnotation` 坐标归一化/Schema 校验/CRUD/摘录成块/文本层降级/`pdfRef`/`parsePdfRef`）；`pdf_annotations` 持久化（桌面+Web）+ `save/list/list_all_pdf_annotations`；`pdfjs-dist@4.8.69` 渲染引擎（WebView2 兼容，`pdfEngine/pdfjsEngine.ts`，`copy-pdfjs-assets` 拷 cmaps/标准字体/wasm → CJK 渲染）；`PdfReader` + `PdfAnnotationCanvas`（高亮/画笔/便签 + 选择/删除/编辑/复制引用 + **摘录成块**含 `pdf://` 可点击回链 + **文本层精确划词** `snapHighlightToText` + **OCR 兜底** `ocr.ts`/tesseract.js）；文件夹 PDF「阅读并批注」入口；命令面板「打开最近批注的 PDF」。
- **自动升级**：阶段 1（`updates.ts` 版本比较/状态 + About「检查更新」）+ 阶段 2 接线（`tauri-plugin-updater` + `@tauri-apps/plugin-updater` + `plugins.updater` 占位公钥/端点 + `createUpdaterArtifacts` + `updater.ts` 桌面更新器）+ 发布管线（`scripts/release.mjs` 签名构建 + 生成 `latest.json`）。
- **M25 P2**：About 四外链 + 隐私开关；「导出帮助站点」（`helpSite.ts` 复用 M21 静态 wiki 导出）；使用指南题头图改缺省图 + 内容重构 + 底部空行；Callout 图标并排；目录（TOC）Notion 风格；新手清单「一键上手」。
- **页面题头图缺省**：新工作区开始页用 `public/covers/default-cover.jpg`（秋山照片）封面 + 图标 + 空行。

### 修复

- 新建工作区开始页封面改用缺省图片；新页 FK（`ensure_space_workspace` 进 `init`）；绘图保存为空/居中偏移；分栏待办光标；自适应占位符。
- pdf.js 6 → 4（WebView2 缺 `getOrInsertComputed` 兼容）；`Map` polyfill；阅读器「一直加载中」（渲染 effect 时序）；页面 blob URL `ERR_FILE_NOT_FOUND` → 改用 data URL。

### 验证

- `scripts/smoke-web.mjs` 248 → **296 项**全绿；`tsc` / `vite build` / `cargo check` / `cargo test --lib`（32）通过。

## [1.59.177] - 2026-08-27

### 新增

- **帮助系统（M25 P0/P1）**：
  - **快捷键面板**：`Ctrl+/`（或 `?`，非输入框内）呼出浮层，读 `src/lib/shortcuts.ts` 单一来源（基础/编辑器/列表/导航/AI 分组 + 搜索）；命令面板可搜「快捷键」。
  - **内置「使用指南」页**：`/帮助` / 命令面板「打开使用指南」打开或新建一篇**可编辑笔记**（H1 + 快速开始 + 快捷键表 + 核心能力等），进 `content_text` 可被 FTS 检索；默认带 📖 图标 + 渐变封面；删了可重建。
- **页面题头图（完整功能）**：
  - 内置**封面图库**：12 种渐变（极光/深海/森林/落日/糖果/薰衣草/薄荷/夜幕/晨光/珊瑚/雾蓝/玫瑰）+ 5 种题材**图片**（山峦/科技/星空/海浪/城市，内联 SVG 数据 URI、离线）。
  - **上传写实图片**：点选本地图 → 缩放（≤2400px）→ **裁剪编辑**（拖拽平移 + 缩放，按 3.5:1 横幅导出 1600×457）。
  - **可拖拽调整高度**：封面底部手柄拖动实时改高（120–720px，每页记忆）。
  - 封面铺满整页宽、无圆角。
- **页面图标（emoji）**：标题前大号显示；**侧边栏节点同步显示**该图标（未设则回退类型图标）；「添加图标」改为输入 emoji。
- **命令面板/斜杠**新增「帮助」「快捷键」入口；适配页宽按钮换成 SVG 图标。

### 修复

- **新建页面 FOREIGN KEY constraint failed**：确保活动空间库始终含自身 `workspaces` 行（启动 `init` + `reopen_space` + `open_space_conn` 兜底补齐）。
- **桌面/Web 绘图块全屏编辑保存后内容为空**：`api.saveImage` 成功后把字节镜像到 `blobStore`（桌面 `save_image` 只写磁盘、不写 IndexedDB）。
- **绘图块保存后 fit 视图略偏移**：按"内容贴合高度"居中（`autoHug`，`fitHeightToContent` 只缩不胀）。
- **分栏「+」插入待办光标偏左**：`$insertList` 后用零宽空格锚定文本节点 + 复选框改内联占位。
- **自适应宽度下编辑器占位符/光标错位**：`body.content-full` 下占位符左对齐。

### 验证

- `npx tsc --noEmit` / `node scripts/smoke-web.mjs` **248 全绿** / `pnpm build` / `cargo check` / `cargo test --lib` **32 全绿**；桌面 dev 实测通过。

---

## [1.59.176] - 2026-08-27

### 变更

- **跨空间（`all_spaces`）检索接入向量语义**：桌面 `search` 的 `all_spaces` 分支由「逐空间 FTS」升级为「逐空间走 `search_semantic_async`」——每个空间的连接包成 `Db` 复用同一套缓存感知的向量重排（宽候选集 + 余弦加分 + `page_embeddings` 按内容哈希）。至此**向量语义检索在 Web / 桌面活动空间 / 桌面跨空间均已对齐**；嵌入端点不可达时优雅回退关键词排序。

### 验证

- `cargo check` 0 错；`cargo test --lib`（含 mock 嵌入端点的集成测试：`embed_text` Ollama/OpenAI 往返 + `search_semantic` 无关键词重叠的语义排序）全绿；`npx tsc --noEmit` 0 错；`node scripts/smoke-web.mjs` 239 全绿；`pnpm build` 通过。

---

## [1.59.175] - 2026-08-27

### 新增

- **桌面端接入向量语义检索（能力对齐）**：此前 M20.2 语义/向量重排只在 Web 生效，`v1.59.175` 起**桌面活动空间检索（Rust `search.rs`）也走向量语义**——
  - 前端把 embedding 配置随 `search` 参数传入 Rust（`api.search` 附 `readEmbedConfig()`）；
  - Rust 侧新增 `page_embeddings` 表 + `embed_text`（Ollama `/api/embed`、OpenAI `/v1/embeddings`）+ `cosine_sim`/`embed_hash`/`embedding_text`/`keyword_score` 纯函数 + `search_semantic_async`（宽候选集 + 余弦加分 `VECTOR_BONUS` + 缓存按内容哈希失效）；
  - 连接 I/O 全部用作用域同步块、仅对自有数据 `await`，保证 Tauri 命令 future `Send`；
  - **跨空间（`all_spaces`）检索仍为 FTS**（未逐空间向量重排）；嵌入端点不可达/失败时优雅回退关键词排序，搜索永不中断。

### 验证

- `cargo check` 0 错（仅一个既有 `security.rs` 无关警告）；`cargo test --lib` **29 全绿**（新增 `cosine_sim`/`embed_hash`/`embedding_text`/`keyword_score` 4 项检索单测）；`npx tsc --noEmit` 0 错；`node scripts/smoke-web.mjs` 239 全绿；`pnpm build` 通过；`cargo check` 同步 `Cargo.lock`。

---

## [1.59.174] - 2026-08-27

### 新增

- **真实向量 embedding 语义检索（M20.2 收尾）**：新增 `src/lib/semanticEmbed.ts`（`normalizeVector`/`cosineSim`/`vectorRank` 纯函数 + `embedText` 网络调用 + `readEmbedConfig` 从 localStorage 读 AI 配置）。在 AI 设置里配置「语义检索模型（embedding）」（Ollama `nomic-embed-text` / OpenAI `text-embedding-3-small`）后，`search` 在 TF + char-bigram 之上**可选叠加向量重排**，按余弦相似度加有界 `VECTOR_BONUS`。
- **页嵌入缓存持久化**：新增 `page_embeddings` 表（`page_id` + `model` + `dim` + `vector` + `hash` + `updated_at`）。搜索嵌入按 `page_id` + 内容哈希（`embedHash`，`embeddingText` 用 title + 前 500 字）命中缓存——**反复搜索只发 1 次 query 嵌入**；页面内容变更时哈希不一致 → 惰性重嵌一次并回写。provider 不可达/失败则整段回退 char-bigram，搜索永不中断。

### 变更

- **README 版本徽章对齐**：修复了此前 v1.59.173 漏改的徽章 `version-1.59.172` → 现为 `version-1.59.174`。

### 验证

- `npx tsc --noEmit` / `node scripts/smoke-web.mjs` **239 全绿**（新增 embedding 纯函数断言：余弦/归一化/向量排名/URL/请求体/响应解析/`embeddingText` 截断/`embedHash` 漂移敏感/降级为 null）；`pnpm build`（仅 chunk-size 提示，无错误）；`cargo check` 通过（同步更新 `Cargo.lock`）。

---

## [1.59.173] - 2026-08-27

### 变更

- **项目许可切换为 AGPL-3.0**：README License 徽章与说明改为 **AGPL-3.0**，新增仓库根 `LICENSE` 文件（GNU Affero General Public License v3.0 全文）。该项目本地优先、附自建 sync-server（可被他人托管为 SaaS），采用 AGPL-3.0 确保网络服务形态下同样开放源码，避免「仅本地分发自用、云端托管却闭源」。
- **分栏最大列数 4 → 5**：`MAX_COLS = 5`，插入面板选栏数扩展为 1–5 栏。

### 修复

- **绘图块 fit 视图加大边距**：`computeFitView` 用 `pad 0.8` + `inset 12px`，避免缩放居中后内容贴边或局部超出画面（`6b7bf3a` 系列后的微调）。
- **自适应宽度标题区未左对齐**：`body.content-full` 下 `.title-area` / `.editor-head` / `.properties` 一并去掉 `max-width:none`，与正文全宽左对齐。

### 样式

- **绘图块控制条移入块内部顶端**：控制条从悬浮于盒子上方改到内嵌块顶部内部（`top:0`），悬停显示。
- **绘图块控制条固定左上角、不横跨全宽**：去掉 `right:0`，宽度随内容，不撑满。
- **绘图块控制条恢复透明描边**：背景透明、去掉表面色填充与阴影，仅保留 `--border` 描边与圆角（`--radius-lg`）。

### 验证

- `npx tsc --noEmit` / `node scripts/smoke-web.mjs` **225 全绿**；`pnpm build`（仅 chunk-size 提示，无错误）；`cargo check` 通过（同步更新 `Cargo.lock`）。

### 构建 / 文档

- **Rust MSRV 声明为 1.94**：`src-tauri/Cargo.toml` 增 `rust-version = "1.94"`（不锁工具链，仅声明最小版本；与 README 徽章 `1.94+` 对齐）。
- **M24 PDF 批注方案（规划/建议）**：新增 [docs/plans/2026-08-27-pdf-annotation-plan.md](docs/plans/2026-08-27-pdf-annotation-plan.md)（竞品天花板对标、双引擎渲染、文本层/OCR 兜底、MVP 切割），已注册进 `docs/README.md` 索引与 `docs/roadmap.md`（M24）。
- **文档体系整理**：README 里程碑区间更新至 M1–M24；`docs/SHUYONOTE_STATE.md` 同步版本/许可/MSRV/HEAD 与 M24 下一步候选。

---

## [1.59.172] - 2026-08-27

### 新增

- **分栏「+」插入块内联化**：移除分栏内「输入 / 选择块…」占位提示文字；光标悬停分栏空行（空块）时显示内联「+」插入按钮，点到即弹出与页面级一致的飞书式插入面板（复用 `BlockInsertPlugin`），插入即生效。
- **悬浮「新增分栏」按钮（参照参考图）**：分栏块悬浮「新增分栏」蓝色圆钮，tooltip「新增分栏」；后按反馈改回每栏右上角的「＋」后排加号（`insertColumnAt` 末尾追加，避免索引平移内容错位）。

### 修复

- **分栏内「+」不再悬停闪没**：空块命中按 `clientY` 垂直兜底 + 只对当前编辑器根元素内做解析（避免相邻列误捕），光标在薄空段下方（整列高度）也能保持显示。
- **分栏内「+」与调宽手柄不再打架**：第二分栏起「+」贴内容左缘、不越过左侧 `.editor-column-divider`，手柄可正常 `col-resize` 拖拽。
- **分栏内「+」统一位置**：所有分栏「+」统一放在各列内容左缘（首字符/光标位置），首栏不再用页面左栏距。
- **分栏内「+」加 220ms 驻留延迟**：光标快速扫过空块不再闪现；稳定悬停才显示。
- **删除分栏内容错位**：`ColumnEditor` 仅在父级改动 `column`（JSON 与 self 发出的不同）时才重载，避免删除/插入导致索引平移显示陈旧内容。
- **分栏卡片背景/描边系列**：卡片背景仅在光标悬停/聚焦该分栏时显示；分栏显示背景时用与页面背景构成对比的卡片色（`--hover-strong`），使「分栏间空隙以页面背景色」清晰可辨，且无描边（任何时候不画边框）。
- **分栏块文本颜色与普通块一致**：覆盖 `RichTextPlugin` ErrorBoundary 默认的 `.editor-error` 红色 `--danger`，让分栏文本沿用普通正文色 `--text`，仅真正出错才显红。
- **分栏块对齐页面边界**：去掉 `.editor-error` 包装层的多余 16px 水平内边距（`932bc35`）；绘图块同理左右对齐页面边界。

### 变更

- **分栏「新增分栏」入口调整**：分栏块顶部的蓝色「+」先改为每个调宽手柄顶端、最终回到每栏右上角后排「＋」（避免插入时索引平移导致内容错乱）。

### 验证

- `npx tsc --noEmit` / `node scripts/smoke-web.mjs` **225 全绿**；无头 Edge CDP 实测：2/3/4 栏各分栏空行悬停均出「+」、点击插入（`P→H1`）、调宽手柄可拖拽、分栏文本色与普通块一致、深浅主题背景/颜色对比符合预期，全程无运行时错误。

---

## [1.59.171] - 2026-08-27

### 变更

- **桌面版纳入绘图类最新改动**（重新打包 MSI/exe，`1.59.170 → 1.59.171`）：内嵌绘图缩放居中 / 全屏保存不再卡「保存中…」（内容先存、PNG 后台异步）/ 全屏保存后内嵌块自动适配整幅图 / 图片说明 caption / 内嵌块贴合内容高度且拖拽改尺寸不被自动覆盖。

### 验证

- `package.json` / `src-tauri/Cargo.toml` / `tauri.conf.json` / `Cargo.lock` 版本一致；产物 `bundle/msi/ShuyoNote_1.59.171_x64_en-US.msi`、`bundle/nsis/ShuyoNote_1.59.171_x64-setup.exe`。

---

## [1.59.170] - 2026-08-26

### 新增

- **分栏进化——路线 B（每列独立子编辑器）**：在轻量版分栏基础上，新增 `ColumnsBlockNode`（`DecoratorNode`，每列存一份独立 `EditorState` JSON），经 `ColumnsBlockView`/`ColumnEditor` 渲染为 N 个独立嵌套编辑器；复用共享 `config.ts`（`EDITOR_NODES`/`editorTheme`）。列内可用 `/` 插标题/正文/引用/Callout/无序列表/表格/代码块/分隔线，列内 `Ctrl+Alt` 快捷键，列内独立撤销（`HistoryPlugin`）、跨列独立输入。列内文字并入页面 `content_text`（搜索/反链/关系图不丢）；Markdown 导出注册 `ColumnsBlockNode` 并展开各列文本，列内容不丢失。
- **列增删（＋/×，1–4 列）**：每列右上角 ＋（末列）与 × 按钮，增删即持久化。
- **列宽拖拽**：列间分隔手柄，拖动调整各列 `flex-grow` 宽度并持久化。

### 修复

- **分栏列宽塌陷/溢出根治**：`.editor-column-body`（解耦 `ColumnEditor` 根类）避免 `.editor-column` 自嵌套；`createDOM` 返回 `.editor-columns-host` 避免 `.editor-columns` 自嵌套；列改用 `flex-grow`（替代百分比+gap 溢出）。无头实测 2/3 列均分占满、不越界。
- **列内列表 #117**：空列 JSON 补 `indent:0`/`direction`/`format`，避免 `ListItemNode.setIndent` 收到非数字。
- **列内 `/表格`**：`ColumnEditor` 挂 `TablePlugin`，`INSERT_TABLE_COMMAND` 有处理器。

### 阶段边界（诚实标注，均不做）

- **列内块级拖拽/跨列复制**：`BlockDragPlugin` 基于顶层块设计，列内拖块需全新跨编辑器机制（成本高/风险大）；现有「分栏整体可拖/重排」满足主要诉求。
- **旧数据自动迁移**：`columns`/`column`（ElementNode）保留注册可读兼容；自动改写线上 `content_json` 风险高、收益低，不实施（新插入均走路线 B）。
- 列内 AI 草稿、`{{blockId}}` 对列内块暂不适用（诚实标注）。

### 验证

- `npx tsc --noEmit` / `pnpm build` / `node scripts/smoke-web.mjs`（225 全绿）；无头浏览器实测列内 `/` 插标题/列表/Callout/代码块/分隔线/表格、列增删、列宽拖拽、跨列独立输入、列内撤销、列文本并入,均无运行时错误。

---

## [1.59.169] - 2026-08-26

### 新增

- **分栏块（轻量版，飞书式）**：新增「分栏」块（`ColumnsNode`/`ColumnNode`），多列 CSS flex 并排、每列一个可独立编辑的段落框；作为单个顶层块参与拖拽/多选/`blockId`。接入 `/分栏` 与「+」插入菜单。选栏数在「+」菜单的**分栏行右侧自动展开的二级子菜单**中完成（条形范围高亮：光标移到第 N 根即高亮前 N 根为蓝色，点击插入对应栏数），直接插入，无插入后浮层。
- **「+」插入菜单全面强化（飞书风格）**：由顶栏移至**空块左侧内联「+」**（悬停显现、光标移到「+」自动弹出），移到内容区左侧留白、不与正文重叠；「+」与块控制手柄 ⋮⋮ 同位（空块显示「+」、非空块显示 ⋮⋮），且**中心对齐**；主菜单整体从「+」按钮左侧展开并钳制在视口内、高度加大（560px）减少滚动；基础区改为**横向 2 列图标网格**；顶部置顶「AI 帮我写」入口。

### 修复

- **内联绘图块一批 UI/体验调整**：控制条移到绘图盒子外侧（不遮挡画布）；控制条可点击 + 不透明（背景用已定义 token、与盒子紧贴消除悬停死区）；配色对齐其它弹出工具栏（中性 `--surface`/`--border` 面板 + 无边框悬停高亮按钮）；外框改直角；新增 `blockUtils.isEmptyBlock` 复用。
- **「+」菜单内容出界修复**：滚动区从固定 `max-height` 改为 flex 收缩（`min-height:0` + 面板 `overflow:hidden`），内容不再溢出圆角面板；三级（主/次）菜单不重叠（子菜单锚定宿主右缘并留 2px 间隙）。

### 验证

- `npx tsc --noEmit` / `pnpm build` / `cargo check` 通过；`scripts/smoke-web.mjs` 223 全绿；无头浏览器实测各交互（插入分栏、选栏、绘图块控制条、加号菜单悬停/布局）无运行时错误。

---

## [1.59.168] - 2026-08-24

### 变更

- **「+」插入菜单按飞书布局重做，且悬停自动弹出**。(1) **悬停即弹**：光标移到「+」按钮上就自动展开（无需点击），移到别处自动收起（带短暂延迟方便滑到面板）。(2) **布局参考飞书截图**：面板顶部为置顶的「AI 帮我写」入口（点它打开内联 AI 起草栏，与「空行按空格」同逻辑），下方为**分组 + 图标 + 名称**（基础 / 常用 / 多维表格，按飞书分组名），复用 `/` 菜单块定义；**只显示 ShuyoNote 真实支持、可插入的块**（标题/正文/引用/代码/列表/图片/绘图/流程图/表格/分隔线/书签等），未实现的飞书块（任务/分栏/高亮块/同步块/按钮/公式/模板/子文档/看板/甘特图）不出现在面板。(3) 面板锚定在「+」旁（空间不足时上翻）。
- 无头浏览器实测：悬停空块出「+」→ 悬停「+」自动弹出面板（AI 帮我写 + 基础/常用 分组、23 项）→ 移开自动关闭 → 点「AI 帮我写」打开 AI 栏并关闭面板；无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.167] - 2026-08-24

### 修复

- **内联绘图块外框改直角**。`.inline-drawing` 的 `border-radius` 从 `10px` 改为 `0`，绘图盒子的外层边框变为直角（方框）。无头浏览器确认构建产物规则 `border-radius: 0px`；`smoke-web.mjs` 223 全绿。

---

## [1.59.166] - 2026-08-24

### 变更

- **「＋」插入块改为内联（仅空块出现，飞书式），并移出顶栏**。工具栏不再有「＋」按钮；改为**只有当光标悬停在某个空块（无文字/无内容）时，该块左侧凹槽出现「＋」**，点击即打开**飞书式分组插入面板**（基础/列表/媒体/嵌入/引用 分组 + 图标 + 名称 + 顶部搜索），选择某块即插入到该空块位置。非空块仍显示 ⋮⋮ 拖拽手柄（`BlockDragPlugin` 已加空块判断，空块不显示 ⋮⋮）。复用 `/` 斜杠菜单同一份块定义与插入逻辑（`makeOptions`），`/` 菜单保持不变。新增 `blockUtils.isEmptyBlock` 判断空块；删除不再使用的 `InsertBlockMenu` 工具栏组件；新增 `BlockInsertPlugin`。无头浏览器实测：空块上出现「＋」、点开面板（5 组、23 项）、点「标题 1」插入 h1 且面板关闭、非空块不显示「＋」而显示 ⋮⋮；无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.165] - 2026-08-24

### 修复

- **内联绘图块控制条配色对齐其它弹出工具栏**。上一版给控制条加了主题蓝底色与蓝色描边，显得突兀。现改为与应用的其它弹出工具栏（斜杠菜单 / 历史版本弹窗 / 工具栏按钮）一致的**中性配色**：面板 `background: var(--surface)`、描边 `1px solid var(--border)`、圆角 `var(--radius-lg)`（12px）、`box-shadow: var(--shadow-md)`；按钮改为**无边框透明**（`color: var(--text-dim)`），悬停 `var(--hover)` 高亮、文字变 `var(--text)`。不再有蓝色描边/彩色按钮。无头浏览器截图确认：背景 `rgb(255,255,255)`、边 `rgb(229,232,238)`、12px 圆角、按钮透明无边框；无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.164] - 2026-08-24

### 优化

- **内联绘图块控制条背景色略显醒目**。控制条背景从纯白 `var(--bg)` 改为**淡淡的主题蓝**（`color-mix(in srgb, var(--accent) 8%, var(--surface))`），描边用 `color-mix(in srgb, var(--accent) 30%, var(--border))`——浮在白色画布上方能一眼看出是工具栏，但又不会过于鲜艳；深色模式同样生效。其余不变（仍悬停显现、紧贴盒子无空隙）。无头浏览器截图确认背景为淡蓝 `color(srgb 0.936 0.955 1)`、边框为淡蓝 `color(srgb 0.689 0.769 0.953)`，无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.163] - 2026-08-24

### 修复

- **内联绘图块控制条可点击 + 不透明**。两处问题：(1) **太透明**：控制条背景用了 `var(--surface-light)`，但该变量在项目里从未定义，解析为透明 → 改为不透明 `var(--bg)`（按钮底 `var(--surface)`），清晰可见；(2) **点击不上**：控制条用 `bottom: calc(100% + 6px)` 悬停在盒子上方，留下了 6px 空隙——鼠标从盒子向上移动到控制条时会经过这段「既不在盒子也不在控制条」的区域，`:hover` 丢失、控制条变 `pointer-events:none`，按钮点不到 → 改为 `bottom: 100%`（与盒子紧贴无空隙），光标从盒子直接上滑到按钮全程保持 `:hover`，可正常点击。无头浏览器实测（高视口、块完全在视口内）：悬停 `opacity:1`、背景 `rgb(255,255,255)`（不透明）；`elementFromPoint` 命中 `.inline-drawing-btn`；点「编辑」打开真正的 `.drawing-modal`（标题「画板」）；无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.162] - 2026-08-24

### 修复

- **内联绘图块控制条移到绘图区外侧，不再遮挡画布**。此前控制条以 `position:absolute; top:0` 浮在画布顶部，悬停时会盖住绘图上半部分，影响看图。现把控制条改为绘制盒子**外侧、紧贴其上**的浮动条（外层套 `inline-drawing-wrap` 作为定位锚点，控制条 `bottom: calc(100% + 6px)`），悬停时才显现、移开即隐，且**永远不覆盖画布**。无头浏览器实测：控制条底部位于画布盒子上方（`barAboveBox:true`、`barOverlapsCanvas:false`），悬停 `opacity:1/pointer-events:auto`、移开 `opacity:0/pointer-events:none`，无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.161] - 2026-08-24

### 新增

- **工具栏「＋」插入块（飞书式）**：编辑器顶栏新增「＋」按钮，点开一个**飞书风格的分组插入面板**（分组 + 图标 + 名称，顶部可搜索），按「基础 / 列表 / 媒体 / 嵌入 / 引用」分组列出可插入的块（H1/H2/H3、正文、引用、链接、待办、无序/有序列表、图片、绘图、流程图、AI 绘图、视频、附件、文件引用、网址书签、Callout、代码块、分隔线、表格、引用块、嵌入块等），点击即插入到光标处并聚焦编辑器。复用 `/` 斜杠菜单同一份块定义（`makeOptions`）与插入逻辑，**`/` 斜杠菜单保持原有样式与行为不变**；无头浏览器实测：工具栏出现「＋」→ 点开面板（5 组、23 项、搜索框）→ 点「标题 1」写入 h1 并自动收起面板，全程无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.160] - 2026-08-24

### 变更

- **内联绘图块：适配=缩放内容+居中；缩放=仅居中不自动适配**。之前缩放按钮用 `scrollToContent` 可能会在点击后再次「适配到内容」而改动缩放（与手动缩放冲突）。现从 Excalidraw 的视口变换推导出正确映射（`sceneX = scrollX + canvasX − canvasX/zoom`），缩放按钮改为：**`updateScene` 只设 `zoom`，再按 `scrollX = ccx − w/2 + w/(2·zoom)` 精确把内容包围盒中心对准视口中心**——只居中、不额外适配；「适配内容」仍用 `scrollToContent({fitToContent})` 做**缩放适配 + 居中**。无头浏览器实测：点放大 `100%→125%→156%`、缩小回 `125%`（缩放按步生效、无自动适配重置）、无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.159] - 2026-08-24

### 变更

- **内联绘图块控制条改回隐藏（悬停显现）+ 缩放时内容自动居中**：上版把控制条改为常驻可见，现按反馈**改回悬停才显现**（`opacity:0; pointer-events:none`，浮层盖在画布顶，悬停时显示），画布不被常驻条遮挡。同时把缩放逻辑改为：**点缩放按钮 → 用 `updateScene` 只设 `zoom`，再调 `scrollToContent(elements)` 自动把绘图内容居中到视口**（用 Excalidraw 本身的视口变换，含旋转/框元素也正确；`scrollToContent` 不重新适配，仅居中并保持所选缩放倍数）。无头浏览器实测：不悬停 `opacity:0`、悬停 `1`，点放大后百分比为 `125%`（缩放已生效、内容居中且未重新适配）、无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.158] - 2026-08-24

### 变更

- **内联绘图块控制条改为常驻可见**：之前控制条仅悬停显现（不悬停时 `opacity:0; pointer-events:none`，且以浮层盖在画布顶）；现改为**画布上方的常驻条**（普通文档流块 `position:static`），**始终可见**，缩放（放大镜 +/−、百分比）/导出/编辑按钮随时可用；画布整体位于控制条下方，拖动（平移）画布与点击缩放互不遮挡。`smoke-web.mjs` 223 全绿；无头浏览器实测不悬停时控制条 `opacity:1`、`position:static`、8 个按钮齐全、无运行时错误。

---

## [1.59.157] - 2026-08-24

### 变更

- **绘图块缩放控件改用放大镜图标**：内嵌绘图块控制条的缩放按钮由「＋/－」文字改为**放大镜 +/− 图标**（`ZoomInIcon`/`ZoomOutIcon`：圆镜 + 右下把手 + 内嵌 +/−），并重排为「缩小图标 / 实时百分比 / 放大图标」的飞书式布局（`125%` 等实时显示，点击百分比仍重置为 100%）。百分比加 `tabular-nums` 数字对齐、图标按钮紧凑化。`smoke-web.mjs` 223 全绿；无头浏览器实测控制条 `[编辑, 放大镜−, 100%, 放大镜+, ◎, ⇩, ⭳, ⧉]`、图标正常渲染。

---

## [1.59.156] - 2026-08-24

### 修复

- **全屏编辑绘图后页面一直「保存中…」**：绘图块全屏保存会触发页面自动保存；若 `api.savePage` 保存失败，`persist` 的 `catch` 分支只打日志/弹错误而**未重置 `saved` 状态**，导致页面「保存中…」常驻。现给 `persist` 加 **`finally { setSaved(true) }`**，无论保存成败都在防抖结束后把状态复位为「已保存」，不再卡保存中；保存失败仍会提示错误。无头浏览器实测全屏绘两次图保存均正常回到「已保存」、无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.155] - 2026-08-24

### 修复

- **页面保存导致绘图块刷新（根除）**：进一步定位到每次自动保存/提交会让 `NoteEditor` 重渲染 `Editor` 组件，而 `@lexical/react` 会随之**重挂载所有装饰器节点**，导致内嵌 Excalidraw 绘图块被重建（画布重初始化→看起来刷新）。现对 **`Editor` 组件做 `memo`**：当仅 `contentJson`/`onSave` 变化（即页面的自动保存）时**跳轴重渲染**（Lexical 状态才是权威，`contentJson` 挂载后不再需要），从而装饰器树不再重挂载。无头浏览器实测：插入绘图→输入触发自动保存后，绘图块**重挂载数为 0**（稳定，不再重初始化）、内容仍渲染/编辑/保存正常、无运行时错误；`smoke-web.mjs` 223 全绿。

---

## [1.59.154] - 2026-08-24

### 修复

- **页面保存导致绘图块刷新抖动**：绘图块（Lexical `DecoratorNode`）在编辑器每次提交/自动保存时会被 React **重挂载**（其节点 `key` 稳定、是装饰器包裹层重挂），每次重挂载都会重建 Excalidraw。为彻底消除「刷新」，新增**场景 + 视角双重模块级缓存**：块被重挂载时**同步命中场景缓存**（不再异步取数、不闪「加载绘图…」）并**按缓存视角立即恢复**（不重新 fit、画面不跳动）。`smoke-web.mjs` 223 全绿；无头浏览器实测在页面输入触发自动保存后绘图块仍存在、无「加载绘图…」闪现、状态「已保存」、无运行时错误。

---

## [1.59.153] - 2026-08-24

### 修复

- **光标未触碰内联绘图块也会刷新抖动**：绘图块是 Lexical `DecoratorNode`，编辑器在其它位置提交/输入时会重渲染（甚至重挂载）该块，导致每次异步 `blobStore.get` 重取场景并闪现「加载绘图…」，看起来就是块在刷新抖动。现增加**场景缓存**（按 blob `hash` 内存缓存解析后的场景）：块被重挂载时**同步命中缓存、立即恢复**，不再异步取数、不再闪「加载绘图…」；全屏编辑保存出新场景后按新 `hash` 缓存，无陈旧问题。`smoke-web.mjs` 223 全绿；无头浏览器实测在页面上输入文字后绘图块依然存在、无「加载绘图…」闪现、状态为「已保存」、无运行时错误。

---

## [1.59.152] - 2026-08-24

### 修复

- **绘图块全屏编辑时页面常驻「保存中…」**：内嵌绘图块记录视角（`zoom/scrollX/scrollY`）时，`persistView` 即使视角值未变也把 `setDrawing({zoom,scrollX,scrollY})` 写回节点 → 节点被标记 dirty → 触发页面保存 → Excalidraw `onChange` 再次触发 → `persistView` 再写回 → **无限循环**，导致页面永远停在「保存中…」。现用 `lastViewRef` 记录上次已保存的视角，**仅在视角真正变化时才写回节点**，不变则跳过，从而打断循环；仅在用户拖动/缩放时更新并保存视角。`tsc` 无错、`smoke-web.mjs` 223 全绿；无头浏览器实测插入绘图/全屏编辑后页面稳定为「已保存」，不再卡「保存中…」。

---

## [1.59.151] - 2026-08-24

### 修复

- **内嵌绘图块缩放按钮出现 `NaN%`（不正常）**：Excalidraw 在画布初始化的瞬间 `appState.zoom.value` 可能是 `NaN`（`NaN` 的 type 仍是 number），而 `onScrollChange`/`persistView` 直接用了它，导致缩放倍数标签变 `NaN%` 且把 `NaN` 持久化进节点，重开仍 `NaN%`。现对整条缩放链路做**有限值校验**：`onScrollChange` 仅在 `zoom` 为有限正数时才更新标签/保存视角；`persistView` 只写入有限值（否则置 `null`）；恢复视角时同样忽略非有限 `zoom/scroll`。无头浏览器实测：初始 `100%`、缩放后显示 `125%`、可回到 `100%`，加载/重开均无 `NaN%`、无运行时错误。`tsc` 无错、`smoke-web.mjs` 223 全绿。

---

## [1.59.150] - 2026-08-24

### 变更

- **缩放以内容中心为中心 + 缩放倍数实时同步**：内嵌绘图块的缩放按钮（＋/－/100%/◎）改为**围绕绘图内容的包围盒中心**缩放（`zoomTo` 用内容中心反算 `scrollX/scrollY`，使内容中心始终对准画布中心；空场景回退到视口中心）。`100%` 按钮改为**实时显示当前缩放倍数**（如 `125%`/`156%`），由 `onScrollChange` 与缩放操作同步更新，点击即重置为 100%。修复 `updateScene` 缩放时传 `zoom` 需为 `{value}` 对象、并用 `captureUpdate: NEVER` 稳定提交（避免缩放偶尔不生效/进 undo）。`tsc` 无错、`smoke-web.mjs` 223 全绿；无头浏览器实测缩放序列 `100%→125%→156%→125%→100%` 稳定、无 NaN、无运行时错误。

---

## [1.59.149] - 2026-08-24

### 新增

- **内嵌绘图块控制条新增缩放按钮 + 拖动/缩放自动保存视图**：控制条在「编辑/下载/复制」基础上新增 **＋ 放大 / － 缩小 / 100% 重置 / ◎ 适配内容** 四个缩放按钮（通过 `excalidrawAPI.updateScene({appState:{zoom,scrollX,scrollY}})` 围绕视口中心缩放）。**拖动(平移)或缩放画布后自动保存视角**：`onScrollChange`/`onChange` 捕获 `zoom/scrollX/scrollY`，400ms 防抖写入绘图节点新增的 `zoom/scrollX/scrollY` 字段，重新打开该块时按保存视角恢复（无保存视角时才自动适配居中）。`DrawingNode` 新增 `zoom/scrollX/scrollY` 序列化字段。`tsc` 无错、`smoke-web.mjs` 223 全绿；无头浏览器实测控制条 `[编辑,＋,－,100%,◎,⇩,⭳,⧉]`、各缩放按钮无运行时错误。

---

## [1.59.148] - 2026-08-24

### 变更

- **内嵌绘图块改为「只读可移动/缩放」的被动块，点编辑即全屏**：移除了内嵌块的就地编辑（`viewModeEnabled` 恒为只读、去掉顶栏保存/完成/⛶），控制条精简为「编辑 → 打开全屏画板 / 下载 SVG / 下载 PNG / 复制」；块默认可通过块拖把手移动、底部手柄缩放高度（飞书式）。内容仍自动缩放居中。全屏画板编辑保存后内嵌块自动刷新并重新居中。`smoke-web.mjs` 223 全绿；无头浏览器实测控制条 `[编辑,⇩,⭳,⧉]`、`viewMode` 只读、点编辑弹出 `.drawing-modal`（标题「画板」）、无运行时错误。

---

## [1.59.147] - 2026-08-24

### 新增

- **内嵌绘图块内容自动缩放居中**：绘图块加载/回到只读视图时，用 `excalidrawAPI.scrollToContent(elements, { fitToContent: true, animate: false })` 把整张绘图内容**缩放到嵌入块并居中**——内容超出块时缩放至全可见居中，内容较小则保持原尺寸居中（不做无谓放大）；空场景不发无用调用。重新进入只读视图（编辑完保存/完成）也会再度缩放居中。无头浏览器实测：绘制→保存→重载后图形居中显示、无运行时错误。`tsc` 无错、`smoke-web.mjs` 223 全绿。

---

## [1.59.146] - 2026-08-24

### 修复

- **含绘图块的页面不再抖动**：Excalidraw 组件渲染/绘制较重，而绘图块（`DecoratorNode`）会在整页编辑器状态变化（如其它位置输入）时反复重渲染，传回新的 `UIOptions`/`excalidrawAPI` 引用，导致画布反复重绘、页面出现明显抖动。现将内嵌 `Excalidraw` 拆成 `memo` 子组件（`InlineExcalidraw`），仅依赖于场景与 view/theme 等低频状态；并用 `useCallback` 稳定 `onChange`/`excalidrawAPI` 回调、用 `as const` 固化 `UIOptions`，使无关的编辑器更新不再触碰画布。无头浏览器实测：绘图渲染/编辑正常、输入其它文字后绘图块保持挂载、无运行时错误。`tsc` 无错、`smoke-web.mjs` 223 全绿。

---

## [1.59.145] - 2026-08-24

### 变更

- **去掉内嵌绘图块底部残留的灰色横条**：上版隐藏了 Excalidraw 底部系统栏，但只读模式下 Excalidraw 还渲染了一条 `.Island` 底部悬浮灰条（底部居中的长条）。新增作用域规则 `.inline-drawing:not(.editing) .excalidraw .Island { display:none }`——只读（查看）模式下该 `.Island` 就是底部灰条，隐藏后嵌入块只剩干净画布；编辑模式（`.editing`）的左侧工具栏（同为 `.Island`）不受影响。无头浏览器实测底部 `.Island` 消失、仅剩画布，无运行时错误。`smoke-web.mjs` 223 全绿。

---

## [1.59.144] - 2026-08-24

### 变更

- **内嵌绘图块隐藏 Excalidraw 自带的“系统按钮”**：页面内嵌绘图默认会带一条 Excalidraw 底部系统栏（含 `≡` 主菜单按钮），现通过作用域 CSS（`.inline-drawing .excalidraw .layer-ui__wrapper__footer / .main-menu-trigger` 等）隐藏，嵌入块只显示干净画布；绘图块自身的控制条（编辑/保存/导出/复制/全屏，悬停显现）与底部缩放手柄仍保留。全屏弹窗（`.drawing-modal`）不受影响。无头浏览器实测内嵌块 `.main-menu-trigger` 为 `display:none`，控制条/缩放手柄默认 `opacity:0`（悬停显现），无运行时错误。`smoke-web.mjs` 223 全绿。

---

## [1.59.143] - 2026-08-24

### 修复

- **localhost 上旧版 SW 残留导致仍显示旧版本**：仅「不再注册 SW」无法移除浏览器**已注册**的旧 SW——它仍控制页面并继续提供缓存的旧壳（如 v1.59.140）。`main.tsx` 现改为：localhost 下于加载时**主动 `unregister()` 旧 SW + 清空该源缓存**，并**自动 reload 一次**（带 `?swreload=1`，仅触发一次、不会循环），让用户不手动硬刷新也会落到最新构建；非 localhost 生产域名才注册 SW（离线 PWA）。无头浏览器实测：注册一个 SW 后刷新 → 被自动卸载（`sw=none`）、URL 带 `?swreload=1`、`bootstrap v1.59.142`、`ERRORS=[]`、无循环。

---

## [1.59.142] - 2026-08-24

### 修复

- **web 版（`localhost` / `pnpm preview`）不再出现旧版本 + `Failed to load resource … 503 (Offline)`**：根因是 Service Worker 在本地预览时缓存了应用外壳与哈希资源，每次重建后失效哈希（如 `index-*.css`）仍被旧页面引用而 404/503，且导航回退到缓存的旧外壳导致显示旧版本。修复：
  - `main.tsx`：**localhost（`localhost`/`127.0.0.1`）不再注册 SW**，预览/开发流保持缓存干净、永远拿到最新构建；真实生产域名仍启用离线 PWA。
  - `sw.js`：缓存升到 `shuyonote-shell-v3`，`activate` 时**自动清理当前外壳不再引用的旧 `/assets/*`**（跨构建自愈，避免旧哈希残留）；资源失败不再合成误导性的「503 Offline」，改为回退缓存或 `Response.error()`（绝不 reject `FetchEvent`）。
  - 无头浏览器实测：localhost 下 `serviceWorker` **未注册**、`bootstrap v1.59.141`、无任何 SW/缓存/503 错误。`tsc` 无错、`smoke` 223 全绿。

---

## [1.59.141] - 2026-08-24

### 变更

- **绘图主题与 App 一致**：**页面内嵌 Excalidraw** 现在跟随 App 的主题（`theme` 传入 `useResolvedTheme()`，浅色→`light`、深色→`dark`，`system` 跟随系统并响应系统切换），深色模式下内嵌画布与工具栏随之变暗（`.inline-drawing-canvas` 背景由硬编码 `#fff` 改为 `var(--surface)`）。全屏画板本就在默认「跟随系统」下与 App 一致，此改动补齐内嵌绘图的同步。`src/store/theme.ts` 新增 `useResolvedTheme` 响应式 Hook。`tsc` 无错、`smoke` 223 全绿；无头浏览器实测 light 无 `theme--dark`、dark 下 `.excalidraw` 出现 `theme--dark` 类，无运行时错误。

---

## [1.59.140] - 2026-08-24

### 修复

- **Service Worker 在网络失败时不再崩溃告警（`Failed to fetch`）**：`fetch` 分支把静态资源从「cache-first」改为**网络优先、回退缓存**，并为每个资源请求加 `.catch` —— 当页面因重建引用了已删除的哈希资源（如 `index-2fUVPugP.css`）而请求失败时，会优雅回退到缓存或返回 `503`，**不再让 `FetchEvent` 被拒绝**并打印 `Failed to fetch`。缓存名升到 `shuyonote-shell-v2`（`activate` 自动清掉旧 `v1` 缓存），刷新后即自愈拉到最新构建版本；网络优先也让本地优先应用在重建后始终拿到新鲜资源。`smoke-web.mjs` 223 全绿。

---

## [1.59.139] - 2026-08-24

### 变更

- **内嵌绘图细节打磨（飞书式）**：
  - **默认不显示网格**：新绘图默认关闭点阵网格（`gridModeEnabled: false`，内嵌与全屏编辑器一致）；旧图也不强制开启，保持干净画布。
  - **工具栏平时隐藏**：内嵌控制条（编辑/下载/导出/复制/全屏）默认淡出，仅在**悬停画板**时显现；进入「编辑」后保持可见，便于保存/完成。
  - **可拖拽缩放**：画板底部中央新增拖拽手柄，鼠标（含触屏 `touch-action:none`）上下拖拽即可调整内嵌画布高度（`160px–4000px`），松开后把高度写入节点（`__height`），刷新/持久化后保持。`scripts/smoke-web.mjs` 223 全绿；无头浏览器实测悬停显现、拖拽 `420→540`、无运行时错误。

---

## [1.59.138] - 2026-08-24

### 新增

- **绘图页面内嵌（飞书式）**：绘图块从「PNG 缩略图 + 全屏弹窗」改为**页面内嵌 Excalidraw 画板**——`DrawingNode` 直接渲染 `InlineDrawing`（画布内嵌在页面流，点阵网格 + 顶部控制条「编辑/下载/导出/复制/全屏」）；`/绘图` 插入后不再自动弹窗；「编辑」就地在页面内编辑、「保存」把 `.excalidraw` JSON + PNG 落内容寻址附件并更新节点（文字进 `content_text`）；「⛶」仍打开全屏弹窗。新增 `src/components/InlineDrawing.tsx`。`scripts/smoke-web.mjs` 223 全绿。

---

## [1.59.137] - 2026-08-24

### 变更

- **Excalidraw 0.17.1 → 0.18.1**：实测确认 0.18.1 在 React 18 下正常（构建通过、编辑器/`/绘图` Excalidraw 渲染正常、无 Radix 循环/无 `ReactCurrentOwner`、`ERRORS=[]`）。**0.18.1 不再硬编码 unpkg 字体依赖**——引入 `@excalidraw/excalidraw/index.css` 后，字体打进 `dist/assets/` 本地加载（无 CDN、离线可用，解决 0.17.1 的 unpkg + 浏览器跟踪防护告警）。打包也更规范（正式 ESM 结构）。`scripts/smoke-web.mjs` 223 全绿。

---

## [1.59.136] - 2026-08-24

### 变更（重要）

- **React 19 → 18.3.1 降级，让 Excalidraw 正常**：Excalidraw 0.17.1 / 0.18.1 均与 React 19 硬性不兼容（0.17.1 读 React 19 已移除的 `ReactCurrentOwner` 内部字段；0.18.1 内置 Radix Portal 在 React 19 下触发无限循环）。生产构建把 Excalidraw 打成独立 chunk 后，加载即崩（`编辑器加载失败`）。降至 **React 18.3.1**（Excalidraw peer 支持 18）后，编辑器与 `/绘图` Excalidraw 画板在生产构建下均正常。`tsc` 无错（应用未用 React 19 专属 API）、`smoke` 223 全绿。另：`main.tsx` 加 `process` 垫片（NODE_ENV=production，供懒加载 Excalidraw 读 `process.env.NODE_ENV`）；`ErrorBoundary` 现会显示具体错误文案便于定位。`dev:web`（Vite 8 开发服务器）仍受 Excalidraw css-loader 预打包问题影响，生产 `dist` 静态服务/桌面版不受影响。

---

## [1.59.135] - 2026-08-24

### 新增 / 变更

- **绘图「画板化」改进**：Excalidraw 编辑器新增**点阵网格背景**（`gridModeEnabled`）、**「＋」折叠菜单**（主题跟随系统/浅色/深色 + Mermaid 绘图）、标题改为「画板」、只读切换移入顶部、图标按钮分组。**移除 PlantUML**（需联网端点且触发依赖优化问题）；Mermaid / AI 插图 / 图片注入 / 导出 / 只读保留。`scripts/smoke-web.mjs` 225→**223 全绿**（移除 PlantUML 断言）。
> ⚠️ 已知：**`dev:web`（浏览器开发）下 Excalidraw 0.17.1 的 UMD 包在 Vite 8 依赖预打包时触发 `css-loader` 运行时兼容错误**（与 PlantUML 无关，生产构建 `vite build` 正常）。桌面/Tauri 生产构建不受影响；如遇 dev:web 绘图报错，可用生产构建验证，或调研 Vite 8 + Excalidraw 打包兼容（Vite 7 改触 Excalidraw 嵌套 React 问题）。

---

## [1.59.134] - 2026-08-24

### 修复

- **加载已有绘图报错**：`读取绘图失败：TypeError: items.reduce is not a function`。根因：Excalidraw 0.17.1 的 `restore` 签名是 `restore(data, localAppState, localElements)`（第一参数是**整个场景对象** `{elements, appState, files}`），而代码误传 `(elements, appState, files)`，把数组当成了 `data`。已改为 `restore({ elements, appState, files }, null, null)`，现在**打开已保存的绘图（其 `.excalidraw` JSON）能正常载入**。`scripts/smoke-web.mjs` 223 全绿。

---

## [1.59.133] - 2026-08-24

### 美化

- **绘图界面重设计**：Excalidraw 编辑器顶栏改为**分组图标按钮**（插入/AI/流程/链接 | 导出/复制/只读 | 保存/取消），**保存**用强调色主按钮、「取消」用幽灵按钮；顶部标题带「EXCALIDRAW」强调色小胶囊；Excalidraw **跟随 App 深/浅主题**（`theme` 按 `data-theme` 切换，画布与内部 UI 同步变色）。已用无头浏览器分别在**浅色/深色**下截图验证。

---

## [1.59.132] - 2026-08-24

### 新增

- **数据/检索集成（M23.4）**：把绘图文字抽取收敛为可测纯函数 `excalidrawSceneText`/`excalidrawSceneHasContent`（→ `content_text`，供搜索/反链）；`.excalidraw` JSON 内容寻址 + 版本快照沿用原链路；元素级命中归于 M23.3。`scripts/smoke-web.mjs` 221→**223 全绿**。

---

## [1.59.131] - 2026-08-24

### 新增

- **白板导航（M23.3）**：绘图编辑器新增「🔗 链接」——选中图形后链接到任意页面（元素 `link` 存 `shuyonote://page/<id>`）；**只读模式**下点击带链接的图形即**应用内跳转**到该页面（`onPointerDown` 命中检测 + `openPage`）。白板节点→页面，让画布成为织网导航的一部分。`scripts/smoke-web.mjs` 221 全绿（不变）。

---

## [1.59.130] - 2026-08-24

### 新增

- **元素编程化 + AI/mermaid 注入画布（M23.2）**：绘图编辑器新增「🖼 图片 / 🤖 AI 插图 / 📊 mermaid 流程」按钮，用 `excalidrawAPI.addFiles` + `updateScene` 把**图片/AI 文生图/mermaid 流程图渲染为画布图元**，可选中再编辑；`makeImageEl` 构造合法 Excalidraw image 元素，走内容寻址。AI 未配置时 toast 降级；无头浏览器验证「📊 图 → 输入 → 生成」全链路无报错。

---

## [1.59.129] - 2026-08-24

### 新增

- **绘图导出/只读（M23.1）**：Excalidraw 编辑器新增工具栏——**导出 SVG / PNG / 复制到剪贴板**（`exportToSvg`/`exportToBlob`/`exportToClipboard`），以及**只读⇄编辑切换**（`viewModeEnabled`，预览不改）；`UIOptions` 收敛默认导出菜单，统一走 ShuyoNote 入口。`scripts/smoke-web.mjs` 221 全绿（不变）。

---

## [1.59.128] - 2026-08-24

### 重构

- **绘图块改用 Excalidraw（React 19 兼容版 0.17.1）**：找到了 React 19 可用版本——**Excalidraw 0.18.1** 触发 `Maximum update depth` 无限循环；**0.17.1**（`patch` 稳定版）在 React 19 下正常渲染，已用无头浏览器验证（挂载/工具栏/保存→块内 PNG 预览，全程无报错）。`DrawingEditorModal` 改为内嵌 Excalidraw，绘制内容以 **`.excalidraw` JSON**（`serializeAsJSON`）+ **PNG 预览**（`exportToBlob`）落内容寻址附件；文字元素抽取进 `content_text`（`init` `restore` 载入旧场景可再编辑）。移除自研 `DrawCanvas` 与 `scene.ts`（其高级能力由 Excalidraw 原生文字/形状/图片/导出等替代）。`scripts/smoke-web.mjs` 227→**221 全绿**。

---

## [1.59.127] - 2026-08-24

### 新增

- **绘图高级功能（M22.1 进阶）**：`DrawCanvas` 重构为「矢量形状 + 图层 + 视口」模型（世界坐标 + `ctx.setTransform` 映射，任意缩放/平移下鼠标与落笔严格对齐）：
  - **文字标注**（点画布输入文字）＋ **更多形状**（三角形/菱形/五角星/星形，+原有 线/矩形/椭圆/箭头）；
  - **无限画布**：`✋` 拖动平移 + 滚轮/按钮缩放 + `⤢` 适应内容；
  - **图层系统**：新增/上移/下移/显示隐藏/删除图层（预览块快照不变，仍导 PNG 落内容寻址附件）；
  - **插入图片**（选文件 → 走附件）＋ **AI 插图**（文生图）/ **mermaid 流程图**（渲染为画布图元）；
  - **矢量导出 SVG**（`sceneToSvg`）。新增纯函数模块 `src/lib/scene.ts`（`emptyScene`/`sceneToSvg`/`fitView`/`normRect`/`polygonPoints`/`shapeBounds`/`sceneBounds`）。`scripts/smoke-web.mjs` 221→**227 全绿**。

---

## [1.59.126] - 2026-08-24

### 修复

- **绘图全屏鼠标定位不准**：`DrawCanvas` 原以固定 960×540 画布缓冲 + CSS 拉伸铺满全屏，导致 `clientX - rect.left`（CSS 像素）与实际绘制坐标（缓冲像素）错位。改为将画布缓冲**大小设为实际显示尺寸**、笔迹以**归一化坐标（0..1）**存储再映射到缓冲，指针与落笔 1:1 对齐；已有绘图作为底图在下一次重绘时保留，不丢失。已用无头浏览器在「目标点落笔 → 读取该点像素」验证命中，无报错。

---

## [1.59.125] - 2026-08-24

### 修复 / 重构

- **绘图块引擎改用无依赖 HTML5 Canvas（M22.1 重构）**：Excalidraw 0.18 内置的 Radix Portal 在 React 19 下触发 `Maximum update depth` 无限循环（已复现确认），故弃用。改为自研 `DrawCanvas`（自由手绘 + 线条/矩形/椭圆/箭头 + 橡皮 + 颜色/粗细 + 撤销/重做/清空），零外部依赖、离线、无 Portal 兼容问题；画布导出 PNG 存内容寻址附件，块内仍用 `MediaResolver` 预览。移除 `@excalidraw/excalidraw` 依赖与相关纯函数。无头浏览器验证「`/绘图` → 画布绘制 → 保存 → 块内预览」全链路无报错。`scripts/smoke-web.mjs` 225→**221 全绿**（移除 Excalidraw 相关断言）。

---

## [1.59.124] - 2026-08-24

### 新增

- **AI 文生图（M22.3）**：斜杠 `/AI 绘图` 输入画面描述 → 调用已配置的 OpenAI 兼容文生图端点（`/images/generations`，沿用 AI 设置）→ 图片存为内容寻址附件 → 插入 `ImageNode`；provider 未启用/不支持/请求失败时 toast 降级，不阻塞正文。新增纯函数 `buildImageGenUrl`/`buildImageGenBody`/`parseImageGenResponse`/`b64ToBytes`/`bytesToDataUrl`。`scripts/smoke-web.mjs` 220→**225 全绿**。

---

## [1.59.123] - 2026-08-24

### 新增

- **mermaid 块（M22.2）**：斜杠 `/流程图/思维导图` 插入 mermaid 块，选择 syntax（flowchart/sequence/class/state/er/mindmap/timeline/kanban/gantt/pie），离线渲染 SVG（无 CDN）；解析失败内联报错 + 可编辑源文本，绝不崩；源文本进 `content_text`（可搜）。新增 `MermaidNode`、纯函数 `detectMermaidSyntax`/`mermaidRenderable`/`mermaidSyntaxOptions`；mermaid 按需懒加载（独立 chunk）。`scripts/smoke-web.mjs` 216→**220 全绿**。

---

## [1.59.122] - 2026-08-24

### 新增

- **绘图块（M22.1，Excalidraw）**：斜杠 `/绘图` 插入绘图块，点击打开全屏 Excalidraw 编辑器（笔/橡皮/形状/箭头/文字/便签）；保存时把场景 JSON + 导出 PNG 落为内容寻址附件（节点只存 `hash` 引用，幂等去重）；文字元素抽取进 `content_text`（可搜/进反链）。新增 `DrawingNode`、`DrawingEditorModal`、纯函数 `excalidrawText`/`drawingTextFromJson`/`drawingHasContent`；Excalidraw 按需懒加载（独立大 chunk，不拖大首屏）。`scripts/smoke-web.mjs` 212→**216 全绿**。

---

## [1.59.121] - 2026-08-24

### 新增

- **关系图探索增强（M21.2）**：关系图新增**关键词高亮**（输入关键词高亮匹配节点、弱化其余）、**聚类聚拢**（按标签/属性维度的同类节点互相拉近成簇）、**节点锁定**（双击节点或锁按钮 📌 固定，不再随力导向移动）；保留按维度着色/过滤、点击跳转、局部缩放。

---

## [1.59.120] - 2026-08-24

### 新增

- **静态 wiki 导出（M21.1）**：命令面板新增「导出当前空间为 wiki」，把当前空间导出为可独立浏览的静态 HTML wiki——每页一个 `.html`（`[[标题]]` 双链渲染为可点击链接 + 反向链接区 + 标签），并生成含页面树的 `index.html`，整体打包为 `wiki-export.zip`，可投喂任意静态托管（GitHub Pages / file://）。纯函数 `buildWikiExport`/`wikiSlug`/`renderWikiBody`。`scripts/smoke-web.mjs` 207→**212 全绿**。

---

## [1.59.119] - 2026-08-24

### 新增

- **语义检索接入 AI（M20.3）**：侧边栏 AI 的 `search_pages` 工具描述新增「语义相近」提示，检索结果经 M20.2 语义排序后供模型引用，「问知识库」能命中意思相关的内容（`search_pages` → `api.search` → 语义重排）。

---

## [1.59.118] - 2026-08-24

### 新增

- **语义检索（M20.2）**：搜索在原有词频（TF）匹配基础上，新增基于字符二元组（char-bigram）Jaccard 的语义排序，优先展示语义更贴近的页面；纯函数 `charBigrams`/`semanticScore`/`semanticRank`，语义作为 TF 之上的有界加分，不改变「命中次数多者优先」的主排序。`scripts/smoke-web.mjs` 204→**207 全绿**。

---

## [1.59.117] - 2026-08-24

### 新增

- **内联 AI 起草「创建新页面并插入内容」动作（M18 二期）**：草案动作菜单新增「**新建页**」，一键把当前草案建为新页面并插入内容。

---

## [1.59.116] - 2026-08-24

### 新增

- **链接建议增强（M19.3）**：输入 `[[` 弹出按匹配度 + 最近编辑排序的页面候选下拉（`PageLinkSuggestPlugin`），Enter/方向键/点击选择并插入 `[[标题]]`；新增纯函数 `suggestPageLinks`。`scripts/smoke-web.mjs` 203→**204 全绿**。

---

## [1.59.115] - 2026-08-24

### 新增

- **模板变量（M20.1）**：新增 `substituteTemplateVars` 纯函数，模板建页时把 `{{date}}`/`{{title}}`/`{{selected}}` 替换为创建时上下文（日期/模板名/选中文本）。`scripts/smoke-web.mjs` 202→**203 全绿**。

---

## [1.59.114] - 2026-08-24

### 新增

- **双链别名 + 精确块链反链识别（M19.2 识别层）**：`get_backlinks` 现能识别 `[[标题|别名]]`、`[[标题#块]]`（含 `[[标题|别名#块]]`），这些形式同样形成页面反链（可交互渲染/跳转作为后续项）。`scripts/smoke-web.mjs` 200→**202 全绿**。

---

## [1.59.113] - 2026-08-24

### 新增

- **未链接提及（M19.1）**：页面底部（反链区）新增「未链接提及」——扫描当前页正文里以纯文本出现、未打 `[[ ]]` 的其它页面标题，显示「改为链接」按钮，点击即把该处文字包成 `[[标题]]`（复用现有双链解析，形成页面反链）。新增 `src/lib/mention.ts`（纯函数）、`src/components/UnlinkedMentionsPanel.tsx`、相关样式；`scripts/smoke-web.mjs` 198→**200 全绿**（新增两条断言）。

---

## [1.59.112] - 2026-08-24

### 新增

- **补充 M19–M21 方案文档**：新增 `docs/plans/2026-08-24-wiki-weave-plan.md`（Wiki 织网增强）、`2026-08-24-template-var-semantic-search-plan.md`（模板变量 + 语义检索）、`2026-08-24-static-wiki-export-graph-plan.md`（静态 wiki 导出 + 关系图探索），并在 `docs/README.md` 索引、`docs/roadmap.md` 里程碑头加上方案链接。

---

## [1.59.111] - 2026-08-24

### 新增

- **路线图补充「值得做」里程碑**：`docs/roadmap.md` 新增 **M19 Wiki 织网增强**（未链接提及 / 双链别名 / 精确块链）、**M20 模板变量 + 语义检索（RAG）**、**M21 静态 wiki 导出 + 关系图探索**，并加入优先级表与竞品差距跟踪；根 `README.md` 路线图引用同步更新。

---

## [1.59.110] - 2026-08-24

### 修改

- **更新整理文档体系**：根 `README.md` 补充「**AI 助手（薄 Agent + 内联起草）**」特性块、路线图 **M17（已达成）/ M18（规划中）**、文档体系索引（登记 `docs/development.md` 开发指南与 `docs/plans/2026-08-24-inline-ai-draft-plan.md`、项目结构补 `src/lib/ai/`），并同步版本徽章。

---

## [1.59.109] - 2026-08-24

### 修复

- **内联 AI 插入位置不准确**：之前「完成」把内容追加到页面末尾。现改为记录**按空格所在的块**（`aiBarAnchorKey`），「完成」时把内容**插入到该块之后**（若该块已不存在则回退到末尾）。

---

## [1.59.108] - 2026-08-24

### 修改

- **填入提示词后光标定位到省略号**：选中「用 AI 写作」下拉项，提示词填入输入框后会自动聚焦并把**光标放到 "…" 之后**，方便用户接着输入主题/要求。

---

## [1.59.107] - 2026-08-24

### 修改

- **选中「用 AI 写作」下拉项改为"填入合适提示词"**：不再立即发送，而是把对应动作的提示词（如"帮我写一篇小红书种草笔记，内容主题/要求是…"）填入输入框，由用户按需补充后再发送。创作类提示词统一成"…主题/要求是…"自然句式，并新增「小红书种草笔记」。

---

## [1.59.106] - 2026-08-24

### 修改

- **选中「用 AI 写作」下拉项即立即执行**：不再回填输入框等待发送，点选即调用对应动作（总结/翻译/润色/纠错/续写/创作等）。

---

## [1.59.105] - 2026-08-24

### 修复

- **编辑类动作（总结/翻译/润色/纠错/续写）模型看不到当前页内容**：之前内联起草的仅内容提示不含页面正文，模型未用 `read_page` 时误答"当前页面内容为空"。现在**发起编辑类动作时把当前页正文（最多 6000 字）随提示传给模型**，模型据此总结/翻译/润色/纠错。

---

## [1.59.104] - 2026-08-24

### 修复

- **「用 AI 写作」下拉上下文误判**：之前用 `children 数量>0` 判断有无内容，空页的占位空段落也计为"有内容"，导致总显示编辑类。改为**检测真实文本**（递归找非空 text 节点 / `content_text` 非空），空页才显示创作类。

---

## [1.59.103] - 2026-08-24

### 修改

- **「用 AI 写作」下拉按当前页上下文自适应**：页面**有内容**时显示编辑类动作（续写 / 根据页面内容生成：总结·翻译 / 编辑页面内容：文本润色·智能纠错）；页面**为空**时显示内容创作类（文章大纲 / 短篇故事 / 文章 / 会议纪要 / 待办清单）。

---

## [1.59.102] - 2026-08-24

### 修改

- **内联 AI 弹窗可用 ESC 取消**：无论是否在生成，只要弹窗打开，按 **ESC** 即**取消并关闭**（若正在创作则先停止再关闭）。

---

## [1.59.101] - 2026-08-24

### 修改

- **内联 AI「用 AI 写作」下拉改为分组菜单**（对齐 wolai/Notion 参考）：顶部「续写」，分组「根据页面内容生成」（总结 / 翻译）、「编辑页面内容」（文本润色 / 智能纠错）；分组标题作为小标题，下拉可滚动（`max-height: 260px`）。

---

## [1.59.100] - 2026-08-24

### 修复

- **内联 AI 弹层内容多了仍看不全**：之前翻转/高度按固定 360px 估算，内容变多时偏差导致弹层超出视口。现改为**渲染后实测并钳制**——弹层出现后测量自身尺寸，若超出视口则自动把 `top`/`left` 收进视口（上翻或左移），并在流式创作时**自动滚动到底部**显示最新内容，保证始终完整可见。

---

## [1.59.99] - 2026-08-24

### 修改

- **内联 AI 弹层改用小圆角**：`.ai-inline-pop` 及其内部（起草条/模板下拉/草案卡）的 `border-radius` 由 `--radius` 统一改为 `--radius-sm`（6px）。

---

## [1.59.98] - 2026-08-24

### 修复

- **内联 AI 弹层在页面底部被截断**：之前弹层固定出现在光标下方，页面滚动到底时光标靠下会超出视口。现改为：**下方空间不足（<340px）时自动翻转到光标上方**，并水平钳制在视口内；弹层自身 `max-height: 70vh; overflow-y: auto`，内容超高时内部滚动，保证完整可见。

---

## [1.59.97] - 2026-08-24

### 修改

- **内联 AI 默认展开「用 AI 起草」下拉**：浮动弹层出现时默认打开模板下拉（文章大纲/内容简介/社交/邮件/广告/短篇故事），无需先点模型按钮。

---

## [1.59.96] - 2026-08-24

### 修改

- **内联 AI 弹层加宽**：浮动弹层宽度由固定 360–480px 改为与**页面区一致**（`--doc-width`，780px），并钳制到视口（`max-width: calc(100vw - 24px)`），避免超出屏幕。

---

## [1.59.95] - 2026-08-24

### 修复

- **内联 AI 起草把"不该有的内容"也插入页面**：之前「完成」会把模型整段回复（含"草稿已生成…""确认无误的话…"开场/结尾说明、`**`粗体、`---` 分隔线等元信息）原样插入页面。现为内联起草使用**仅内容**的系统提示（只输出内容本身，不要开场白/结尾说明/markdown 标记、不要声称已保存），并在「完成」时用 `cleanDraftText` 清理残留（去 markdown 标记与纯分隔线）。`scripts/smoke-web.mjs` 197→**198 全绿**（新增 `cleanDraftText` 用例）。

---

## [1.59.94] - 2026-08-24

### 修改

- **内联 AI 起草条改为"随光标走 + 背景关闭"的浮动弹层**：`InlineAiDraftBar` 由「标题下方的固定行」改为 `position:fixed` **跟随光标**的浮层（在空行按空格时锚定到光标位置），支持 **点击背景即关闭**（`mousedown` 在浮层外则关闭）、Esc 关闭；`useEditorStore` 增加 `aiBarPos` 保存锚点坐标。
- **空格触发可靠性修复**：`AiSpaceTriggerPlugin` 不再在挂载时取 `getRootElement()`（此时可能为 null 导致监听器从未挂上），改为**在 keydown 时实时取根元素**，并始终挂 `document` 捕获监听，避免"调不出"。

---

## [1.59.93] - 2026-08-24

### 修复

- **「空格打开 AI」仍失效**：`KEY_DOWN_COMMAND` 路由对单独的空格键在该编辑器里不可靠；改为 **`document` 捕获阶段**监听 `keydown`（先于事件到达编辑器），且仅当目标在编辑器根元素内、且当前为**空行**时才拦截并打开 AI。保留临时诊断 `[ShuyoNote-debug] space in editor; blank=…`，用于确认触发路径与空行判定是否命中。

---

## [1.59.92] - 2026-08-24

### 修复

- **「空格打开 AI」失效**：`AiSpaceTriggerPlugin` 之前加 `e.isComposing` 拦截空格——中文输入法（拼音/搜狗）激活时，即使空行按空格也可能被判为组合中（`isComposing`），导致触发被跳过。移除该拦截：改用「**空行判定**（该块无文字）作为唯一安全闸」——空行按空格才打开 AI（此时并无文字可被 IME 上屏，不会打断输入）；有文字的行（含打了一半的拼音候选）绝不触发，正常打字不受影响。

---

## [1.59.91] - 2026-08-24

### 修改

- **去掉空白页噪音日志**：页面内容为空（正常新建的空白页）不再打印 `[ShuyoNote] 页面无 content_json(空内容)。`；仅当内容确实无法解析时才输出诊断（`页面内容不可用…`），空白页静默按空编辑器处理。

---

## [1.59.90] - 2026-08-24

### 修改

- **去掉「✦ 用 AI 起草」按钮**：内联 AI 起草改为仅由**空块按空格**触发（`AiSpaceTriggerPlugin`，与占位文案一致），移除常驻的「用 AI 起草」胶囊入口及其样式；并让 `aiBarOpen` 在编辑器卸载（切页）时自动复位，避免起草条残留在新页。

---

## [1.59.89] - 2026-08-24

### 修改

- **新建页面默认名称「新页面」**：无标题创建页面时，默认标题由「未命名」改为「新页面」；web 平台 `web.ts` 与桌面后端 `commands.rs` 同步（文件夹/数据库仍为「新建文件夹/新建数据库」）。`scripts/smoke-web.mjs` 196→**197 全绿**（新增默认标题断言）。

---

## [1.59.88] - 2026-08-24

### 新增

- **编辑器占位文案 + 「空格打开 AI」触发**：正文占位符改为「输入 '/' 选择，按 '空格' 打开 AI...」；新增 `AiSpaceTriggerPlugin`——在**空块**上按空格即打开内联 AI 起草条（`e.isComposing` 时忽略，避免打断中文输入法确认；仅在空段落触发，不影响正常打字），并聚焦起草条输入框。

---

## [1.59.87] - 2026-08-24

### 新增

- **内联 AI 起草（M18 最小闭环）**：页面向导新增「✦ 用 AI 起草」入口 → 唤起内联起草条（输入 + 模型 + 「用 AI 起草」模板下拉：文章大纲/内容简介/社交媒体帖子/电子邮件/广告文案/短篇故事）→ 发送后流式写入**高亮待定草案卡**（含「已深度思考」块 + 「AI 正在创作···」状态 + Esc 停止）→ 动作：**完成**（插入正文并自动保存）/ **续写** / **重新生成** / **关闭**（丢弃）。复用 `runAiLoop` 底座，写操作先落「待定草案」、点「完成」才落库。
- 新增 `src/lib/ai/inlineDraft.ts`（模板 + 运行/校验助手）、`src/components/InlineAiDraftBar.tsx` 及相关 CSS。
- `scripts/smoke-web.mjs` 保持 **196 全绿**；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.86] - 2026-08-24

### 新增

- **`docs/roadmap.md` 补 M18 里程碑**：新增「内联 AI 起草」里程碑（含 M18.1 内联起草条+模板下拉 / M18.2 流式写入+待定块高亮 / M18.3 生成后动作菜单 / M18.4 安全与验收，标注「规划，建议」），并在「下一阶段优先级」「竞品差距跟踪」各加一行，与 M17 薄 Agent 底座衔接。

---

## [1.59.85] - 2026-08-24

### 新增

- **落地「嵌入式 vs 侧边栏 AI 助手」职责划分**：在 [docs/plans/2026-08-24-inline-ai-draft-plan.md](docs/plans/2026-08-24-inline-ai-draft-plan.md) 新增「职责划分」章节（职责矩阵 / 边界规则 / 快速判断），明确两者共用薄 Agent 核心、但内联＝就地写、侧边栏＝全局问/做；`docs/README.md` 方案索引同步更新。

---

## [1.59.84] - 2026-08-24

### 新增

- **文档体系落地「内联 AI 起草」方案**：新增 [docs/plans/2026-08-24-inline-ai-draft-plan.md](docs/plans/2026-08-24-inline-ai-draft-plan.md) —— 把 AI 从「右侧聊天面板 + 二段确认」扩展为「内嵌文档流 + 流式写入 + 高亮待定块 + 动作菜单/快捷键」（对标 wolai/FlowUs/Notion AI），并给出 ShuyoNote 的安全折中（写操作先落「预览高亮待定块」、点「完成」才落库、不丢确认红线）；已登记进 `docs/README.md` 方案索引。

---

## [1.59.83] - 2026-08-24

### 修改

- **页面标题左对齐**：给 `.title-input` 显式加 `text-align: left`，确保页面标题始终靠左（与 wolai / FlowUs 对齐）。

---

## [1.59.82] - 2026-08-24

### 新增

- **落地文档体系**：新增 [docs/development.md](docs/development.md)（开发指南：技术栈与目录、运行、测试与验证权威循环、**版本号提升规则**、CHANGELOG 与文档约定、常见坑），根目录新增 `CONTRIBUTING.md` 作为贡献入口；`docs/README.md` 索引补充「目录结构」树与「工程开发」导航/章节，并把版本引用同步到 v1.59.82。

---

## [1.59.81] - 2026-08-24

### 修复

- **彻底修复 AI 写入产生空白页（根因）**：定位到 AI 内容生成器 `appendBlocksToJson`/`pageJsonFromText` 产出的 Lexical 文档，其 `root` 节点**缺少 `type:"root"`**（只有 `children`）。Lexical 解析要求 `root` 节点带 `type:"root"`，否则抛 `parseEditorState: type "undefined" + not found` → 整页回退空白。已修复：
  - `safeRoot`（`src/lib/ai/lexical.ts`）给 `root` 节点的类型加 `type:"root"` 与 `version`；
  - `pageJsonFromText` 的空文档默认值补上 `"type":"root","version":1`；
  - `lexicalStateValid`（`src/lib/lexicalValidate.ts`）在解析前**规范化 root**（缺失则补 `type:"root"`/`version`），让已存库的旧坏文档也能自动恢复，而非空白。
- `scripts/smoke-web.mjs` 195→**196 全绿**（新增：root 缺 `type:"root"` 自愈用例）；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.80] - 2026-08-24

### 修复

- **空白页定位到具体坏节点**：上次确认解析错误是 `type "undefined"`，但可见片段是合法段落——坏节点在被截断的更后面。现增加「扫描坏节点」诊断：整页/逐块均失败时，会在 Console 打印 `| offending node: …`（该节点 JSON 片段，含缺失/未注册 `type`），并放宽 content_json 片段到 600 字，便于一眼锁定罪魁节点。
- `scripts/smoke-web.mjs` 保持 **195 全绿**；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.79] - 2026-08-24

### 修改

- **目录面板默认关闭**：此前右侧「目录」抽屉默认展开（`toc: true`），进入应用即占据右侧空间。现改为默认关闭（`toc: false`），需要时点右缘 ☰ 按钮打开。

---

## [1.59.78] - 2026-08-24

### 修复

- **空白页定位到解析原因**：上次诊断确认该页 `content_json` 是「正常段落 + 文字」，但整页/逐块预解析都为空（此前错误被 `onError` 静默吞掉）。现将 Lexical 的预解析错误记录下来，并在「空白页」诊断里一并打印 `parse error: …`，用于精确判断是哪种 Lexical 解析异常导致回退为空。
- `scripts/smoke-web.mjs` 保持 **195 全绿**；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.77] - 2026-08-24

### 修复

- **空白页诊断**：页面内容为空或被判为不可用时，会在 Console 打印 `[ShuyoNote] 页面内容不可用/无 content_json/逐块兜底失败…`（含 content_json 长度与前 300 字片段），用于精确定位「该页确实没有保存内容」还是「内容被判定为损坏」。
- `scripts/smoke-web.mjs` 保持 **195 全绿**；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.76] - 2026-08-24

### 修复

- **彻底消除 Console 的 `type "undefined"` 报错（静默预解析）**：此前 `probeEditor` 未配置 `onError`，Lexical 在预解析碰到坏节点时会内部捕获并把错误路由到默认的 `console.error`（DevTools 显示为 `Error: parseEditorState: type "undefined" + not found`），导致每次打开损坏页都刷 Console。现给探针编辑器配置 `onError: () => {}`，预解析完全静默，不再刷 Console。
- **坏节点位置不止 `children`，还可能是 `$slots`**：Lexical 0.49 的 shadow-root 槽帧把节点放在节点的 `$slots` 对象里，之前净化器只遍历 `children`，会漏掉这类坏节点。现同时净化 `$slots`（缺 `type` / 未注册类型一并剔除）。
- **好内容按块兜底保留**：整页预解析若仍失败（个别块坏到净化器无法识别），会**逐顶层块**单独预解析，保留能解析的好块、丢弃坏块，页面不再整页空白。
- `scripts/smoke-web.mjs` 194→**195 全绿**（新增：`$slots` 坏节点剔除用例）；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.75] - 2026-08-24

### 新增

- **思考过程实时流式显示**：推理型模型（`deepseek-v4-flash` 等）的 `reasoning_content` 现在**边想边显示**到「已深度思考」块，而不是等整段思考结束才整个出现。为此把思考增量从 transport → host → store 一路透传（`onThinking`），并调整面板渲染：内容尚未产出时「思考」块也先展示，且随流式内容自动滚动到底部。

### 修改

- `llm.ts` 新增 `onThinking` 回调，流式读取 `reasoning_content` 时实时回调；`host`/`store` 逐层透传；面板运行中即显示思考块并自动滚到底。
- `scripts/smoke-web.mjs` 193→**194 全绿**（新增：`onThinking` 实时收到思考增量用例）；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.74] - 2026-08-24

### 修复

- **彻底移除 `type "undefined"` 报错并保留好内容**：此前净化器只拒绝「`type` 缺失」的节点，却放过了「`type` 为字符串 `"undefined"`」或其它**未注册类型**的节点——Lexical 无法解析它们，抛出 `type "undefined" + not found`（只降级为空、不崩，但会刷 Console 且丢失相邻好内容）。现净化器：① 丢弃 `type` 为字面 `"undefined"`/`"null"` 的节点；② 传入编辑器已知节点类型集合时，丢弃任何**不在注册表内**的 `type`。坏块被剔除、好内容保留，不再崩、Console 不再刷错误。
- **Editor.tsx** 依据 `EDITOR_NODES`（并补充 root/paragraph/text/linebreak/tab 等核心类型）构建允许类型集合，传给净化器。
- `scripts/smoke-web.mjs` 191→**193 全绿**（新增：字面 `"undefined"` 剔除、未注册类型剔除两个用例）；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.73] - 2026-08-24

### 修复

- **推理型模型（如 deepseek-v4-flash）「只思考不回答」**：根因是请求把 `max_tokens` 上限设为 **512**，而推理模型的 `reasoning_content` 会先消耗大量 token，导致在产出最终 `content` 前就被截断（`finish_reason=length`）——界面只见思考、无回答、也无报错。现将默认最大输出提升到 **8192**，给「思考 + 回答/工具调用」留足空间。
- **截断可识别**：当流在作答前以 `finish_reason=length` 结束，提示「模型输出达到长度上限（max_tokens）时被截断…」，而不是笼统的「未返回内容」。
- `scripts/smoke-web.mjs` 189→**191 全绿**（新增：`finish_reason=length` 截断报错用例）；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.72] - 2026-08-24

### 修复

- **AI 无回应时给出可视化诊断**：若模型端点返回了内容但无法被解析、或返回错误/空完成体，现在把**原始响应体**打印到 Console（`[ShuyoNote] AI 未返回内容，原始响应：…`），并在错误提示中带出**响应片段**——不再是无声空白，可直接判断是「工具定义不被支持 / 空 content / 错误对象」中的哪种。
- **流式不再无限挂起**：流读取增加 90 秒空闲超时；超时给出「AI 响应超时」提示并复位，避免一直卡在「停止」状态。
- `scripts/smoke-web.mjs` 保持 **189 全绿**；`tsc`/`vite build`/`cargo check` 均通过。

---

## [1.59.71] - 2026-08-24

### 修复

- **AI 助手「发送后无回应」**：Web 端直接 fetch 云端模型时，若端点忽略 `stream:true`、返回普通 JSON 完成体（或裸 NDJSON / 不带 `data:` 前缀的流），旧解析器只认 SSE `data:` 帧 → 内容为空 → 界面只见用户气泡、无 LLM 回应、也无报错。现改为**容错解析**：`extractFromJson` 同时读取增量 delta 与一条完整 message 的 `content`/`reasoning_content`/`tool_calls`；`readBodyStream` 处理末尾不带换行的单条 JSON，并识别 HTTP 200 但含 `error` 字段的返回（转为可读报错，不再是静默空白）。
- **空回应不再静默**：`run` 即便成功、若无回复且无待确认草稿，会提示「模型没有返回内容…」（据此可到设置里「测试连接」）。
- `scripts/smoke-web.mjs` 187→**189 全绿**（新增：非 SSE JSON 完成体、裸 NDJSON 帧两个用例）。

---

## [1.59.70] - 2026-08-24

### 修复

- **损坏页不再整页空白（自愈式解析）**：此前 `lexicalStateValid` 只要发现任一带缺失 `type` 的坏节点就拒绝**整篇**内容，使得一个「多数字段有效、仅个别块损坏」的页面打开为空白。现改为**净化**：递归遍历所有 `children`，只丢弃不带非空字符串 `type` 的元素，其余有效块全部保留并正常渲染；仅当无一可用、JSON 不可解析或无 `root` 时才回退空态。图片行 `items` 等非 `children` 数据数组不受影响。
- **可诊断**：页面内容被拒时打印 `[ShuyoNote] rejected content_json…` 标记与原始 JSON；应用启动时打印 `[ShuyoNote] bootstrap v…`，便于确认浏览器实际运行的构建版本。
- `scripts/smoke-web.mjs` 186→**187 全绿**（新增：净化「混入坏节点的文档保留好内容」、丢弃坏文本节点但保留父块两个用例）。

---

## [1.59.69] - 2026-08-24

### 修复

- **彻底拦截 `type "undefined"` 错误**：此前 `lexicalStateValid` 用「节点特征启发式」，漏掉「无 type 且无任何特征键」的坏对象，探针仍会解析它并让 Lexical 打 `type "undefined"` 日志。现改为**严格规则**：`root.children` 及其所有嵌套 `children` 的**每个元素必须是带字符串 type 的节点**（`validateNodes`），否则整页回退空态；探针不再跑到坏文档（不崩、也不再刷错误日志）。图片行 `items` 等非 `children` 数据数组不受影响。
- `scripts/smoke-web.mjs` 185→**186 全绿**（新增：拒绝「通用对象子节点」用例）。

---

## [1.59.68] - 2026-08-24

### 修复

- **AI 确认后无反应（追加到当前页）**：确认草稿后 `updateCurrent` 改了 `current.content_json`，但 Lexical 编辑器有自身状态、`initialConfig` 是空 deps 的 `useMemo`，不会重解析——当前页看不到追加内容。现给 notes store 加 `reloadTick`，编辑器 key 改为 `${pageId}:${reloadTick}`；AI 确认追加到当前页时 `bumpReload()`，强制编辑器重载并展示追加内容（正常手动编辑不会触发，不丢光标/撤销）。
- `tsc`/`vite build`/`cargo check` 均过；`scripts/smoke-web.mjs` 185 全绿。

---

## [1.59.67] - 2026-08-24

### 修复

- **点击回收站图标没反应**：回收站按钮在侧边栏最底部，`usePopover` 恒把弹层开在按钮**下方**（`rect.bottom+6`）→ 弹层落到视口外，看似无反应。现 `usePopover` 在按钮贴近视口底部时改为**向上弹**（`bottom` 锚定）；回收站弹层改为同时接受 `top`/`bottom`。

---

## [1.59.66] - 2026-08-24

### 优化

- **浏览器标签/窗口标题带版本号**：web 版运行后标签显示「ShuyoNote 数友笔记 · v{version}」（`main.tsx` 从 `package.json` 读版本设置 `document.title`，与桌面窗标题一致）；静态 `<title>` 改为「ShuyoNote 数友笔记」。

---

## [1.59.65] - 2026-08-24

### 修复

- **web 版刷新后删除失效**：`bootSpaces` 启动时总是用「空间快照」`store.restore()` 覆盖 live store，而页面增删改**不回写快照**（只在切空间/建空间/导入/恢复时写），导致刷新后从过期快照恢复、删除的页面/文件夹又出现。现改为：启动时若 **live store 已有数据**（IndexedDB 里就是最近一次活动空间的最新数据，删除已生效），则**保留它并刷新该空间快照**，不再用过期的 spaceStore 快照覆盖；仅当 live store 为空时才从快照恢复/播种。

---

## [1.59.64] - 2026-08-24

### 修复

- **消除控制台 `type "undefined"` 噪音**：崩溃（`editor state is empty`）在上一版已由 `state.isEmpty()` 兜底；本版再**在探针解析的极短窗口内静音 `console.error`**（Lexical 对坏节点是 console.error 而非抛异常），`finally` 恢复，彻底移除这条用户可见的错误日志。编辑器对坏页显示空页、无报错。

---

## [1.59.63] - 2026-08-24

### 修复

- **编辑器崩溃（根因确认）**：堆栈显示错误从**探针编辑器** `parseEditorState` 抛出——Lexical 解析到损坏节点时**不抛异常而是吞掉错误、打 log 并返回空 EditorState**；我把这个空状态又交给了真实 LexicalComposer，导致 `setEditorState: editor state is empty` 崩溃。现：
  - `Editor.parseEditorState` 在探针解析后**检查 `state.isEmpty()`**，空结果视为解析失败 → 返回 `null`，让 LexicalComposer 用安全的空编辑器态；
  - `lexicalValidate.treeValid` 增加**每个 `children` 元素必须带字符串 `type`**（children 必为节点；图片行 `items` 非 children 不受影响），在交给探针前就拒绝坏文档，避免 Lexical 的 `type "undefined"` 内部日志。
- `scripts/smoke-web.mjs` 185 全绿。

---

## [1.59.62] - 2026-08-24

### 修复

- **编辑器崩溃（根治方案）**：不再只靠启发式校验，改用**探针编辑器**——`Editor.tsx` 用与真实编辑相同的节点注册表 `createEditor` 建一个临时 editor，在把 `content_json` 交给 LexicalComposer 前**先 `probeEditor.parseEditorState` 试读一次**；任何解析异常（含 `type "undefined"`）都被捕获并**回退为空态**，绝不让真实编辑器崩。
- `parseEditorState` 现返回 `EditorState | null`；`lexicalStateValid` 保留为快速预检。

---

## [1.59.61] - 2026-08-24

### 修复

- **编辑器崩溃（二次）**：上一版防御校验只递归 `children`，漏掉**非 children 位置**的缺 `type` 节点，且会误拒图片行等「无 type 的纯数据项」。现改为**启发式校验**（`src/lib/lexicalValidate.ts`）：只把「有节点特征（version/children/text/format…）却无 `type`」的对象判为损坏并回退空态，纯数据项（如图片行 `items`）放行；`lexicalStateValid` 替换原校验。
- `scripts/smoke-web.mjs` 179→**183 项全绿**（新增：接受合法/图片行、拒绝缺 type 节点、拒绝空根）。

---

## [1.59.60] - 2026-08-24

### 修复

- **AI 窗口拖拽把手未对准边缘**：原先 hover 用 `outline` 环绕整条 8px 区域，视觉上不贴边。改为**左缘 1px 高亮线 + 居中小握把**（`::before`/`::after`），紧贴面板左缘（即内容分界线），拖拽更直观。

---

## [1.59.59] - 2026-08-24

### 修复

- **编辑器崩溃「parseEditorState: type "undefined"」**：某页面 `content_json` 里若含**缺 `type` 字段的节点**，Lexical 解析时 type 为 undefined 会直接崩溃（连带 `setEditorState: editor state is empty`）。`Editor.tsx` 的 `parseEditorState` 现**递归校验节点树**，遇到这类损坏节点即回退为空态而非崩溃。
- **AI 写页加固**：`create_page` 空内容也产出合法 `{"root":{"children":[]}}`（`tools.ts` `pageJsonFromText` / `apply.ts`），不再写入空字符串，避免潜在空态异常。

---

## [1.59.58] - 2026-08-24

### 新增

- **AI 助手窗口可拖拽调宽**：右抽屉左缘新增拖动条（`col-resize`），拖拽在 300–640px 间实时调整宽度；宽度存为 CSS 变量 `--ai-w` 并持久化到 localStorage（`shuyonote.ai.panelWidth`），内容让位 `.main` 同步跟随。

---

## [1.59.57] - 2026-08-24

### 新增

- **对话式界面（对齐 Wolai）**：AI 面板改为**聊天气泡**——`history` 里的用户/助手消息渲染成气泡（用户右侧 accent 底 / 助手左侧卡片），并支持流式中的实时用户/助手气泡。
- **「已深度思考」可折叠块**：采集模型推理（`reasoning_content`，非流式 + Web/桌面流式），在最新助手气泡下用 `<details>` 折叠展示。
- `llm.ts` 增加 `thinking`（Ollama `/api/chat`、OpenAI 兼容的 `message/delta.reasoning_content`）；`host.ts` 把 `thinking` 透出；`store` 记录 `thinking` 与流式中的 `currentPrompt`。
- `scripts/smoke-web.mjs` 178→**179 项全绿**（新增：流式采集 `reasoning_content`）。

---

## [1.59.56] - 2026-08-24

### 新增/样式

- **AI 助手面板对齐 Wolai 内容型布局**：头部改为「标题 + 副标题（基于当前空间你所有有权限的页面进行回答）」+ 设置/关闭；全宽欢迎卡；**编号建议卡（1./2./3.）+ 换一批**；底部「＋ 新会话 + 模型」栏；输入框右侧改为**发送图标**（运行中变停止图标）。
- 移除底部重复模型名（已移至脚栏）、废弃的 `.ai-chip`/`.ai-empty` 样式、右键悬浮 Sparkle/目录按钮。
- `tsc`/`vite build`/`cargo check` 均过；`scripts/smoke-web.mjs` 178 全绿。

---

## [1.59.55] - 2026-08-24

### 优化

- **AI 助手底部更紧凑**：删除底部右下角的模型名（顶部标题栏已显示），只留「＋ 新会话」；收紧输入区与底部内边距。

---

## [1.59.54] - 2026-08-24

### 优化

- **移除旧的目录悬浮按钮**：删除 `TableOfContents` 里右缘的「📑」`toc-toggle` 按钮及其样式；目录开关统一由右缘竖排图标栏的「☰」承担，避免重复入口。

---

## [1.59.53] - 2026-08-24

### 新增

- **右缘竖排图标栏（对齐 Wolai 启动入口）**：新增 `RightRail`，在窗口右缘一条竖排图标栏（AI / 目录），点击即在右侧抽屉间互斥切换；**移除了原右下角悬浮 Sparkle 按钮**（由右栏承担 AI 启动）。未启用时点栏上 AI 仍可进入设置。

---

## [1.59.52] - 2026-08-24

### 样式

- **目录当前节改为填充式高亮（对齐 Wolai）**：active 标题由「细彩条 + 淡底」改为**accent 填充 pill（白字）**，当前节更醒目；目录默认打开并让内容左移，紧贴内容右侧（Wolai 的右侧大纲栏形态）。

---

## [1.59.51] - 2026-08-24

### 新增/样式

- **右侧抽屉互斥（对齐 Wolai 单右栏）**：新增 `src/store/rightPanel.ts` 统一协调「AI 助手」与「目录」两个右侧抽屉——开 AI 自动关目录、开目录自动关 AI，避免叠放；所有 AI 入口（新建页引导/侧边栏/命令面板/悬浮钮）改走 `rightPanel.openAi`。
- **内容让位**：AI 面板打开时给 `.main` 加 `is-ai-open` 预留 380px 右侧空间（内容左移而非被覆盖，Wolai 风格）；目录沿用 `is-toc-open` 预留 280px。
- 目录样式保持 GitHub 式（当前节高亮彩条），与 Wolai 大纲一致。
- `tsc`/`vite build`/`cargo check` 均过；`scripts/smoke-web.mjs` 178 全绿。

---

## [1.59.50] - 2026-08-24

### 新增/样式

- **AI 助手重构为右侧停靠抽屉**（对齐 FlowUs/Wolai）：由右下角悬浮改为**右侧滑入抽屉**（复用 `.toc-panel` 模式），与文档并排、不遮挡正文。
- **上下文相关的一键操作**：快捷建议随「当前是否打开页面」变化（有页：总结当前页/列提纲/今日待办/校对…；无页：新建周计划/会议纪要/整理笔记…），并带**「换一批」**轮换。
- **欢迎语**：空态显示「Hi，我是 ShuyoNote 的 AI 助手…」卡片。
- **模型标签 + 新会话**：面板头部与底部显示当前模型（`config.model`）；底部提供**「＋ 新会话」**（清空历史开始新对话）。
- 输入框占位改为「问我你的问题…」；空态由居中小字改为建议列表 + 欢迎卡。
- `tsc`/`vite build`/`cargo check` 均过；`scripts/smoke-web.mjs` 178 全绿。

---

## [1.59.49] - 2026-08-24

### 修复

- **流式时写操作能真正产出草稿**：此前流式请求**未把 `tools` 传给模型、也未捕获流式响应里的 `tool_calls`**，导致模型只能用文字“叙述”要建页/追加，而无草稿可确认（表现像“卡死/没干活”）。现：
  - `llm.ts` 流式请求带上 `tools`，并从 NDJSON/SSE 流里**累计捕获 `tool_calls`**（Ollama 整段 / OpenAI 按增量索引拼装），流式路径返回 `nativeToolCalls`。
  - 桌面端 `ai_complete_stream` 同样传 `tools`、捕获 `tool_calls`，并在 `done` 事件里带回。
  - `createBackendStreamingTransport` 从 `done` 事件的 `toolCalls` 还原原生工具调用。
  - `scripts/smoke-web.mjs` 176→**178 项全绿**（新增：流式捕获原生 tool_call、流式写操作产出草稿）。

---

## [1.59.48] - 2026-08-24

### 新增

- **桌面端流式输出（后端事件总线）**：新增 `ai_complete_stream` Rust 命令（`reqwest` 以 `stream:true` 拉取，逐 token 通过 `app.emit("ai-stream:{runId}", {delta}/{done})` 推回）；前端新增 `createBackendStreamingTransport`（订阅事件并累积增量）。桌面端云/本地 LLM 现在也逐字显示，不再回退非流式。
- `store` 以 `IS_WEB` 分流：Web 用直接 fetch 流式，桌面用后端事件总线流式；两者都用 `onDelta` 节流实时更新回复卡。
- `cargo check` 编译 v1.59.48；`smoke-web` 176 全绿（Web 流式累积已覆盖，桌面事件总线为运行时验证）。

---

## [1.59.47] - 2026-08-24

### 新增

- **流式输出（Web）**：纯 HTTP 传输在收到 `onDelta` 回调时改走 `stream:true` 逐 token 解析——Ollama 用 NDJSON、OpenAI 兼容用 SSE；store 在 **Web 平台**用直接 fetch 流式并节流实时更新回复卡，桌面端维持后端非流式（绕过 CORS）。工具循环照常执行，每步模型输出皆可流式显示。
- `host.ts` 透传 `onDelta` 到传输层；store 以 `IS_WEB` 区分流式/非流式。
- `scripts/smoke-web.mjs` 174→**176 项全绿**（新增：NDJSON/SSE 流式累积）。

---

## [1.59.46] - 2026-08-24

### 新增/优化

- **停止/取消**：请求进行中「发送」变为「停止」按钮；`store` 用 `runSeq` 使过期结果/异常被丢弃，跨平台无需后端改动。
- **工具调用透明化**：`runAiLoop` 收集 `activity`（如「搜索『…』」「读取页面«…»」「新建页面『…』」），在回复卡下方以标签显示模型调用了哪些工具。
- **草稿预览**：`create_page`/`append_block` 草稿卡片展开预览将写入的标题/正文/追加文本（`src/lib/ai/preview.ts`），确认前可见。
- **会话持久化**：`history` 存入 localStorage（`shuyonote.ai.history`），刷新后保留多轮上下文。
- `scripts/smoke-web.mjs` 170→**174 项全绿**（新增：create_page activity、草稿预览三态）。

---

## [1.59.45] - 2026-08-24

### 新增

- **AI 回复 Markdown 渲染**：`src/lib/markdown.ts`（纯 `parseMarkdown`/`parseInline`）+ `src/components/Markdown.tsx`。支持标题/加粗/斜体/行内代码/链接/有序无序列表/引用/围栏代码/分隔线；**XSS 安全**——不输出原始 HTML、链接仅允许 http/https。回复卡改为渲染后的富文本。
- **多轮对话上下文**：`store/ai.ts` 维护限长 `history`（最近 8 轮），`runAiLoop` 接受 history 种子；追问（如「再详细点」）会带上之前对话，不再每次从头。回复卡「清空」即开新对话。
- `scripts/smoke-web.mjs` 161→**170 项全绿**（新增：Markdown 各级结构 + javascript: 链接被拒 + HTML 按纯文本处理）。

---

## [1.59.44] - 2026-08-24

### 样式

- **AI 助手面板视觉打磨**：空白态改为 Sparkle 图标 + 文案 + 快捷指令 chips（总结当前页/新建周计划/补充提纲/今日待办，点击直发）；输入框更圆润聚焦高亮，发送按钮改圆角药丸并对齐底部，面板整体更协调。

---

## [1.59.43] - 2026-08-24

### 优化

- **AI 助手标题栏更紧凑**：头部 padding 12×14→7×10、图标 17→15px、标题 14→13px、齿轮/关闭按钮 26→22px，栏高于更矮。

---

## [1.59.42] - 2026-08-24

### 优化

- **AI 助手头部更紧凑**：「设置」由大文本按钮改为小齿轮图标按钮（26px，含 tooltip「AI 设置」），配置完成后不常用的设置入口不再占位；未启用时仍由正文的「打开设置并启用」突出引导。

---

## [1.59.41] - 2026-08-24

### 优化

- **模型候选下拉**：AI 设置里「测试连接」成功后，把探测到的模型写入 `<datalist>`，用户可直接从候选中选模型，避免手打错名称。
- 修复云厂商（如 DeepSeek V4 网关）返回 400「不支持的模型名」时用户无从得知正确名称的问题：该类错误现在会把服务端提示（含支持的模型名列表）显示在助手面板与测试提示里。

---

## [1.59.40] - 2026-08-24

### 新增

- **云 LLM 后端代理（绕过 CORS）**：前端直连 DeepSeek/OpenAI 等会被浏览器/WebView2 以 CORS 拦截，此前云服务「没生效」。现按用户选择改为**受限后端代理**：
  - `src-tauri/src/ai.rs` 新增 `ai_complete`（`reqwest` 转发 `/api/chat` 或 `/v1/chat/completions`，解析 `content`/`tool_calls`）与 `ai_probe`（`/api/tags` 或 `/v1/models` 探测）。
  - `api.ts` 新增 `api.aiComplete` / `api.aiProbe`；桌面端走 Rust（无 CORS），Web 端 web handler 复用纯 HTTP 逻辑（本地 Ollama 可用，云受 CORS 限制——为已接受取舍）。
  - `src/lib/ai/transport.ts` 新增 `createApiTransport` / `probeApi`；store 发送与「测试连接」改走 `api.*`。
  - `llm.ts` 保留纯 HTTP 实现（供 web handler + 测试），`parseToolArgs` 导出。
  - `scripts/smoke-web.mjs` 159→**161 项全绿**（新增：web 平台 `ai_complete`/`ai_probe` 端到端）。

---

## [1.59.39] - 2026-08-24

### 新增

- **支持 OpenAI 兼容服务（DeepSeek / OpenAI 等）**：之前只实现了 Ollama 协议（`/api/chat`），用户填 DeepSeek 这类 OpenAI 兼容地址时「没生效」。现在：
  - `llm.ts` 新增 `createOpenAICompatTransport`（`POST {base}/v1/chat/completions`，Bearer 鉴权，解析 `choices[0].message` 与 `tool_calls`）与 `testOpenAICompatConnection`（`GET /v1/models`）。
  - 设置面板新增**服务商**选择（`Ollama 本地` / `OpenAI 兼容`）与 **API Key** 字段；默认模型与地址随服务商联动（OpenAI 兼容默认 `deepseek-chat` / `https://api.deepseek.com`）。
  - `store/ai.ts` 配置新增 `provider`/`apiKey`；`run`/「测试连接」按服务商路由（`createProviderTransport` / `testProviderConnection`）。
  - 鉴权失败（401/403）提示检查 API Key；`tool_calls` 的 `arguments` 兼容「对象」与「JSON 字符串」两种形态。
  - `scripts/smoke-web.mjs` 155→**159 项全绿**（新增：OpenAI 兼容探测 / 错 Key 鉴权失败 / OpenAI 兼容传输往返 / `createProviderTransport` 路由）。

---

## [1.59.38] - 2026-08-24

### 优化

- **AI 设置「测试连接」**：设置面板新增「测试连接」按钮，调用 `/api/tags` 检测本地 Ollama 是否可达、列出已安装模型，并提示当前模型是否可用——直接对症「设置了却像没生效」（多为服务未运行 / 地址错误 / 模型名不符）。
- **更可读的连接报错**：`llm.ts` 区分「服务未启动 / 地址错」（提示 `ollama serve`）与「CORS 被拦」（提示 `OLLAMA_ORIGINS=*`），不再抛笼统的 `Failed to fetch`。
- `scripts/smoke-web.mjs` 153→**155 项全绿**（新增：`testOllamaConnection` 对本地 HTTP 服务端到端往返 + 模型列表识别；`createOllamaTransport` 往返返回 assistant 内容）；改用 `process.exitCode` 退出，避免 Windows libuv 断言。

---

## [1.59.37] - 2026-08-24

### 修复

- **AI 设置可发现性**：之前 `AiAssistantPanel` 在 `config.enabled=false`（默认关）时直接不渲染，且设置对话框只能从面板头部的「设置」进入——新用户因此**无法打开设置去启用 AI**。现在右下角 Sparkle 悬浮按钮**始终可见**；面板在未启用时显示提示卡片并带「打开设置并启用」按钮，输入框/发送随之禁用。

---

## [1.59.36] - 2026-08-24

### 新增

- **薄 Agent 接口（M17，前端实现）**：按 `docs/plans/2026-08-24-thin-agent-interface-implementation-plan.md` 落地一个**最小暴露面**的 AI 助手。
  - `src/lib/ai/`：`types.ts`（AI 工具/消息契约）、`lexical.ts`（纯文本→Lexical JSON 助手）、`tools.ts`（**7 个白名单工具**：search_pages / read_page / read_block / get_backlinks / list_files / create_page / append_block）、`llm.ts`（可 mock 的 Ollama 传输 + 工具调用解析）、`host.ts`（受限宿主循环：读工具直接执行，写工具只产出**草稿**，绝不提交）、`apply.ts`（在用户确认后把草稿落到语义命令层）。
  - `src/store/ai.ts`：启用/禁用开关 + 本地模型端点配置（默认**关闭**，默认 Ollama `http://localhost:11434`）、运行状态与会话草稿。
  - `src/components/AiAssistantPanel.tsx` + `AiSettingsDialog.tsx`：右下角助手面板（输入框 + 回复 + 「由 AI 生成，仅供参考」+ 待确认操作列表）与设置对话框。
  - 入口按 `config.enabled` 显隐：新建页引导「用 AI 开始创作」、侧边栏「AI 助手」、命令面板 `ai.open`（`registry.ts` 新增带 `when` 门的命令）。
  - **安全红线**：无 shell / 任意文件读写 / 默认联网；`create_page`/`append_block` 均为草稿，需用户确认后才 `create_page`/`save_page`；全部复用既有语义命令，**未新增任何后端命令**（append 通过前端对 `save_page` 的包装实现）。
  - `scripts/smoke-web.mjs` 142→**153 项全绿**（新增：工具调用解析 / Lexical 追加与文本抽取 / `runAiLoop` 写路径只产草稿且不触达后端）。

---

### 优化

- **静默 Rust 编译警告**：`plugins.rs` 的 `thread_local!` 上误用 rustdoc 注释 + `Manifest.author` 未读字段——改为普通注释 + `#[allow(dead_code)]`，`cargo check` 干净。
- **文档同步**：`docs/roadmap.md` 把 M16.6 / M16.7 / M16.8（web 能力补齐 / 体验优化 / 数据安全）从「规划」追记为 **✅ 已实现**（对应 v1.59.24–30），并追加闭环：孤儿附件清理 / 跨空间复制 / `get_attachment` / 回收站恢复（v1.59.32–34）。

---

## [1.59.34] - 2026-08-24

### 修复

- **`get_attachment` 返回真实元数据**（web）：之前返回 null。现在按 id 读取附件行并从 blob store 解析显示地址；`list_page_attachments` 的路径改用惰性 `blobUrl`（而非 base64 data-URL，大媒体更省内存）。
- **回收站恢复走通**：删除页面后其附件（按 `page_id` 保留）随页面 `restore_page` 重新出现，`get_attachment` 恢复后仍可解析。
- `scripts/smoke-web.mjs` 139→**142 项全绿**（新增：get_attachment 元数据 / 恢复后附件重现 / 恢复后仍可解析）。

---

## [1.59.33] - 2026-08-24

### 修复

- **跨工作空间复制页面**（web）：`copy_page_to_workspace` 之前空操作。现在实现：从当前空间读取目标页面**子树**（BFS 收集），按新 id 重写，连同 page_props/page_tags/attachments 一起写入目标空间的快照（同空间则直接写入当前库）；附件字节保持全局内容寻址共享。返回新根 id。
- `scripts/smoke-web.mjs` 136→**139 项全绿**（新增：跨空间复制返回新 id / 目标空间出现副本 / 副本保留内容）。

---

## [1.59.32] - 2026-08-24

### 修复

- **清理孤立附件真正生效**（web）：`cleanup_orphan_attachments` 之前返回 0（空桩）。现在计算附件表引用的 hash 集合，删除 blob store 中**无任何行引用**的字节（内容寻址零引用规则）；`cleanup_temp_files` 浏览器无临时目录仍返回 0。
- `scripts/smoke-web.mjs` 133→**136 项全绿**（新增：孤儿清理返回计数 / 引用字节不删 / 再次清理）。

---

## [1.59.31] - 2026-08-24

### 修复

- **文件夹折叠时附件不折叠**：侧边栏 `TreeFiles`（文件夹内附件列表）之前**不受 `expanded` 控制**，文件夹折叠了附件仍显示。改为 `isFolder && expanded` 才渲染，与子页面一起折叠/展开。

---

## [1.59.30] - 2026-08-24

### 优化

- **自动化测试补强**（P1-4）：把拖拽排序的纯函数 `computeReorder` 抽到 `src/lib/treeReorder.ts`（无 React/DOM 依赖），并导出 `tokenize` 供测试；`scripts/smoke-web.mjs` 新增纯逻辑单测（inside 嵌套 / before-after 同级取中 / 拒绝自移动 / CJK+英文 tokenize）。129→**133 项全绿**。

---

## [1.59.29] - 2026-08-24

### 修复

- **写库失败不再静默丢数据**（P1-3）：`sqliteStore.persist()` 之前 `adapter.save` 失败是 fire-and-forget 静默。现在持久化失败会**保留内存状态**（不阻断 CRUD），并通过 `onPersistError` 回调 + `persist-error` 事件暴露给 UI，可提示"有未保存改动"，避免崩溃/吞错。
- `scripts/smoke-web.mjs` 126→**129 项全绿**（新增：persist 失败时内存写入成功 / 内存行可读 / onPersistError 被触发）。

---

## [1.59.28] - 2026-08-24

### 优化

- **大媒体内存保护**（P1-2）：web 端文件选择/上传增加**单文件 50MB 上限**，超限跳过并提示改用桌面版，避免超大文件缓冲进内存导致 OOM/卡死；媒体节点仍用 `MediaResolver` 按需从 blob store 取字节生成 Blob URL（不 base64 内嵌）。

---

## [1.59.27] - 2026-08-24

### 优化

- **侧边栏拖拽：自动展开 / 自动滚动**（P1-1）：拖动时停在某文件夹的 before/inside 区约 0.45s 自动展开它；拖到树容器顶部/底部时自动滚动；沿用粘性目标不闪断。

---

## [1.59.26] - 2026-08-24

### 优化

- **全文搜索（相关度排序）**（P0-3）：`search` 之前用 `LIKE` 匹配、按更新时间倒序，无相关度。改为 **token 化 + 相关度打分**：把查询拆成 ASCII 词 + CJK bigram/整串，对每页按「标题 TF（权重高）+ 正文 TF + 整词覆盖率 + 时间衰减」打分排序；并返回**围绕首个命中的片段**。同时把搜索限定在当前工作空间。`search` 对中英文都能按相关度命中。
- `scripts/smoke-web.mjs` 124→**126 项全绿**（新增：更高词频的页排前 / 片段锚定命中词）。

---

## [1.59.25] - 2026-08-24

### 优化

- **存储统计精确化**（P0-2）：`storage_stats` 之前 `db_bytes`/`attachment_bytes`/`trash_bytes`/`version_bytes` 全为 0，存储面板显示不准。修复：`db_bytes` 取实时快照长度；`attachment_bytes` 按附件行引用的 hash 累加 blob-store 实际字节（跨空间共享字节不重复计）；`trash_bytes`/`version_bytes` 按对应表的内容长度累加。
- `scripts/smoke-web.mjs` 123→**124 项全绿**（新增：storage_stats 真实 `db_bytes > 0`）。

---

## [1.59.24] - 2026-08-24

### 修复

- **附件移动/批量删除/恢复真正生效**（P0-1）：web 端 `move_attachment`/`remove_attachments`/`restore_attachment` 之前是空桩/占位，文件管理器里"移动 / 批量删除 / 从回收站恢复附件"点了没反应。修复：
  - `move_attachment`：校验目标容器存在 → `UPDATE attachments SET page_id`。
  - `remove_attachment`/`remove_attachments`：删行 + **仅当无其它行引用同一 hash 时**才删 blob 字节（内容寻址零引用规则，与桌面一致）。
  - `restore_attachment`：把历史版本克隆为新行（新 id、共享字节）放入目标容器。
  - `blobStore` 补 `delete`。
- `scripts/smoke-web.mjs` 117→**123 项全绿**（新增：移动归属 / 克隆恢复 / 批量删除计数与行删除 / 单个删除）。

---

## [1.59.23] - 2026-08-24

### 优化

- **侧边栏拖动体验大幅提升**：
  - **拖拽幽灵**：拖动时显示一个**跟随光标的浮层**（节点名 + 类型图标），清楚看到正在拖什么。
  - **源节点高亮**：被拖的行变暗 + 虚线框 + `grabbing` 光标，与目标行高亮区分开。
  - **落点不闪断**：指针移到行之间/空白处时**粘住上一个目标**（`lastOverRef`），不再高亮一闪一灭、也不至于松手丢到空白。
- `scripts/smoke-web.mjs` 仍 **117 项全绿**；`vite build` 通过。

---

## [1.59.22] - 2026-08-24

### 修复

- **桌面版侧边栏节点无法拖动**：Tauri v2 默认开启 `dragDropEnabled`，会**禁用 WebView 的 HTML5 拖拽**，所以可拖节点在浏览器能拖、在桌面 app 里拖不动。修复：把侧边栏树拖动改为**指针事件拖动**（mousedown → move 达阈值 → 命中目标行计算落点 → mouseup 执行 move），不依赖 HTML5 DataTransfer，桌面/浏览器一致，也不与 OS 文件拖放（dragDropEnabled）冲突。
  - 新增 `store/treeDrag.ts` 共享拖动状态；`PageTree` 统一协调 mousedown/mousemove/mouseup，命中行 `data-node-id` 计算 before/after/inside 三区；完成拖动后抑制紧跟的 click 以免误打开节点。
  - 提取 `computeReorder`（inside=子页面 / before/after=同级排序），与多选批量移动共用同一落点计算。
- `scripts/smoke-web.mjs` 仍 **117 项全绿**；`vite build` 通过。

---

## [1.59.21] - 2026-08-24

### 修复

- **桌面端全库恢复后空间名称不对**：桌面 `export_backup` 只快照空间 DB（`spaces/<id>.db`），**不含** meta.db；而前端空间名读自 `meta.workspaces`。所以恢复全库后 `meta.workspaces.name` 还是恢复前的旧名，侧边栏显示错误。修复：`import_backup` 在恢复数据库后，从**恢复的空间 DB 的 `workspaces` 行**读取空间名，并同步到 `meta.workspaces`（active 空间），侧边栏空间名随之正确。
- Rust 端：`backup.rs` 的 `import_backup` 增加 name 同步；`cargo check` 通过。

---

## [1.59.20] - 2026-08-24

### 修复

- **全库恢复后空间名称不对**：`import_backup`（覆盖全库）之前只 `restore` 数据库，但没有同步多空间 catalog——恢复后 `spaceStore` 仍保留恢复前的空间元数据与 active id，而 live 库里的 `workspaces` 行（来自备份）可能 id 不同，导致侧边栏空间名回到"我的工作空间"/"默认空间"，如备份里空间名不同则显示错误。修复：
  - 新增 `reconcileAfterRestore`：读取恢复后 live 库的 `workspaces` 行（按 `PRAGMA table_info` 动态列，兼容 web/桌面两种 schema），重建 `spaceStore` catalog、把 active id 设为恢复的行、并快照存档。
  - 侧边栏空间名改为**随 active 空间变化自动刷新**（`useEffect` 订阅 `activeSpaceId`），恢复/切换后不再陈旧。
  - BackupButton 恢复后刷新 `useSpaceStore.load()`。
- `scripts/smoke-web.mjs` 115→**117 项全绿**（新增：恢复后 `get_workspace_name` 返回备份的空间名 / `list_workspaces` 返回恢复后的空间列表）。

---

## [1.59.19] - 2026-08-24

### 优化

- **空间导出/导入进度条更可见**：之前进度条渲染在空间切换器弹层内，弹层在异步过程中可能关闭或不在视野内，导致"看不到流式进度"。增加**固定浮层进度条**（`.space-export-overlay`，固定于窗口底部，消息 + 百分比 + 进度条），无论弹层是否打开都始终可见，导出/导入完成后消失。
- 补充冒烟断言：`platform.event.listen("workspace-progress")`（UI 实际使用的订阅路径）在导出期间能收到进度事件。`scripts/smoke-web.mjs` 113→**115 项全绿**。

---

## [1.59.18] - 2026-08-24

### 优化

- **媒体不再内嵌 base64（省内存）**：之前插入图片/视频会在编辑器内容里存 base64 data-URL，大文件显著占用内存、DB 快照也膨胀。改为：
  - 图片/视频节点**改存稳定的内容 `hash`**，渲染时从 blob store（IndexedDB）现取字节 → 创建 **Blob URL**（`MediaResolver` 组件完成，卸载时 `revokeObjectURL`）。省内存且跨刷新存活（桌面端无 blob store 时回落到 `convertFileSrc(path)`）。
  - `save_image`/`import_attachment_files` 的返回 `path` 由 base64 data-URL 改为**惰性 blob URL**（`blobUrl` 助手），一次性预览用，不再展开 base64。
  - `scripts/smoke-web.mjs` 仍 **113 项全绿**（save_image/import 的显示地址断言改为接受 data:/blob:）。

---

## [1.59.17] - 2026-08-24

### 修复

- **web 版插入视频出错（插入后空白/无法播放）**：web 平台 `import_attachment_files` 之前**恒返回 `path: ""`**，所以插入图片/视频时 `convertFileSrc(metas[0].path)` 得到空字符串，视频节点 `src` 为空（上一版只加了占位符防止警告，但视频仍是坏的）。修复：web 端 `import_attachment_files` 返回**自包含的 data-URL 显示地址**（与 `save_image` 一致），插入的图片/视频现在有真实可播放的 `src`。DB 行内 `path` 仍为空以保持轻量，显示时由 `list_page_attachments` 从 blob store 回填。
- `scripts/smoke-web.mjs` 112→**113 项全绿**（新增：import 返回 data-URL 显示地址）。

---

## [1.59.16] - 2026-08-24

### 修复

- **控制台警告：An empty string ("") was passed to the src attribute**：部分图片/视频节点没有 `src` 时仍渲染 `<img src="">`/`<video src="">`，触发 React 警告并可能让浏览器重新拉取整页。修复：
  - `ImageNode`/`ImageRowNode`/`VideoNode`：`src` 为空时不渲染真实节点，改渲染一个 `.editor-image-empty` 占位块（不再产生空 `src`）。
  - 文件管理预览：`preview.path` 为空时不再给 `<img/video/audio/iframe>` 传空 src，改为显示"预览地址不可用"提示。
- `scripts/smoke-web.mjs` 仍 **112 项全绿**；`vite build` 通过。

---

## [1.59.15] - 2026-08-24

### 新增

- **web 版多工作空间并存**（方案 A：空间快照隔离）：
  - **每个空间一份独立 DB 快照**，存于独立 IndexedDB 库 `shuyonote-spaces`（catalog 存空间元数据 + active id，snapshots 存各空间 DB 字节）；切换空间 = 把当前 live 库快照存档、再 restore 目标空间快照。与桌面"每空间一个 DB 文件"模型一致。
  - **工作空间 CRUD 真正可用**：`list_workspaces` 返回全部空间；`create_workspace` 新建空空间并切到它（新建时先快照当前空间，避免丢改动）；`rename_workspace`/`set_workspace_settings` 按 id 更新；`delete_workspace` 清除该空间快照并（若删除的是 active）切到剩余第一个；`set_active_workspace_id` 负责快照/切换。
  - `import_workspace` 改为**新建空间**（不覆盖现有）；`import_backup` 仍是覆盖全库。
  - **隔离**：各空间页面/标签/数据库/附件互不可见（查询按 active 作用域；附件字节 blob store 全局去重共享，归属按空间过滤）。
- 前端空间切换器无需改动（已按 `spaces` 多列表渲染）；`space.ts`/`notes.ts` 由平台层过滤，无需改。
- `scripts/smoke-web.mjs` 101→**112 项全绿**（新增：创建空间并切换 / 空间隔离（新空间页首选项不串）/ 切换回后保留 / 重命名更新 catalog / 删除空间 / 快照切换后改动不丢）。IndexedDB shim 补 `getAll`/`delete` 以支撑 catalog。

---

## [1.59.14] - 2026-08-24

### 新增

- **导入/恢复流式进度条**：
  - **导入备份（覆盖全库）**：web 端 `import_backup` 现在在读取、恢复数据库、逐个恢复附件时都派发 **`backup-progress`** 事件（`phase: "import"`），备份按钮的进度条随附件逐条推进，不再干等。
  - **导入空间包**：`import_workspace` 之前是空桩，现在真正实现——读取 `space-export.zip`（`shuyonote.db` + `workspace.json` + `attachments/<hash>`），恢复数据库、按 `workspace.json` 应用空间名、逐条恢复附件，并派发 **`workspace-progress`**（`phase: "import"`）。
  - **导出备份**：`export_backup` 也改为流式压缩并派发 `backup-progress`（与大空间导出一致）。
  - 空间切换器里的导入按钮现在也有进度条。
- `scripts/smoke-web.mjs` 96→**101 项全绿**（新增：备份导入派发 `backup-progress` / 事件含 phase/done/total；空间导入返回元数据并应用 `workspace.json` 名称 / 派发 `workspace-progress`）。

---

## [1.59.13] - 2026-08-24

### 优化

- **空间导出改为流式压缩**：之前 web 版用 `zipSync` 一次性同步压完所有文件，附件多时末尾会整段卡住主线程。现在改用 fflate 的**流式 `Zip`**，逐文件压缩、文件间让出事件循环，压缩过程实时派发 `workspace-progress`（进度条随每个文件推进，而不只是打包前/后跳两次）。导出大空间时界面不再冻结。
- `scripts/smoke-web.mjs` 保持 **96 项全绿**（流式压缩产物仍能被 `unzipSync` 正确解压并含 db/workspace.json/attachments）。

---

## [1.59.12] - 2026-08-24

### 新增

- **空间导出进度条**：之前「导出当前空间」点击后没有任何反馈，直接等结果（大空间会卡住没提示）。现在：
  - web 端 `export_workspace` 在导出过程中**分阶段派发 `workspace-progress` 事件**（准备 → 打包数据库 → 逐个打包附件 → 写入下载）。
  - web 平台 `event.listen` 现在转发浏览器的 `CustomEvent`，所以**同一套前端监听代码**在 web 和桌面（Tauri 原生事件）都能收到进度。
  - 空间切换器里在「导出当前空间」下新增**进度条**（消息 + 百分比 + 填充条），导出完成后提示大小/附件数。
- `scripts/smoke-web.mjs` 94→**96 项全绿**（新增：导出期间派发 `workspace-progress` 事件 / 事件含 done/total/message）。

---

## [1.59.11] - 2026-08-24

### 修复

- **web 版侧边栏文件夹仍不显示文件名（上一版修复无效）**：问题不止于没读 `page_id` —— web 版 `import_attachment_files` 还做**按 hash 去重跳过插入**：若内容相同的行已存在（例如在补 `page_id` 之前上传过、留下 `page_id = NULL` 的孤儿行），再次上传会命中 `existing` 而**跳过插入**，新的 `page_id` 根本没写进去，文件依旧不出现在文件夹下。修复：**每次都插入新行**（与桌面后端、`save_image` 一致，每行自带 `page_id` 归属；字节仍内容寻址去重写入 blob store）。`scripts/smoke-web.mjs` 92→**94 项全绿**（新增：重复导入同内容仍归属文件夹）。

---

## [1.59.10] - 2026-08-24

### 修复

- **web 版侧边栏文件夹不显示文件名**：`import_attachment_files`（web 处理器）之前**忽略了传入的 `page_id`**，插入 `attachments` 行时没有写归属文件夹，导致 `list_page_attachments(folderId)` 按 `page_id` 过滤后返回空——上传到文件夹里的文件根本不出现在侧边栏/文件管理，看起来就是「文件名不显示」。修复：读取 `a.pageId ?? a.page_id` 并写入行的 `page_id`（与桌面后端一致）。`scripts/smoke-web.mjs` 88→**92 项全绿**（新增：导入保留文件名 / 文件归属文件夹 / 不在其它文件夹下）。

---

## [1.59.9] - 2026-08-24

### 修复

- **web 版空间导出不正确（导出为 0 字节）**：`export_workspace` 之前是个空桩，返回 `size: 0`，所以「空间导出」下载到的是一个空文件。修复：web 端真正打包出**自包含 zip**，与桌面格式一致——
  - `shuyonote.db`（SQLite 快照）+ `workspace.json`（空间元数据）+ `attachments/<hash>`（该空间页面引用的附件字节）。
  - 返回真实的 `size / pages / attachments` 计数，提示不再显示「大小 0.0 KB」。
  - `scripts/smoke-web.mjs` 82→**88 项全绿**（新增：空间导出非零大小 / 页面计数 / 附件计数 / zip 含 db+json+attachments）。

---

## [1.59.8] - 2026-08-24

### 优化

- **侧边栏拖拽排序手感**：拖动节点的落点分区更宽松、更直观——
  - **排序区扩大**：顶/底各约 1/3 为同级前/后插入（之前仅 25% 窄条），中间约 1/3 才作为子页面，重排更容易命中。
  - **更清晰的视觉提示**：before/after 显示**明显的强调色插入线**，inside 显示**外框+↳ 缩进提示**，一眼能看出是排序还是嵌套。
  - 分区阈值提为统一常量（`DROP_BEFORE_MAX` / `DROP_AFTER_MIN`），`onDragOver` 与落点处理共用一份，避免两处不一致。

---

## [1.59.7] - 2026-08-24

### 新增

- **页面拖到另一个页面 → 成为其子页面**：之前拖到普通页面/数据库上只做同级排序（上下半区前/后插）。现在拖到**任意节点**上：
  - **行中间（25%–75%）**：把拖动的页面**嵌套为目标节点的子页面**（文件夹、页面、数据库都行）。
  - **行顶/底窄条**：仍做同级**前/后插入**，不丢失原有的同级重排。
  - 三个落点都有视觉指示（中间高亮 / 顶部横线 / 底部横线）。
- 桌面端 `move_page` 早已有防循环保护（不能移到自身或后代），web 端上一版也已补齐，两端一致。

---

## [1.59.6] - 2026-08-24

### 新增

- **侧边栏节点多选（批量移动 / 批量删除）**：侧边栏原来只有单选（点击即打开）。现在支持 **Ctrl/⌘+点击** 增减选中节点（带 ✓ 标记与高亮），并在树底部弹出**批量操作条**：
  - **移动到…**：把选中的多个节点批量移入任一文件夹或工作空间根目录。
  - **移入回收站**：确认后批量删除选中节点及其子树。
  - **取消**：清除选择。
- **防循环保护**：web 端 `move_page` 现在会拒绝把节点移到其**自身或某个后代**之下（否则批量把文件夹拖进自己的子文件夹会弄坏树）。`scripts/smoke-web.mjs` 80→**82 项全绿**（新增：禁止移入自己后代 / 禁止移到自身）。

---

## [1.59.5] - 2026-08-24

### 修复

- **从模板中心创建页面，页名变成一大串 UUID**：web 端 `save_page` 之前用 `str(args.title ?? p.id)`——编辑器内容自动保存时**不传 `title`**，于是标题被回退成了页面自身的 UUID，模板新建的页面在侧栏显示一长串 ID。修复：改为**只在提供了非空标题时才覆盖标题**，否则保留当前标题（与桌面后端 `title = args.title.unwrap_or(cur_title)` 一致）。
- **模板页命名**：从模板中心创建时，把模板名作为页面标题传入（如「我的个人图书馆」），不再落到「未命名」。
- `scripts/smoke-web.mjs` 78→**80 项全绿**（新增：纯内容保存保留原标题 / 内容仍正常写入）。

---

## [1.59.4] - 2026-08-24

### 修复

- **上传失败：table attachments has no column named path**：web 端 `save_image`/`import_attachment_files`/`attachment_path` 之前用**固定列** `INSERT ... (id, page_id, name, hash, mime, size, path)` / `SELECT path, ...`。但导入桌面版 zip 后，`attachments` 表是**桌面 schema**（`created_at`，**无 `path` 列**），于是报"no column named path"。修复：抽出**schema 感知**的 `insertAttachmentRow`/`attachmentColumns`（读 `PRAGMA table_info(attachments)` 动态拼列）——`path` 存在才写、`created_at` 存在才补值（桌面表 `created_at NOT NULL`），`attachment_path` 改用 `SELECT *` 并在无 `path` 列时回落到 blob store。同库同时兼容 web 简化 schema 与桌面完整 schema。`scripts/smoke-web.mjs` 76→**78 项全绿**（新增：桌面 schema 无 `path` 插入 + web schema 有 `path` 插入）。

---

## [1.59.3] - 2026-08-24

### 修复

- **上传失败：NotFoundError: One of the specified object stores was not found**：`blobStore` 和 `sqliteStore` 都用了 `indexedDB.open("shuyonote", 1)`，但各自想要不同的 object store（`blobs` vs `db`）。先打开的那个完成 v1 升级后，后打开的 `onupgradeneeded` 不再触发，其 object store 从未创建——`blobStore.put` 对不存在的 store 做事务就抛 NotFoundError。修复：`blobStore` 改用**独立数据库名 `shuyonote-blobs`**，与 SQLite 库彻底隔离，避免升级顺序竞争。

---

## [1.59.2] - 2026-08-24

### 修复

- **删除文件夹时里面的页面和文件还在**：
  - **级联软删子内容**：web 版 `delete_page` 之前只软删当前节点。改为**递归收集所有未删后代**（子页面/子文件夹/数据库）逐一软删，`purge_page` 同理**级联物理删除**（含 page_tags/page_props/page_versions）。删除文件夹后，树里不再残留其子页面。
  - **附件归属（`attachments.page_id`）**：web 附件表补 `page_id` 列（含对旧库的 `ALTER TABLE ADD COLUMN` 迁移 + 索引）；`save_image`/`import_attachment_files` 记录归属，`list_page_attachments` 按 `page_id` 过滤——文件管理按文件夹展示附件、不串夹。
  - **`save_image` 始终插一行**：之前按内容 hash 去重跳过插入，导致同内容二次保存丢失 page_id 归属。改为 id-based 恒插入（字节仍内容寻址去重）。
  - 顺带修复 `save_image` 的 `{ args }` 解包 bug（之前读 `a.data` 是 undefined）。
  - `scripts/smoke-web.mjs` 73→**76 项全绿**（新增：delete 级联软删子页面 / 级联入回收站 / 附件按 page_id 过滤）。

---

## [1.59.1] - 2026-08-24

### 修复

- **空间导入失败：NOT NULL constraint failed: workspaces.created_at**：导入桌面版 zip（其 `workspaces` 表含 `created_at NOT NULL`）后，web 端任何命令都会触发 workspace 种子插入——但原插入语句不含 `created_at`，在桌面 schema 上报错。修复：`seedWorkspaceMeta` 改为**读 `PRAGMA table_info(workspaces)` 动态拼列**——`created_at`/`updated_at` 存在才一并插入，兼容 web 简化 schema 与桌面完整 schema。
- `scripts/smoke-web.mjs` 72→**73 项全绿**（新增：桌面 schema（created_at NOT NULL）下 workspace 种子正确包含 created_at）。

---

## [1.59.0] - 2026-08-24

### 新增（Web ↔ 桌面备份互认）

- **Web 版备份改为标准 zip**（与桌面 `export_backup` 结构一致），使 web 与桌面能**手动搬数据互认**：
  - 引入 `fflate`（纯 JS zip，~8KB）。`web.ts` 的 `export_backup` 用 `zipSync` 产出标准 zip：`shuyonote.db`（SQLite 快照）+ `attachments/<hash>`（内容寻址字节）。
  - `import_backup` 用 `unzipSync` 解析 zip：取 `shuyonote.db` 恢复库、`attachments/*` 回填 `blobStore`；并兼容旧的 web 自定义 JSON 容器（回退路径）。
  - 新增 `read_file_bytes` 命令（返回原始字节，供二进制资产读取/测试）。
  - `scripts/smoke-web.mjs` 71→**72 项全绿**（新增：export_backup 产出标准 zip 含 shuyonote.db + attachments/、import_backup 解析恢复）。
- ⚠️ **诚实边界**：web 数据仍存自己的 IndexedDB，与桌面的「**自动互通**」仍需自建 sync-server（此为长期项）。本步只做到「**备份手动互认**」——两边导出/导入同构 zip 即可搬数据。但因桌面库是完整多库 schema、web 是简化库，**跨端导入后表结构差异可能需数据清洗**，实际用桌面 zip 导入 web 前建议先确认。

---

## [1.58.5] - 2026-08-24

### 修复

- **文件管理不能一键多选**：表头「全选」checkbox 之前只作用于 `kind === "file"`（附件）行——因为可见行多为页面/文件夹，`allSelected` 误判为已全选（空数组 `.every()` = true），而 `toggleSelectAll` 又只选文件，所以点全选不生效、表头状态也是错的。修复：
  - `allSelected`/`toggleSelectAll` 作用于**所有可见行**（页面/文件夹/数据库/文件），全选/反选一致。
  - 批量删除(`batchRemove`) 现在同时删除**选中的页面/文件夹/数据库**(`deletePage`) + **文件**(`removeAttachments`)，按钮显示所选总数，确认文案与操作匹配。
  - 表头 title 由「全选/取消全选（文件）」改为「全选/取消全选」。

---

## [1.58.4] - 2026-08-24

### 修复

- **新建页面永远叫「未命名」**：Web 平台 `create_page`/`create_folder`/`create_database` 之前忽略传入的 `title`，固定用「未命名/新建文件夹/新建数据库」。修复：优先用 `args.title`（非空），否则按类型回退默认名——所以文件管理里新建的页面不再全是「未命名」。
- `scripts/smoke-web.mjs` 70→**71 项全绿**（新增：`create_page` 尊重显式标题）。

---

## [1.58.3] - 2026-08-24

### 修复

- **页面不能移动到文件夹**：
  - 前端 `PageTree.handleDrop`：拖到**文件夹**行上时，把页面 `parent_id` 设为该文件夹（移入），而非仅同级重排。
  - **Web 平台 `move_page`/`create_page`/`save_page`/`create_folder`/`create_database` 参数解包 bug**：前端 api 把这些命令的实参包在 `{ args }` 里，但 web handler 直接读 `a.xxx`（读到 undefined）——导致 Web 版移动/新建/保存时 `parent_id`/`title` 等全部失效（也解释了「移到文件夹」在 Web 版无效）。改为 `a.args ?? a` 统一解包。
  - `scripts/smoke-web.mjs` 66→**70 项全绿**（新增：`{ args }` 包裹的真实 api 调用——create_page/save_page/move_page 均正确读参数，move 进文件夹设置 parent_id）。

---

## [1.58.2] - 2026-08-24

### 修复

- **文件选择器 `removeChild` NotFoundError**：`pickBrowserFiles` 的 `cleanup()` 里 `input.remove()` 后又 `document.body.removeChild(input)`——控件已移除后再次 removeChild 抛错（选文件后会崩）。改为只调一次幂等的 `input.remove()`。
- **PWA meta 弃用告警**：`index.html` 补 `mobile-web-app-capable`（`apple-mobile-web-app-capable` 已弃用但仍保留以兼容 iOS）。

---

## [1.58.1] - 2026-08-24

### 修复（Web 平台保存失败）

- **修复「保存失败：Wrong API use : tried to bind a value of an unknown type (undefined)」**：sql.js 在绑定 `undefined` 参数时会抛"unknown type"错误。给 `SqliteStore.run`/`query` 加了**参数归一化**（`undefined → null`），防御所有调用点——凡是命令参数缺省/未传时不再崩。
- `scripts/smoke-web.mjs` 64→**66 项全绿**（新增：`save_page` 容忍 undefined 字段 / undefined 参数不再抛 raw sql 错误）。

---

## [1.58.0] - 2026-08-24

### 文档

- **跨平台方案里程碑落地状态更新**：`docs/roadmap.md` 的 M16 段、`docs/plans/2026-08-24-cross-platform-plan.md` 里程碑、`docs/README.md` 方案索引，从「规划中」如实更新为**实际已落地状态**——M16.0/M16.0b/M16.1a/M16.1b 已完成（浏览器 Web 平台 / 真实 SQLite / 属性数据库 / 版本历史 / 块引用反链 / 文件导入导出 / 整库备份 / 可离线 PWA，`smoke-web.mjs` 64 项全绿），并把 OPFS/wa-sqlite 增量、插件运行时标注为「需真实浏览器验证」或「根本性限制」的长期项。
- **桌面无回归确认**：在引入全部 platform-driver/Web 改动后重新运行桌面 Tauri dev，编译成功、进程运行正常——`index.ts` 按环境自动切 tauri/web，Rust 后端未触碰。

---

## [1.57.0] - 2026-08-24

### 新增（Web 平台备份导出/导入）

- **浏览器版能「整库备份 + 恢复」了**：把全部笔记数据（SQLite 库快照 + 附件字节）打成一个**自包含 JSON 容器**下载，可再导入恢复。
  - `blobStore.entries()`：枚举所有附件字节（hash + bytes，供打包）。
  - `SqliteStore.snapshot()`（`db.export()` 字节）+ `SqliteStore.restore(bytes)`（用备份字节重建数据库句柄并迁移）。
  - `web.ts` 的 **`export_backup`**：打包 `{format:"shuyonote-web-backup",version:1,exported_at,db:base64,attachments:{hash:base64}}`，浏览器里 Blob 下载，并注册进 `fileRegistry`（同会话可读回）；返回 `{path,size}`。**`import_backup`**：读容器 → 校验 format → `store.restore(db)` + 把附件字节回填 blobStore。
  - `scripts/smoke-web.mjs` 61→**64 项全绿**（新增：export_backup 返回 path+size(≈164KB)/构建可解析容器/import_backup 恢复页面数据）。

---

## [1.56.0] - 2026-08-24

### 新增（Web 平台块级引用 / 反链）

- **浏览器版支持「块级引用 + 反链面板」**（对齐桌面，`((id))` 块引用 / `{{id}}` 块嵌入 / `[[标题]]` 页面引用）：
  - `web.ts` 新增解析 `content_json` 的块级辅助（`parseJson`/`rootChildren`/`nodeText`/`collectBlockRefs`/`snippetForBlock`/`blockTextOf`），不用额外表——直接解析序列化 Lexical JSON。
  - 实现命令：
    - **`get_page_blocks`**：解析页面 `content_json` 里带 `blockId` 的顶层块 → `{block_id,text}`。
    - **`resolve_block`**：全局查块 → `BlockInfo`（block_id/page_id/page_title/snippet/content）。
    - **`get_backlinks`**：`[[标题]]` 页面引用 → 引用的来源页（`PageMeta[]`）。
    - **`list_block_backlinks`**：本页块被 `blockref`/`blockembed` 引用的来源块对（`BlockBacklink[]`，含 source/target snippet）。
    - **`search_blocks`**：按块内容搜索 → `SearchBlock[]`（含 block_id/page_id/page_title/snippet）。
  - `scripts/smoke-web.mjs` 56→**61 项全绿**（新增：get_page_blocks 提取块 / resolve_block 返回 BlockInfo / get_backlinks 引 `[[标题]]` / list_block_backlinks 找块引用 / search_blocks 按内容搜块）。

---

## [1.55.0] - 2026-08-24

### 新增（Web 平台文件读写 / 导入导出）

- **浏览器版能「把内容取出来 / 读进来」了**：文件读写、附件导入导出不再空值降级：
  - `web.ts` 新增浏览器文件桥：`fileRegistry`（会话注册表，按文件名映射字节）+ `pickBrowserFiles`（隐藏 `<input type=file>` 选文件，读入内存）+ `downloadBytes`/`downloadText`（Blob 下载，让内容真正离开浏览器）。
  - **`dialog.open`**：浏览器里用文件选择器（支持多选、filters 映射到 `accept`），返回所选文件名作路径；`directory: true` 无浏览器映射 → 返回 null。**`dialog.save`**：返回 `defaultPath` 作为写入目标（浏览器外返回 null）。
  - **`write_text_file`**：把文本按目标文件名 **Blob 下载**出来（内容真正落到用户下载目录），并注册进 `fileRegistry` 供同会话 `read_text_file` 往返。**`read_text_file`**：从注册表按文件名返回内容。
  - **`import_attachment_files`**：把 dialog.open 选中的 File 字节存 `blobStore`（内容寻址）+ 插附件元数据行；**`copy_attachment`**：把附件字节按文件名下载出来。
  - 非浏览器（Node 测试）安全降级：dialog.open/save 返回 null、write_text_file 不触发下载但仍注册、import/read 走注册表不崩。
  - `scripts/smoke-web.mjs` **56 项保持全绿**（dialog 在 Node 安全降级不崩）。

---

## [1.54.0] - 2026-08-24

### 新增（Web 平台版本历史）

- **浏览器版支持「版本历史」**（对齐桌面，恢复误改内容的能力）：
  - `sqliteStore` 加 `page_versions` 表（id/page_id/title/content_json/content_text/created_at + 索引）。
  - `save_page` 在覆盖前调用 `snapshotBeforeSave`——**快照当前内容到版本历史**，**去重连续相同快照** + **每页保留最近 50 版**（对齐 Rust `MAX_VERSIONS_PER_PAGE`）。
  - 实现 `list_versions`（按 page_id 倒序列出，限 100）、`restore_version`（把版本内容写回页面并返回 `PageDetail`，供前端 `updateCurrent`+重开页面）。
  - `cleanup_old_versions(maxKeep)`：删除每页「超过 maxKeep 的旧版本」，返回释放数量；`storage_stats` 的 `version_count` 改为真实 `page_versions` 计数。
  - `scripts/smoke-web.mjs` 50→**56 项全绿**（新增：list_versions 返回快照 / save_page 触发快照 / restore_version 返回 PageDetail / cleanup_old_versions 释放计数 / 上限回收 / storage_stats 版本计数）。

---

## [1.53.0] - 2026-08-24

### 新增（Web 平台属性 / 数据库透镜）

- **浏览器版支持「数据库=透镜」**：把 Web 平台从「只有 pages/tags/搜索」补全到**属性 + 数据库视图**：
  - 新增支撑表：`attr_defs`（id/name/type/options）、`page_props`（page_id/attr_id/value，可多值）、`database_columns`（db 页 × 属性列）、`db_views`；`pages` 表加 `db_rule` 列（含对旧库的 `ALTER TABLE ADD COLUMN` 安全迁移）。
  - `web.ts` 实现命令：
    - **属性**：`list_attr_defs`/`create_attr`（重名校验 + select 选项）/`update_attr`/`delete_attr`（级联清 page_props/database_columns）/`get_page_props`（含 tag 类型视图）/`set_page_prop`（upsert）/`remove_page_prop`。
    - **数据库**：`get_db_columns`/`add_db_column`/`remove_db_column`/`query_database`（收集页 + 属性列值 + tag 列视图 + **db_rule 会员规则过滤**）/`list_db_views`/`save_db_view`/`delete_db_view`/`set_db_rule`（JSON 校验）/`get_db_rule`。
    - **看板 / 引用**：`board_data`（按标签分组）/`board_by_attr`（select 选项分组 + 「未设置」列）/`move_card`（清页面旧标签 + 赋目标标签）/`resolve_refs`（`p:<id>` → `⇄ 标题`）。
  - 删除了 search 块里遗留的空 `resolve_refs`（与新实现冲突）。
  - `scripts/smoke-web.mjs` 37→**50 项全绿**（新增：create_attr/设属性/属性列表/建库/加列/query_database 行含值 + 规则过滤/看板分组/保存与列出视图/get+set_db_rule/ref 解析/move_card 换标签）。

---

## [1.52.0] - 2026-08-24

### 新增（Web 平台 PWA / 离线安装）

- **可安装离线 PWA**：把浏览器版变成可安装、可离线的本地 app：
  - `public/manifest.webmanifest`：`name`/`short_name`/`start_url`/`scope`/`display:standalone`/`orientation`/`theme_color`/`background_color`/`categories` + SVG 图标（普通 + maskable）。
  - `public/icons/icon.svg`：单色圆角方块 + 白页 + 内容线条的图标（与 anti-slop 一致）。
  - `public/sw.js`：Service Worker——install 预缓存应用壳（`/`、manifest、icon）、activate 清理旧缓存、fetch 策略：导航 = 网络优先回退缓存壳、静态资源 = 缓存优先 + 网络回填、跨域透传。
  - `index.html`：注入 `manifest` link、`theme-color`、apple-touch icon、`apple-mobile-web-app-*` meta、`lang="zh-CN"`、标题 `ShuyoNote`。
  - `main.tsx`：**仅 production**（`import.meta.env.PROD`）注册 `navigator.serviceWorker.register("/sw.js")`（dev 下跳过，避免与 Vite dev/HMR 缓存冲突）。
  - 关键点：笔记数据在 IndexedDB（SQLite via sql.js），不在 HTTP 缓存，与 SW 缓存不冲突——离线打开仍能读/写本机数据。
  - 已验证：`dist/` 正确产出 manifest/sw/icon；dev server 以正确 content-type（`application/manifest+json` / `text/javascript` / `image/svg+xml`）serve；manifest 是合法 JSON（name/display:standalone/start_url/icons/theme 均正确）；SW `node --check` 通过；`dist/index.html` manifest/theme-color/apple-touch 注入正确。

---

## [1.51.0] - 2026-08-24

### 新增（Web 平台数据安全）

- **持久化存储（`navigator.storage.persist()`）**：请求浏览器把本 Origin 标记为持久化，避免磁盘紧张时自动清理数据库导致笔记丢失（对治 IndexedDB best-effort 淘汰风险）：
  - `web.ts` 新增 `request_persistent_storage` 命令：调用 `storage.persisted()` → `persist()` → `estimate()`，返回 `{ persisted, persistedBefore, quota, usage, supported }`；模块加载时自动请求一次（fire-and-forget）。
  - `api.requestPersistentStorage()` 暴露给前端；`StoragePanel`（▦ 存储面板）新增**持久化状态行**——「已启用/未启用 + 用量/配额」，并提供「启用持久化」按钮（按钮点击 = 用户手势，满足 Chrome 等要求 persist() 需用户交互的限制；自动请求可能被拒，按钮可补上）。
  - `scripts/smoke-web.mjs` 36→**37 项全绿**（新增 persist 返回安全对象的断言；Node 无 navigator → `supported:false` 安全降级）。

---

## [1.50.0] - 2026-08-24

### 优化（Web 平台存储结构修正）

- **图片字节不再造入库（M16.1 结构修正）**：把 Web 平台的附件字节从「base64 塞进 SQLite」改为**独立二进制 blob 存储**，库只存元数据 + 内容寻址 hash：
  - 新增 `src/lib/platform/blobStore.ts`：IndexedDB 按 `hash`（**内容寻址**）存图片/视频/音频原始字节，附 SHA-256 摘要（不可用时 FNV-1a 回退）；同内容去重。
  - `web.ts` 的 `save_image`：字节存 `blobStore`（hash = `contentHash(bytes)`，不再是随机 uid），SQLite `attachments` 只插 `id/name/hash/mime/size`（`path` 留空）；返回 `AttachmentMeta.path` = **data URL**（供 `<img>` 立即且跨重载显示）。
  - `attachment_path(hash)` / `list_page_attachments`：从 `blobStore` 读字节 → 还原可显示 data URL。
  - **效果**：SQLite 库体积不再随图片增长；每次写入不再重导大量 base64。字节存 IndexedDB blob（真实浏览器），与桌面「字节落盘、库只引用」模型对齐。
  - `scripts/smoke-web.mjs` 32→**36 项全绿**（新增 `save_image` 返回内容 hash / `path` 为 data URL / `attachment_path` 从 blob 还原 / `list_page_attachments` 含显示 path，附件用 IndexedDB shim）。

---

## [1.49.0] - 2026-08-24

### 重构（M16.1 第一步）

- **Web 平台改用真实 SQLite（WASM）**：把浏览器版从「localStorage JSON mock」升级为**真正的 SQLite 数据库**，核心笔记 CRUD 跑真实 SQL：
  - 新增 `src/lib/platform/sqliteStore.ts`：基于 `sql.js`（WASM SQLite）的异步存储封装——`SqliteStore`（`run`/`query`），浏览器用 **IndexedDB** 持久化整库（`db.export()`），并带 `setWasmUrl`/`setWasmBytesProvider`/`setDefaultAdapter` 可注入点（供测试用 fs/内存适配器）。**首次加载后即开即用**，schema 含 workspaces/pages/tags/page_tags/attachments。
  - 新增 `src/lib/platform/sqljs-types.ts`：为 sql.js（无类型）补最小类型声明。
  - `web.ts` 的 `executor.invoke` 核心命令改为操作真实 SQL：pages CRUD、软删/回收站/恢复、tags 关联、按标签过滤、搜索（`LIKE`）、工作空间设置、关系图节点、图片附件；其余命令仍安全降级空值（同步/加密/插件/数据库透镜等 Tauri 专属能力）。
  - 种子：欢迎页 + 快速上手 + 「入门」标签（首次打开即演示）。
  - **wasm 加载修正**：sql.js 浏览器构建默认的 `locateFile`/`fetch` 在 Vite 模块图里会拿到 HTML，改为**自行 fetch wasm 字节并以 `wasmBinary` 传入**（含 `\0asm` 魔数校验），生产构建正确产出 `sql-wasm-browser-*.js`。
  - IndexedDB 增加**超时回退**（受限/无痕环境优雅降级为内存库，绝不阻塞）。
  - `scripts/smoke-web.mjs` 在 Node 下用 `createWebPlatform()` + fs 适配器跑真实 SQLite，**32 项断言全绿**（新增软删→回收站→恢复、跨实例持久化；sql.js 在 Node 一并验证）。

---

## [1.48.0] - 2026-08-24

### 优化（Web 平台体验完整化）

- **浏览器 Web 平台核心能力补齐**：`src/lib/platform/web.ts` 的 mock 后端从「空值降级」升级为「核心交互真实可用」：
  - **标签系统**：`add_tag`/`remove_tag`/`page_tags`/`pages_by_tag` 真实关联——标签栏显示、按标签过滤、标签页计数、删除标签级联清关联。
  - **搜索**：`search`/`search_blocks` 按标题+正文命中，返回真实页面结果（FTS-lite）。
  - **工作空间设置**：`rename_workspace`/`set_workspace_settings`（主题/图标）持久化到 localStorage。
  - **内置模板**：`list_templates` 返回「会议纪要 / 读书笔记」两个演示模板，模板中心不再空白。
  - **关系图 / 左列数据**：`get_graph` 返回真实页面节点；`list_workspaces` 返回主题/图标/排序。
- 种子数据增强（欢迎页 + 快速上手 + 「入门」标签），首次打开即可看到完整演示。
- `scripts/smoke-web.mjs` 断言从 22 项扩展到 **30 项**（新增标签关联/按标签过滤/搜索/工作空间设置/模板/图中节点等）；全部通过。
- 已在 Edge 无头浏览器验证：app 渲染出两个种子页 + 编辑器 contenteditable。

---

## [1.47.0] - 2026-08-24

### 新增

- **浏览器 Web 平台（M16.0b）**：`pnpm dev:web` 让 ShuyoNote 在**纯浏览器**（无需 Tauri/Rust 后端）跑起来：
  - 新增 `src/lib/platform/web.ts`（`createWebPlatform`）：`executor.invoke` 用 **localStorage 持久化的 mock 后端**——核心笔记 CRUD（list/create/get/save/delete/move/page、workspaces、tags、search、templates、graph、attachments、sync/encryption）真实可用，其余命令**返回安全空值、绝不抛错**（UI 优雅降级）；dialog/opener/event/asset/webview 用浏览器原生驱动（`openUrl`→`window.open`、`convertFileSrc`→透传、event→EventTarget、drag-drop→no-op）。
  - `src/lib/platform/index.ts` 按环境**自动选择** `tauriPlatform`/`webPlatform`（探测 `window.__TAURI_INTERNALS__`），现有 Tauri 桌面行为不变。
  - 新增 `dev:web` 脚本（`vite --config vite.web.config.ts`，独立 5173 端口）。
  - **已在 Edge 无头浏览器验证**：app 真实挂载、渲染出种子页「欢迎页」并进入 Lexical 编辑器；`scripts/smoke-web.mjs` 22 项断言通过。

---

## [1.46.0] - 2026-08-24

### 重构

- **M16.0 存储/能力 driver 抽象（零行为变化）**：把全部 `@tauri-apps/*` 原生调用收敛到一个平台层，为「Web/ArkWeb/安卓/iOS 换壳」打地基（见[跨平台适配方案](docs/plans/2026-08-24-cross-platform-plan.md)）：
  - 新增 `src/lib/platform/`：`types.ts`（`Executor`/`DialogDriver`/`OpenerDriver`/`EventDriver`/`AssetDriver`/`WebviewDriver` 接口）、`tauri.ts`（**唯一**保留 `@tauri-apps/*` import 的模块）、`index.ts`（`platform` 聚合 + `setPlatform` 换壳入口）。
  - `api.ts` 的 ~60 个 `invoke` 命令改走 `platform.executor`，对外公开 API 不变。
  - 12+ 组件的内联 `@tauri-apps/*` 调用（dialog/open·save、opener/openPath·openUrl·revealItemInDir、event/listen、asset/convertFileSrc、webview/onDragDropEvent）改为消费 `platform` 驱动。
  - `tsc` 无错 + Vite 生产构建通过；现有桌面功能行为不变。

---

## [1.45.0] - 2026-08-22

### 优化

- **网址书签卡片编辑与交互完善**：
  - 卡片内嵌「✎ 编辑」按钮改为**悬停显示**（`opacity: 0 → 1`，`focus-within` 也显示），不再常驻遮挡，视觉更干净
  - 点击「✎」改用**全局 `inputDialog`** 输入新网址——避开 Lexical 装饰器组件重渲染导致按钮点击失效的问题，一次点击即可打开编辑框
  - 编辑框支持回车提交 / Esc 取消 / 自动聚焦
  - 修复「闪动」：元数据（标题/摘要/站点/预览图）直接**写入节点持久化**，重载不再重复抓取闪跳
  - 修复「不能打开」：改由 Tauri `openUrl` 打开外部链接（WebView 内禁 `window.open`）
  - 修复 `Cannot assign to read only property '__title'`：改用 `node.replace($createWebBookmarkNode(...))` 整体替换，不再写冻结字段
  - 卡片根节点与编辑按钮加 `onMouseDown` 阻止默认行为，避免 Lexical 抢走点击
- **直接输入网址后回车转换**：光标停在「只含一个 URL 的文本块」时按回车，自动转换成网址书签卡片（与粘贴转换一致）；气泡里也支持回车=转换 / Esc=关闭

### 变更

- `BookmarkPastePlugin` 新增 `KEY_DOWN_COMMAND` 处理：检测单个纯 URL 块并回车书签化
- 后端 25 项单测通过

---

## [1.44.0] - 2026-08-22

### 新增

- **文件管理视图一键多选 + 批量删除**：
  - 表头 checkbox 一键全选/取消全选（文件行）
  - 勾选多个文件后，工具栏「删除所选 (n)」按钮批量移除
  - 删除前有二次确认，并明确提示「移除后不再被任何页面/文件夹引用的文件，其磁盘存储也会被清除」
  - 单个「×」移除文件同样加了二次确认
- 新增后端 `remove_attachments(ids)` 批量命令（复用零引用清理逻辑）

### 变更

- `remove_attachment` 重构为内部复用的 `remove_attachment_inner`，批量命令逐个复用同一「仅当 hash 零引用才删除磁盘字节」规则
- 后端 25 项单测通过

---

## [1.43.0] - 2026-08-22

### 新增

- **网址书签卡片**：把 URL 插入为一张可打开的书签卡片（标题 / 摘要 / 站点名 / 预览图），抓取 Open Graph 元数据
  - `/wzsq`（或 `/bookmark`）斜杠菜单输入网址即插入书签；卡片异步抓取标题/摘要/预览图，点击打开链接
  - **粘贴 URL 转换**：粘贴纯网址时弹出气泡「转换为网址书签 / 保持链接形式」
  - 预览图**复用全局内容寻址附件库**（sha256 去重，可同步/备份），无新增存储
  - 抓取失败优雅降级：仅显示域名标题，不阻塞输入
- 新增后端 `fetch_bookmark_metadata` 命令（reqwest 抓 OG / title / description / site_name / og:image，超时 + 大小限制 + 非 2xx 降级）

### 变更

- 后端测试由 20 增至 **25 项**（新增 bookmark 元数据解析 / 实体解码 / hex / 图片 URL 解析 5 项）
- 新增 `WebBookmarkNode`（DecoratorNode）、`BookmarkPastePlugin`（PASTE_COMMAND 拦截 URL）

### 体验优化

- **数据库视图工具栏**：7 个视图按钮改用统一矢量图标 + 紧凑文字，右侧动作（PDF/视图/规则）视觉分组、右对齐；窄宽度可换行不溢出
- **侧边栏美化**：视图切换改分段控件；搜索框内嵌放大镜 + 胶囊「本空间/全空间」；树行图标统一 SVG（页面灰/文件夹橙/数据库紫）配彩色圆角块
- **视图/规则弹出菜单**：点击背景即可关闭（此前仅 add-col/options/board-group/sort 支持）
- **备份 vs 单空间迁移**文案区分：备份按钮明示「全库/覆盖全库」，空间切换器单独「单空间迁移」分组
- **新建菜单**文件夹描述改为「归类嵌套页面 · 也可存放文件」

---

## [1.42.0] - 2026-08-22

### 变更

- **依赖全面升级**（Rust / 前端均升至 crates.io / npm 最新，并适配破坏性变更）：
  - **后端**：
    - `rusqlite` 0.32 → **0.40.2**（bundled SQLite 升级；`Backup`/`Connection` 适配编译通过）
    - `zip` 2 → **8.6.0**（导出/备份/空间包读写适配）
    - `reqwest` 0.12 → **0.13.4**（`RequestBuilder::query` 移除，改为 URL 内联 query 串）
    - `sha2` 0.10 → **0.11.0**（`Output` 不再实现 `LowerHex`，改用自建 `hex_of` 编码）
    - `uuid` 1.24 → 1.25.0；tauri 2.11.5 / boa_engine 0.21.1 / chacha20poly1305 0.11.0 / argon2 0.5.3 / base64 0.23.1 已是最新
    - **注**：`rand_core` 保持 0.6——crypto 树（chacha20poly1305 0.11 / argon2 0.5）已是最新且锁定 `rand_core 0.6`，单独升 0.10 会引发 `OsRng`/`RngCore` 双版本冲突，故按依赖树正确锁定（非落后）。
  - **前端**：`@tauri-apps/api` 2.11.1 / `@tauri-apps/cli` 2.11.4 / `plugin-opener` 2.5.4 / `react`+`react-dom` 19.2.8 / `zustand` 5.0.15 / `@types/react` 19.2.18 等升至最新。
- 后端 20 项单测、`tsc` 无错、前端构建（156 模块）均通过；应用以新依赖正常启动（meta/default 空间数据完整）。

---

## [1.41.0] - 2026-08-22

### 新增

- **每工作空间独立存储（物理隔离，M15.3–M15.5，里程碑达成）**：
  - **单空间备份/导出（M15.3）**：`export_workspace` 把**当前空间**打包成自包含 zip（空间库快照 + 该空间引用的附件字节 + `workspace.json` 元数据）；`import_workspace` 导入为**新空间**（永不覆盖现有空间），抽取空间库到 `spaces/<id>.db`、附件字节复制进全局内容寻址库、注册 meta.workspaces
  - **跨空间适配（M15.4）**：
    - **全空间搜索跨库合并**：`search(all_spaces)` 遍历各空间库聚合结果（空间名在结果中标注）
    - **跨空间复制跨库**：`copy_page_to_workspace` 打开目标空间库插行（重映射父级 + 复制属性/标签/附件行 + 重建 FTS/块图 + 记录同步 upsert）；附件字节全局共享不重复
    - **空间清理按各自空间**：`purge_deleted_workspaces` 物理删除各软删空间库文件 + 释放跨空间孤儿附件
  - **验收 + 清理（M15.5）**：全功能回归（后端 20 项单测 + `tsc` 无错 + Vite 生产构建 + 应用运行验证）；**归档原单库 `shuyonote.db`** 为 `.archived`（可回滚恢复）
- 后端由 15 项单测增至 **20 项**（新增：空间包解析、跨空间引用哈希、`open_space_conn` 独立读非活动空间、第二空间创建 E2E）；编译 + 测试 + 前端构建通过

### 变更

- `db.rs`：新增 `open_space_conn(space_id)` —— 打开任意空间的独立连接（含 ATTACH meta），供跨空间搜索/复制/清理使用；`migrate(space_id)` 播种各空间自己的 `workspaces` 行
- `storage.rs`：`storage_stats` 的 `db_bytes` 改为统计 `spaces/*.db` 之和（原 `shuyonote.db` 已归档）；`deleted_workspace_count` 改读 `meta.workspaces`；`purge_deleted_workspaces` 重写为物理删除软删空间库
- `workspaces.rs`：`copy_page_to_workspace` 支持**跨空间**（此前仅同空间可用）；去重/清理跨空间复用 `open_space_conn`

### 说明

- **评估未做（可选/环境受限，已在路线图标注）**：M11.3 UI 型插件、M11.4 插件市场/签名（L2/L3 高阶，收益/风险与规模受限）；M6 移动端（缺 iOS/Android 工具链，环境受限）
- **取舍**：附件字节保持**全局内容寻址**（跨空间去重），以「空间级附件子集导出」实现单空间可搬移；E2EE 密钥与同步游标保持每空间

---

## [1.40.0] - 2026-08-22

### 变更

- **每工作空间独立存储（物理隔离，M15.2 命令层改造）**：物理隔离全面落地到命令层
  - **内容命令去掉 `workspace_id` 过滤**（每空间库单空间）：`list_pages` / `query_database` / `get_graph` / `get_backlinks` / `list_tags` / `pages_by_tag` / `board_data` / `list_deleted` / `search` 不再按 workspace 过滤，直接读当前空间库
  - **应用级状态归拢到 `meta`**：`device_id` / `server_url` / `token` 迁移到 `meta.sync_state`（跨空间共享，修复「每空间各自一个 device_id」的同步 bug）；插件启停 `plugin_enabled::{id}` 迁移到 `meta.plugin_state`；`templates` 全面落到 `meta.templates`
  - **同步游标 / E2EE 密钥保持每空间**：`last_pushed_seq` / `last_pulled_seq`、加密密钥（`encryption_*`）仍存于各空间库的 `sync_state`（每库单游标、每空间一钥，符合规划的每空间同步线/加密隔离）
  - **修复 `create_workspace` 的长期 FK bug**：`migrate()` 现在接收 `space_id`，为新建空间库播种**该空间自己的** `workspaces` 行；此前只播种 `'default'`，导致新建空间插入首页页时触发 `pages.workspace_id` 外键错误
  - **修复跨空间复制的静默写错库**：物理隔离期跨空间复制需要跨库 DML（M15.4 实现），现目标空间 ≠ 当前空间时明确报错「将在后续版本支持」，避免把页面写进当前库
- 后端由 15 项单测增至 **17 项**（新增：第二空间创建 + 首页插入 E2E、空间库接受自有 workspace_id 页面）；编译通过

### 说明

- **已知待办**：跨空间搜索聚合 / 跨空间复制（跨库 + 附件拷贝）/ 单空间导出、每空间清理，均为 **M15.3/M15.4**；「全空间搜索」的 `all_spaces` 标志暂按当前空间生效

---

## [1.39.0] - 2026-08-22

### 新增

- **每工作空间独立存储（物理隔离，M15.0 底座）**：把多空间从「单库 + 全局附件（逻辑隔离）」升级为「**每空间独立 SQLite 库**（物理隔离）+ 附件字节保持**全局内容寻址**」的结构
  - `meta.db`（应用级：workspaces / sync_state / templates / plugin_state）+ `spaces/<ws_id>/shuyonote.db`（每空间内容）+ 全局 `attachments/`（附件字节按内容寻址去重；「每空间附件目录」为原始提议，见 [per-workspace-storage-plan](docs/plans/2026-08-22-per-workspace-storage-plan.md) 实现落地说明）
  - `Db.0` 连**当前空间库**，`meta.db` 以 `ATTACH ... AS meta` 挂载——内容命令几乎不变，只把「空间/应用级」查询切到 `meta.*`
  - `active_workspace_id` / `create_workspace` / `set_active_workspace_id` / `delete_workspace` / `list_workspaces` / `rename` / `set_settings` / `get_workspace_name` 全部改为读写 `meta.*`；空间切换/创建/删除时**重开主连接**到目标空间库（`reopen_space`）
  - 旧库按用户要求**清理，不做迁移**：首启新建 `meta.db` + 默认空间库，旧 `shuyonote.db` 不再使用
- 后端 15 项单测、编译通过

### 变更

- `db.rs`：`meta_migrate` + `reopen_space` + `APP_DATA_DIR` 全局 + `init` 建立 meta/每空间库并 ATTACH
- `workspaces.rs`：空间命令切 `meta.*`
- **说明（待 M15.2+）**：内容命令仍保留 `workspace_id` 过滤（每空间库单空间，冗余但可用）；跨空间搜索/复制/单空间导出、`templates`/`sync_state`/`plugin_state` 全面落到 meta、去掉 `workspace_id` 列为后续阶段

---

## [1.38.6] - 2026-08-22

### 变更

- **删除工作空间成功后给 toast 提示**：`已删除工作空间「<名称>」`（删除后立刻反馈，避免误以为没反应）
- 纯前端；tsc + vite build 通过

---

## [1.38.5] - 2026-08-22

### 优化

- **删除/新增/切换/重命名/改设置工作空间不再卡 UI**：把 `list_workspaces` / `get_active_workspace_id` / `set_active_workspace_id` / `delete_workspace` / `create_workspace` / `rename_workspace` / `set_workspace_settings` / `get_workspace_name` 全部改为 **`async` 命令**（跑在 tokio 运行时，离开主线程）
  - 与之前备份「卡死」同类：同步命令在 Tauri 主线程执行，会让 UI 短暂冻结；转 async 后主线程永不阻塞
  - `delete_workspace` 内部改为用同一连接的同步 `active_workspace_id`，避免 async await 与已持有锁的死锁
- 后端 15 项单测、编译通过

---

## [1.38.4] - 2026-08-22

### 优化

- **删除/切换工作空间不再卡 UI**：此前每个页面行都渲染一个 `CopyPageAction` 并**订阅** `spaces/activeId/load`——删除或切换空间时 `spaces` 变化会触发**整棵页面树所有行**同步重渲染，页面越多越卡（大库甚至「卡死」）
  - 修复：`CopyPageAction` 改为**惰性获取**——仅在菜单打开时 `load()` + `listWorkspaces`/`getActiveWorkspaceId`，不再订阅全局空间状态；空间变化不再触发逐行重渲染
- 纯前端；tsc + vite build 通过

---

## [1.38.3] - 2026-08-22

### 变更

- **备份文件名嵌入空间名**：导出备份默认文件名由 `shuyonote-backup-<时间>.zip` 改为 `shuyonote-<空间名>-<时间>.zip`（对空间名做文件名字符清洗 / 空格转连字符 / 截断，含中文），便于按空间区分备份
- 纯前端；`api.getWorkspaceName()` 取当前空间名；tsc + vite build 通过

---

## [1.38.2] - 2026-08-22

### 修复

- **清空回收站仍失败的剩余外键**：除了 `pages.parent_id`，`database_columns.db_page_id` 也引用 `pages(id)`——删除回收站里的**数据库页**时，其列仍引用它 → FK 错误
  - 修复：级联删除新增 `DELETE FROM database_columns WHERE db_page_id = ?1`（`clear_trash` 与 `purge_deleted_workspaces` 均补）
  - 用真实库副本验证：83 个回收站页完整级联删除成功（剩余为在用空间页面）；后端 15 项测试全过（回归测试覆盖「数据库页 + database_columns」场景）

### 变更

- `storage.rs`：两处级联补 `database_columns` 清理
- **文档**：无 roadmap 变化（M14 已达成，bugfix）

---

## [1.38.1] - 2026-08-22

### 修复

- **清空回收站 / 清理软删工作空间的外键错误**：`pages.parent_id` 外键**无 ON DELETE CASCADE**，且应用开了 `foreign_keys=ON`——清空回收站按任意顺序删除页树时，删除父页会因其**仍被回收站内的子页引用**而触发外键约束错误（`清空回收站失败`）
  - 修复：删除前先在事务内**断开页树父子外键链接**（把回收站相关页的 `parent_id` 置 `NULL`），再删除，任意顺序都安全
  - 新增回归测试 `clear_trash_breaks_parent_fk_before_delete`（在开 FK 的库上软删父+子页→断链→删除成功；后端 15 项测试全过）

### 变更

- `storage.rs`：`clear_trash` / `purge_deleted_workspaces` 事务内先断父链再删除
- **文档**：无 roadmap 变化（M14 已达成，bugfix）

---

## [1.38.0] - 2026-08-22

### 新增

- **清理软删工作空间（M14.4 补全）**：「▦ 存储 / 空间管理」面板新增「清理软删工作空间（N）」——`purge_deleted_workspaces` 永久删除所有「已软删工作空间」及其**整棵页面树**
  - 事务内级联删除页面属性/标签/版本/反链/块/附件/FTS 行 + 工作空间行
  - 释放**零引用**附件字节（内容寻址差集）+ 返回「删除 N 个工作空间 / 释放 X」
  - 二次确认（提示先导出/备份）；仅对软删空间生效，不影响在用空间

### 变更

- 后端 `purge_deleted_workspaces`（返回 `{freed, workspaces}`）；前端面板新增对应按钮
- 后端 14 项单测、tsc、vite build 通过
- **文档**：路线图 M14.4 补记「软删工作空间物理清理」已实现

---

## [1.37.0] - 2026-08-22

### 新增

- **空间清理 / 存储管理（M14）**：侧边栏「备份」旁新增「▦ 存储 / 空间管理」面板——展示各分项占用 + 安全清理，遵循「只清真孤儿、零引用才删、可恢复性优先」
  - **M14.1 空间统计**：`storage_stats` → 数据库 / 附件（个数+大小）/ 回收站 / 版本历史 / 软删空间 / 临时文件 各分项（长任务 `spawn_blocking`，UI 不卡）
  - **M14.2 清空回收站**：`clear_trash` 物理删除软删页面树 + 级联属性/标签/版本/反链/块/附件，并释放零引用字节（事务内级联 + 二次确认 + 释放量提示）
  - **M14.3 清理孤立附件**：`cleanup_orphan_attachments` 删除「hash 无任何引用」的磁盘字节（内容寻址差集）
  - **M14.4 清理版本/临时**：`cleanup_old_versions`（每页保留最近 50 份，`ROW_NUMBER` 窗口函数）+ `cleanup_temp_files`（备份/恢复临时目录 + `.part` 上传残留）
  - 所有清理均二次确认 + 返回「释放 X」；前端忙碌态禁用按钮

### 变更

- 新增 `src-tauri/src/storage.rs`（`storage_stats`/`clear_trash`/`cleanup_orphan_attachments`/`cleanup_old_versions`/`cleanup_temp_files`）+ `src/components/StoragePanel.tsx` 面板
- 后端 14 项单测、tsc、vite build 通过
- **文档**：路线图 M14 标记已实现（14.1–14.4）

---

## [1.36.0] - 2026-08-22

### 新增

- **每空间主题色可自定义（M10.3b 收尾）**：空间切换器里每个空间项新增**颜色按钮**（当前色小圆点）——点击展开 8 色调色板，选色即改该空间主题色（`set_workspace_settings`），侧边栏顶部与切换器色点/首字同步更新；当前色高亮、选中态描边。
- 颜色按钮遵循反 AI 味（用色点而非 emoji 图标）；选中色有 `--accent-soft` 描边反馈。

### 变更

- 纯前端；复用上一版 `set_workspace_settings`；tsc + vite build 通过
- **文档**：路线图 M10.3b 补记「每空间颜色可自定义」已完成

---

## [1.35.0] - 2026-08-22

### 新增

- **工作空间增删改补全（M10.2b / M10.3b）**：
  - **种子默认首页**：新建工作空间时自动生成一棵「开始」首页（不再是纯空白），并设为活动空间。
  - **空间主题色**：每个空间分配一个主题色（自动从 8 色调色板按创建顺序取）；侧边栏顶部空间名与切换器里的空间项均以该色高亮（色点 + 首字）。
  - **按 id 重命名**：空间切换器里每个空间项新增「✎ 重命名」→ 行内输入改名（`rename_workspace(id, name)`）；支持改非当前空间；顶部双击空间名仍是重命名当前空间。
  - **删除前导出提醒**：删除工作空间确认弹窗提示「建议先导出/备份」。
  - **空间级设置命令**：`set_workspace_settings(id, theme/icon/sort_order)`；`WorkspaceMeta` 暴露 `theme/icon/sort_order`；空间按 `sort_order` 排序。
  - 后端新增 `set_workspace_settings` 命令；`rename_workspace` 改为按 id；`create_workspace` 种子首页 + 主题 + 排序。

### 变更

- 切到某空间后若改/删非当前空间，不影响当前；`WorkspaceMeta` 与切换器反映主题/排序/重命名。
- 后端 13 项单测通过；tsc + vite build 通过。
- **文档**：路线图 M10.2b/M10.3b 标记已实现主体；CHANGELOG 记录。

---

## [1.34.0] - 2026-08-22

### 优化

- **备份导出 / 恢复不再卡死**：导出与恢复此前是**同步命令**，在 Tauri 主线程上执行，附件越多/越大界面越像冻结；现改为 `async` + `spawn_blocking`，主线程与 UI 保持响应
- **流式文件读写**：附件不再整块 `std::fs::read` 进内存，改用 `std::io::copy` 边读边压缩/解包——大文件不撑爆内存、速度更快
- **实时进度反馈**：后端在导出/导入期间发出 `backup-progress` 事件（阶段/文件数/字节），前端以底部进度条展示（含百分比与阶段提示、无限进度动画），期间按钮置忙、无法重复触发
- 临时快照/解包目录仍做清理；数据库快照与恢复经 rusqlite 在线备份 API（WAL 下保持一致）

### 变更

- `backup.rs`：`export_backup`/`import_backup` 改为 `async`；新增 `BackupProgress` 与 `backup-progress` 事件；`add_dir_to_zip`/`extract_backup` 流式化
- `BackupButton.tsx`：监听进度事件 + 进度条 + 忙碌态
- 后端 13 项单测通过；tsc + vite build 通过
- **文档**：README 不做改动，体验优化见 CHANGELOG

---

## [1.33.1] - 2026-08-22

### 修复

- **数据库查询按工作空间隔离（M10 红线）**：`query_database` 的基础页面查询此前**不带工作空间过滤**，多空间下会串空间——数据库页会显示其他空间的页面。现改为按**数据库页所属工作空间**收窄作用域（`AND workspace_id = ?`），与 `list_pages`/标签/回收站/搜索/关系图/反链 的 M10.3 隔离策略对齐
  - 修复后：只呈现「同工作空间」的页面；规则匹配（`db_rule`）与属性/标签命中均在此基础上进一步过滤，跨空间 id 被自然排除
  - 无前端改动，后端 13 项单测通过

### 变更

- **文档**：路线图 M10.3 补记数据库查询按空间过滤已完成（此前遗漏项）

---

## [1.33.0] - 2026-08-22

### 新增

- **文件历史版本（M12.3b）**：文件管理器对**同名文件**分组——重新上传同名（不同内容）文件时，旧内容按内容寻址保留，作为「历史版本」；文件行新增 「↻ 版本」按钮打开版本弹层
  - 后端 `restore_attachment(target_page_id, source_id)`：把某个历史版本**克隆为最新当前文件**（`INSERT` 新行，同 hash，内容寻址字节共享，不复制字节），并刷新列表
  - 前端 `FileManagerView`：按文件名分组（最新为当前，其余为版本）+ 版本弹层，逐版本显示大小 / hash（`#xxxx`）+「恢复」按钮；当前版本高亮
  - 也适用于页面附件库（附件模型统一）

### 变更

- `api.restoreAttachment`；文件表格改为同名单行 + 版本指示
- 说明：复用的是内容寻址去重（旧 hash 永不因引用而删除），无需新表即得版本能力
- **文档**：路线图 M12.3b 文件版本标记已实现

---

## [1.32.0] - 2026-08-22

### 新增

- **插件可往页面插入内容（M11 L1 增强）**：为受限插件运行时新增 `__insert(text)` 白名单 API——插件在 `run()` 里调用即可把文本插入当前页面
  - 后端 `run_plugin_command` 返回 `{message, insert}`（`PluginRunResult`）；`RunState` 记录 `insert_text`
  - 前端命令面板：运行磁盘插件命令后，若返回 `insert`，在光标处（或页面末尾）插入该文本段落，并聚焦
  - 内置示例插件新增「插入文本」命令演示；新增 Rust 单测 `collect_insert_request_from_plugin`（共 13 项通过）
  - 安全面不变：插件仅能经 `__insert` 生成文本，不经此 API 无法触碰编辑器/写入任意内容

### 变更

- `api.runPluginCommand` 返回对象；`CommandPalette` 接入 `insert`（`$createParagraphNode` + `$createTextNode`）
- **文档**：路线图 M11 补记「插件可插入内容（`__insert`）」已实现

---

## [1.31.0] - 2026-08-22

### 新增

- **导出工作空间为 Markdown（数据可移植性强化）**：命令面板（Ctrl+K）新增「导出工作空间为 Markdown」——选择目录后，把当前工作空间的**所有页面**批量导出为 `.md` 文件（每页一文件，文件名取标题、非法字符清洗、去重）
  - 用 offscreen `createEditor` + `$convertToMarkdownString`（`SHUYONOTE_TRANSFORMERS`）复用与单页一致的 Markdown 保留往返，无需打开页面
  - 文件头部写入注释元信息（title / id），导出后天然可 git / 任意编辑器可读——兑现「数据主权 / 可移植」价值主张（本地优先的最终保障：你的内容永远能离开）

### 变更

- 命令面板「导出」插件新增命令；新增 `src/lib/exportMarkdown.ts`（headless 转换 + 写文件）
- 说明：文件引用卡片等富文本节点在 Markdown 中以纯文本（文件名）兜底；附件字节不随 Markdown 导出（如需完整备份可用整库备份）
- **文档**：路线图补记「Markdown 批量导出（M1 可移植性增强）」已实现

---

## [1.30.0] - 2026-08-22

### 新增

- **数据库页 PDF 导出（M5 后续项）**：数据库页头部新增「⤓ PDF」按钮——把**当前（已筛选/已排序）视图**渲染为 HTML 表格并触发系统打印（另存为 PDF），补齐「数据库页 PDF 为后续项」
  - 抽取 `src/lib/print.ts`（`printHTML` / `printDoc` / `docHtml`）供页面与数据库共用；`EditorToolbar` 改为复用
  - 导出表格含「页面」+ 各列，公式 / 统计（rollup）列按前端计算值展示，ref 列显示目标标题
  - 遵循「视图 = 配置，不是数据」：导出的是视图的当前呈现，不影响底层属性

### 变更

- 数据库（表格视图）适配：导出内容为当前 `rows`（尊重筛选/规则/排序）
- **文档**：路线图 M5 补记「数据库页 PDF」已实现

---

## [1.29.0] - 2026-08-22

### 新增

- **跨空间复制页面（M10.4b）**：把某个页面（及其子页面树）复制到**另一个工作空间**——侧边栏页面行新增「复制到其他工作空间」按钮，弹出目标空间选择器
  - 后端 `copy_page_to_workspace(page_id, target_workspace_id, new_parent_id)`：递归复制子树为**全新页面 id**，重设目标空间与父级；复制页面属性（`page_props`，全局 `attr_defs`）、标签（`page_tags`）、附件行（内容寻址字节共享，去重不复制字节）
  - **块图保持空间内**：保留 blockId，子树内部块引用/嵌入仍解析；引用子树外块的引用在目标空间不解析（符合「块图不跨空间」红线，文档明示）
  - 复制后为新页重建 FTS 索引 + 块图/反链，并记录同步 upsert 以便服务端收敛
  - 前端 `api.copyPageToWorkspace` + 侧边栏「⇄ 复制到…」下拉（自动排除当前空间）

### 变更

- 说明：跨空间复制当前落到目标空间**根目录**（`new_parent_id=null`）；插入指定父级为后续项
- **文档**：路线图 M10.4b 跨空间复制页面标记已实现

---

## [1.28.0] - 2026-08-22

### 新增

- **文件引用到页面（M12.3a）**：页面可通过斜杠菜单 `/文件引用` 插入一个**文件引用卡片**——在正文中直接呈现某个文件（名称 / 大小 / 类型图标），点击即可用系统默认应用打开
  - 「文件是一等公民」：文件既是文件夹/网盘的资产，也可作为可见卡片被页面引用（引用 = 共享同一条附件记录 + 内容寻址，不复制字节）
  - 新增 `AttachmentRefNode`（块级装饰器卡片，serialize 存元数据快照，渲染同步无异步 fetch；monoline SVG 文件图标，不用 emoji）
  - 后端 `get_attachment(id)` 命令解析附件元信息与本地路径；前端 `api.getAttachment`
  - 头部附件库与网盘文件统一走 `import_attachment_files`，内容寻址去重不变

### 变更

- Editor 节点注册、斜杠菜单「媒体」组新增「文件引用」；App.css 增加文件卡片样式
- 说明：文件卡片为富文本节点，Markdown 往返时以纯文本（文件名）兜底
- **文档**：路线图 M12.3 文件引用到页面标记已实现

---

## [1.27.0] - 2026-08-22

### 新增

- **全空间搜索（M10.4a）**：搜索框新增「本空间 / 全空间」切换——跨所有工作空间全文搜索（FTS / LIKE / `prop:` 过滤均适用）
  - 后端 `search` 增加 `all_spaces` 参数：传 `true` 时忽略活动空间过滤，结果按 `workspace_id` 关联显示所属空间名（`SearchResult.space`）
  - 前端 `SearchPanel` 增加空间切换按钮与结果空间徽章；`api.search` 增加 `allSpaces` 参数
  - 默认仍限定当前空间，切换「全空间」后一次检索全部工作空间（多空间隔离仍保留）

### 变更

- `SearchArgs` 增加 `all_spaces`；`SearchResult` 增加可选 `space` 字段（跨空间模式填充）
- 搜索 SQL 按 `all_spaces` 动态拼接：有工作空间过滤时绑定 `(ws, query, limit)`，否则 `(query, limit)`，并用 `params_from_iter` 传递可变长度参数
- **文档**：路线图 M10.4 全空间搜索标记已实现

---

## [1.26.0] - 2026-08-22

### 新增

- **端到端加密 UI + 会话锁定解锁（M2 后续项）**：把 M2 的加密原语从「仅有后端命令」补全为**设置面板可操作**的端到端加密
  - 主题设置弹层新增「端到端加密」区块：开启（输入口令，>8 位）/ 关闭 / 状态徽章（未开启 / 已加密-同步加密 / 已加密-会话已锁定）
  - **口令解锁/锁定**：`lock_encryption` / `unlock_encryption` 命令——锁定后同步被拒（`sync_gate`），须输入口令重新解锁才能继续加密同步；口令经盐值 Argon2id 派生，用校验密文（sentinel）验证，密钥仅存本机，不落盘
  - 同步 `push`/`pull` 在「已加密但会话锁定」时拒绝发送/接收明文（不静默降级）

### 变更

- `encryption_status` 增加 `locked` 字段；`set_encryption` 写入校验密文（`encryption_verify`）
- 新增 Rust 单测：口令校验（verify sentinel）往返 + 锁定门控密钥与同步（12 项全部通过）
- **文档**：路线图 M2 补记「设置面板 UI 与口令解锁/锁定」已实现

---

## [1.25.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.5 跨库统计 rollup 列）**：新增「统计」列类型——数据库表格可**引用另一数据库的行并聚合**
  - 加列时选「统计」并输入 JSON 配置：`{"ref":"专题","db":"项目库","col":"工时","fn":"sum"}`（`ref`=本库指向目标库的引用列名，`db`=目标数据库标题，`col`=目标库被聚合的数字列名，`fn`=count / sum / avg）
  - 目标库中，凡是引用列匹配当前行（`ref` 值包含本行页面 id）的行，按 `fn` 聚合其 `col` 数值，只读展示

### 变更

- 加列对话框支持统计类型与 JSON 配置输入；数据库表格渲染统计列（跨库实时取数）
- 前端只读聚合，不引入 eval；计数 fallback 显示行数，无匹配显 `—`
- **文档**：路线图 M13.5 标记已实现

---

## [1.24.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.4 公式列）**：新增「公式」列类型——数据库表格可添加**计算列**
  - 加列时选「公式」并输入表达式（如 `数量*单价` 或 `总分/人数`），表达式引用同行的其他数字列（按列名）
  - 前端用**受限算术解析器**（`+ - * / ( )` 与数字，不用 `eval`）计算每行值，只读展示；跨行汇总（M4 汇总条）沿用

### 变更

- 加列对话框支持公式类型与公式输入；数据库表格渲染公式列
- **文档**：路线图 M13.4 标记已实现；**M13 数据库=透镜里程碑达成**

---

## [1.23.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.3b ref ↔ 关系图贯通）**：`ref` 类型的属性值（`p:<页面id>`）现在也是**关系图的一条边**——`get_graph` 把 ref 属性值并入页面级边（kind=`ref`），数据库引用与图谱打通

### 变更

- `get_graph` 页面级边纳入 ref 属性引用（去重：已有边时按优先级取 `ref`）
- **文档**：路线图 M13.3 补充「ref→图边」已实现

---

## [1.22.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.3 ref 关联属性）**：`ref` 作为数据库列类型（引用「引用」列）
  - 后端 `resolve_refs`：把 `p:<page_id>` 解析为目标页面标题
  - 数据库表格中 `ref` 列以**可点击链接**展示（显示目标标题，点击跳转打开页面）；失效引用显示「已失效引用」

### 变更

- DatabaseView 支持 `ref` 列类型 + 点击跳转；属性列类型新增「引用」
- **文档**：路线图 M13.3 标记已实现；注：ref 作为**关系图/反链的一条边**（图谱贯通）为后续小项

---

## [1.21.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.2 查询型数据库）**：数据库页可设「成员规则」——按属性值（select/multi/tag 列）自动收页
  - 后端：`pages.db_rule` 列 + `set_db_rule`/`get_db_rule`；`query_database` 应用规则（`{prop:{name,value}` / `tag` 条件，AND 交集），未设规则则视为全部页面（与现状一致）
  - 前端：工具栏「规则 ∿」→ 选属性列 + 匹配值 → 应用/清除；数据库列表按规则过滤

### 变更

- 数据库从「全部页面」支持「按规则自动收页」（查询型/派生数据库）；未设规则行为不变
- **文档**：路线图 M13.2 标记已实现

---

## [1.20.0] - 2026-08-22

### 新增

- **数据库 = 透镜（M13.1 多保存视图）**：数据库页工具栏新增「视图 ▾」——列出已保存视图、点击应用、删除、并可「保存当前视图」
  - 每个保存视图记录 `{view_type, filter, sort, board_group_attr}` 配置（JSON），存于 `db_views` 表
  - 后端 `save_db_view` / `list_db_views` / `delete_db_view`；数据库模板建库后可保存多套视图
- 新增 `db_views` 表 + `DbViewMeta` 模型

### 变更

- DatabaseView 支持多视图保存/切换/删除；视图配置随库持久化
- **文档**：路线图 M13（数据库贯通）新增，M13.1 标记已实现

---

## [1.19.0] - 2026-08-22

### 新增

- **文件夹 = 网盘（M12.2 拖拽 + 移动）**
  - **拖拽上传**：拖 OS 文件进打开的文件夹 → 直接上传（Tauri `onDragDropEvent`，复用流式进度；拖入时显示「松开上传」提示层）
  - **文件跨夹移动**：文件行「↔ 移动到」→ 弹出文件夹列表，选目标夹即移动（后端 `move_attachment` 更新 `attachments.page_id`，目标夹必须存在）
- 后端新增 `move_attachment`；文件行操作扩为「移动/预览/下载/显示/移除」

### 变更

- FileManagerView 复用 `importPaths` 处理对话框上传与拖拽上传；新增拖拽提示层与移动弹层
- **文档**：路线图 M12.2 标记已实现

---

## [1.18.0] - 2026-08-22

### 新增

- **文件夹 = 网盘（M12.1 核心网盘 UX）**
  - **文件搜索**：文件管理工具栏加搜索框，按文件名过滤
  - **每夹统计**：「N 个文件 · 共 X · M 项」实时统计
  - **在线预览**：文件行「👁 预览」→ 弹窗按类型内嵌（图片/视频/音频/PDF，复用 `convertFileSrc` 本地路径；超大文件不整块进内存）；不支持的类型提示用系统打开
  - **下载**：文件行「⬇ 下载」→ 选择保存位置，后端 `copy_attachment` 复制文件
- 后端新增 `copy_attachment`（按 hash 复制到目标路径）

### 变更

- FileManagerView 文件行操作扩展为「预览 / 下载 / 显示 / 移除」
- **文档**：路线图 M12（文件夹=网盘）新增，M12.1 标记已实现

---

## [1.17.0] - 2026-08-22

### 新增

- **端到端加密同步（M2.2，默认关闭）**：把 M2.1 加密原语接入同步——
  - 新增 `security.rs`：`set_encryption`（口令+盐派生密钥，落 `sync_state`）、`encryption_status`、`disable_encryption`；密钥/盐经 base64 存于本机（服务端永远拿不到密钥）
  - **同步加密钩子**：`push` 前把页面变更 `payload` 加密（`base64(nonce||密文)`），`pull` 后解密再解析——服务端存密文、不可读
  - 默认关闭：未启用时纯透传（零行为变化）；启用后每变更载荷认证加密
- 引入 `base64` 依赖
- 前端 `api`：`setEncryption` / `encryptionStatus` / `disableEncryption`
- 验证：`cargo test` 全量 **10 通过**（含 `payload_roundtrip_when_enabled` / `payload_passthrough_when_disabled`）

### 说明

- 加密为应用级开关（每工作空间可用 `set_encryption` 启用）；设置面板开关 UI 与「口令解锁/锁定」为后续项；自建 sync-server 的端到端往返未在本环境跑（无服务器），加密/解密路径经单测验证。

---

## [1.16.0] - 2026-08-22

### 新增

- **端到端加密地基（M2.1）**：新增 `src-tauri/src/crypto.rs`——
  - **密钥派生**：Argon2id 从口令 + 盐派生 256-bit 密钥
  - **认证加密**：XChaCha20-Poly1305（24 字节 nonce 独立随机），密文格式 `nonce(24) || ciphertext`
  - 3 个 Rust 单元测试通过（加解密往返、同盐确定性、错误密钥拒绝）
- 引入 `chacha20poly1305` / `argon2` / `rand_core` 依赖

### 说明

- M2.1 为加密原语地基；**M2.2** 将把加密接入同步（outbox 上传前加密、拉取后解密、每工作空间独立密钥），尚未完成。

---

## [1.15.0] - 2026-08-22

### 新增

- **插件管理面板（M11.2）**：命令面板「管理插件」打开插件管理——列出本地插件（名称/版本/描述/命令数），**启用/禁用**、**卸载**、**从文件夹安装**（复制插件目录进插件库）、**打开插件目录**
- 后端命令：`uninstall_plugin`（卸载）、`install_plugin`（从目录安装 + manifest 校验 + 递归复制）、`open_plugin_dir`（在文件管理器打开插件目录）
- 命令面板新建`插件`内置插件，含「管理插件」命令

### 变更

- `usePlugins` 扩展：`uninstall`/`install`/`openDir`/`managerOpen`；插件管理系统化
- **文档**：路线图 M11.2（管理生命周期）标记已实现

### 说明

- `activate/deactivate` 语义由「启用/禁用」承担；UI 型插件（L2，M11.3）与市场（L3，M11.4）仍为可选项。

---

## [1.14.0] - 2026-08-22

### 新增

- **插件系统底座（M11.1）**：从本地插件目录加载**命令插件**——
  - 插件目录：`<appdata>/plugins/<id>/`，含 `manifest.json`（校验 `id==目录名`、`main` 必须同级文件名）+ `main.js`
  - **受限 JS 运行时**（`bona_engine`，纯 Rust 沙盒）：插件在主程序里以受限 `register()`/`__get_current_page()`/`__pages()`/`__toast()` 白名单 API 执行，无任意 `fs`/DOM/网络
  - 命令插件注册的命令进入**命令面板**（分组「插件」），点击执行并返回结果；支持启用/禁用
  - **启用状态持久化**：插件启停落库（`sync_state`，修复此前内存态重启即失）
  - 内置**示例插件**（首次运行 seed 到插件目录）；`list_plugins` / `set_plugin_enabled` / `run_plugin_command` 命令
- **验证**：新增 2 个 Rust 单元测试跑通 boa 执行管道（`runs_a_command_and_reads_page_count` / `reports_missing_command`）

### 变更

- 引入 `boa_engine` 依赖（纯 Rust JS 引擎）；`CommandPalette` 合并磁盘插件命令
- **文档**：路线图 M11.1（插件底座）标记已实现；插件管理面板（M11.2）仍待做

### 说明

- 插件的 `toast` 暂经 stderr 输出，UI toast 桥接归入后续；`__get_current_page` 已填充当前页 JSON。

---

## [1.13.0] - 2026-08-22

### 新增

- **数据库模板**：模板新增 `kind='database'` 类型，内置「内容管理库」「观影清单」两个**数据库模板**——从模板**一键创建数据库页并预设列**（文本 / 单选 / 数字 / 日期，含下拉选项）
- 从数据库模板建库时逐列 `create_attr` + `add_db_column` 预设结构（复用现有属性与 `database_columns` 存储，无新增依赖）

### 变更

- 模板中心支持数据库模板：点击卡片按 `kind` 建普通页面或数据库；卡片以「数据库模板」区分
- **文档**：路线图 M9.2b（数据库模板）标记已实现；**M9 模板里程碑达成**

---

## [1.12.0] - 2026-08-22

### 新增

- **模板变量**：从模板建页时把 `{{date}}` 占位符替换为当天日期（`YYYY-MM-DD`）（如「每日小记」模板自动填入日期）
- **模板导入**：模板中心头部「⬆ 导入」——选择 `.shuyo-template.json` 文件解析并加入「我的模板」
- **模板导出**：用户模板卡片悬停出现「⬇ 导出」——保存为 `.shuyo-template.json`，便于分享/备份

### 变更

- 模板中心头部新增「导入」按钮；用户模板卡片增加导出/删除两个操作
- **文档**：路线图 M9.3（共享打磨）标记已实现；`preprocessMarkdownImport` 等不受影响

### 说明

- 模板「图标/封面去 emoji」暂未单独处理；M9.2b（数据库模板 `database_json`）仍待做。

---

## [1.11.0] - 2026-08-22

### 新增

- **多工作空间隔离收尾（M10.3）**：把内容查询全部改为**按活动空间过滤**，切换空间后各视图不再混入其他空间的内容——
  - **回收站**：`list_deleted` 只显示当前空间的已删除页面（每空间独立回收站）
  - **标签**：`list_tags` 的「使用页数」、`pages_by_tag`、`board_data` 看板只统计/展示当前空间页面
  - **全文搜索**：`search`（FTS/LIKE/无过滤）只返回当前空间页面
  - **关系图**：`get_graph` 的页面节点与标签仅限当前空间
  - **反链**：`get_backlinks` 只返回当前空间的来源页面
- **共享活动空间助手**：`workspaces::active_workspace_id(&conn)` 提取为统一的 `&Connection` 助手，供各查询模块复用（消除重复逻辑）

### 变更

- `commands.rs` 改用共享的活动空间助手；各内容查询模块 `WHERE workspace_id = 活动空间`
- **文档**：路线图 M10（多工作空间）M10.1/M10.2/M10.3 全部标记已实现；多工作空间里程碑达成

### 说明

- M10 里程碑至此完成（隔离 + 切换 + 生命周期 + 每空间内容过滤）。

---

## [1.10.0] - 2026-08-22

### 新增

- **删除工作空间（生命周期）**：空间切换器中非当前空间可**删除**（悬停出现删除按钮）——二次确认后**软删除**（`workspaces.deleted_at`），内容保留可恢复
- **活动空间自动回退**：若删除的是当前活动空间，`get_active_workspace_id` 自动回退到最早的未删除空间，应用切换过去而不是停留在失效空间
- **软删除列迁移**：`workspaces` 表新增 `deleted_at`（幂等 `ALTER TABLE`），兼容既有数据库

### 变更

- `list_workspaces` 过滤已删除空间；`get_active_workspace_id` 校验持久化活动空间未被删除，失效则回退并重写
- **文档**：路线图 M10.2 标记已实现（软删 + 确认 + 自动回退）；`export_workspace`、`rename_workspace(id)` 为 M10.2 后续项（M10.2b）

### 说明

- `export_workspace`（按空间导出备份）与 `rename_workspace`（显式指定空间）归入 M10.2b，暂未实现。

---

## [1.9.0] - 2026-08-22

### 新增

- **多工作空间（M10.1 隔离底座）**：应用从单空间升级为**多空间**——侧边栏新增「工作空间切换器」（空间名右侧 ▾），可列出全部空间、新建工作空间、一键切换
- **工作空间命令**：后端新增 `list_workspaces` / `create_workspace` / `get_active_workspace_id` / `set_active_workspace_id`；`workspaces` 表本已存在，本次接入活动空间状态（持久化于 `sync_state`）
- **页面按空间隔离**：`list_pages` 改为**按活动空间过滤**（修复此前不按 `workspace_id` 过滤、加入第二空间会混内容的隐患）；`create_page` / `create_node` 写入活动空间
- **空间切换动作**：切换空间后自动重载页面树；若当前页不在新空间中则自动清空选中（侧栏/自动打开回落到新空间首页）

### 变更

- `get_workspace_name` / `rename_workspace` 从「操作第一个空间」改为**操作当前活动空间**
- 模板中心的「我的模板」按空间归属（`templates.space_id`），切换空间后只显示本空间模板
- **文档**：路线图 M10（多工作空间）进入 M10.1；说明 tags/回收站/搜索/关系图的按空间过滤归入 M10.3

### 说明

- M10.1 当前完成「页面树 + 新建 + 切换」的空间隔离；tags / 回收站 / 全文搜索 / 关系图的按空间过滤归入 M10.3（每空间隔离收尾）。

---

## [1.8.0] - 2026-08-22

### 新增

- **保存为模板（"我的模板"）**：命令面板新增「保存当前页为模板」——把当前页面结构（`content_json`/`content_text`）保存到「我的模板」，存入数据库
- **模板持久化**：新增 `templates` 表（Rust 端），`list_templates` / `save_as_template` / `delete_template` 命令；用户模板落库、可跨会话保留，可删除
- **模板中心整合"我的模板"**：模板中心把内置模板与用户的「我的模板」合并展示；「我的模板」页签下可删除自建模板（卡片悬停出现删除按钮）
- **模板分类标注**：用户模板在卡片上标注「我的模板」，与内置「ShuyoNote · 模板」区分

### 变更

- 模板中心卡片从 `<button>` 改为可容纳删除按钮的容器，删除按钮使用主题危险色
- **文档**：路线图 M9.2（保存为模板 + 我的模板 CRUD）标记为已实现；`templates` 表 / `create_page_from_template` 落地为 DB `templates` 表 + 命令

### 说明

- 数据库模板（`database_json` 预设列/视图）为 M9.2 后续项，暂未实现。

---

## [1.7.0] - 2026-08-22

### 新增

- **模板建页填内容**：模板中心中的内置模板（个人/工作/教育/健康）现在携带真实的 Lexical 内容（`content_json` / `content_text`），点击模板卡片即可**新建一个带真实内容的页面**（标题/段落/列表/引用/分隔线），不再是空白页
- **模板入口打通**：新页面引导层「从模板中心创建」由占位 toast 改为**打开模板中心**；模板中心分类页签补齐「全部 / 健康」，消除「健康」类模板被过滤隐藏的问题
- **建页内容注入**：后端 `create_page` 支持可选 `content_json`（语义化注入块内容）与 `content_text`（用于 FTS 全文检索），模板建页后内容可被搜索

### 变更

- 模板数据从「纯 UI 骨架」升级为「结构性内容模板」：内置模板在 `src/templates/index.ts` 中以标准 Lexical 节点构建（标题/段落/无序列表/引用/分隔线），保证内容合法可渲染
- **文档**：路线图 M9「模板」的 M9.1（建页填内容）标记为已实现；路线图新增「模板 / 多工作空间 / 插件」三条线路，对应方案文档见 `docs/plans/`

---

## [1.6.0] - 2026-08-22

### 新增

- **鼠标框选多块**：在正文拖出矩形框即可选中框内全部顶层块（支持任意方向/起点拖拽），选中块以主题色柔和底高亮；`⋮⋮` 手柄 / `Shift` 连续选择 / `Delete` / `Esc` 保留
- **块多选右键上下文菜单**：框选或点多选后，右键任意所选块弹出「已选 N 块 / ⧉ 复制 / 🗑 删除 / 取消」；右键不放宽不误清选区，点背景关闭整个菜单
- **应用内确认弹窗**：删除 / 彻底删除 / 恢复版本 / 导入备份 / 删除标签等二次确认改为窗口居中的 `ConfirmDialog`（替换原生 `confirm()`），主题卡片样式，危险操作以红色 `!` 徽标提示、确定按钮用主题强调色，与主题暗合
- **模板中心 UI 骨架**：侧边栏底部「模板中心」入口 + 模板画廊网格（MockPreview 缩略图 / 分类页签 / 右上搜索），点击卡片创建新页
- **分隔线原地插入**：斜杠菜单「/分隔线」与 Markdown `---` 均**原地替换**当前块为分隔线，并在其后补一个可继续输入的空块（不再多出一块）；`--- + 回车`或`--- + 空格`均可触发
- **模板图标重绘**：侧边栏模板中心与新页面「从模板中心创建」改用干净的布局线图标（替换原 emoji），与回收站图标风格统一

### 修复

- 斜杠菜单插入分隔线多出一块：由 `INSERT_HORIZONTAL_RULE_COMMAND` 默认行为改为原地替换（替换当前块 + 补空块），并清理 `/fg` 触发文本残留
- Markdown `---` 回车不转换：给 `HORIZONTAL_RULE` 补 `triggerOnEnter`，回车 / 空格均能触发分隔线
- 块多选右键调不出菜单：右键 `mousedown` 不再清空选区，命中判断改宽到编辑器区域（不依赖高亮类时序）

### 变更

- **主题配色暗合**：确认弹窗「确定」按钮统一使用主题强调色（不再单独红色），红色 `!` 徽标表意危险；弹窗卡片底色 / 遮罩 / 图标徽标贴合主题
- **文档**：路线图「现状」补充块框选多选、应用内确认弹窗、模板中心骨架、分隔线原地插入等；文档体系索引中的变更记录链接指向 `v1.6.0`

---

## [1.5.0] - 2026-08-22

### 新增

- **文件管理视图**：新增全局「文件」视图，从侧边栏点文件夹进入——标题+图标、面包屑、文件表格（文件名/类型/大小/上次修改/创建时间）、批量选中，右侧「新建文件夹 / 新建页面 / 上传文件」
- **文件夹文件上传**：文件夹内批量上传超大文件（内容寻址流式存取，进度条），以文件列表行展示并支持打开/定位/移除；上传后侧边栏同步刷新
- **侧边栏文件**：文件夹下上传的文件在侧边栏树中随文件夹显示（图标+文件名，点击打开）
- **标签管理**：侧边栏「标签管理」入口——全局标签库（列出全部标签+使用页数、新建、重命名（同名自动合并）、全局删除）；标签筛选自动同步
- **块多选与批量删除**：点击块 `⋮⋮` 手柄选中（Shift 选连续范围），右上批量操作条（复制/删除），`Delete`/`Esc` 快捷键，选中块高亮
- **Markdown 导入增强**：导入前 HTML→Markdown 预处理（README 等源码不再泄漏）、保留图片 `width/height`、超大图片限宽限高+居中+断图占位
- **导入保存可靠性**：`parseEditorState` 放宽以保留有块内容；待保存改动在切页/关闭时落盘不再丢弃；保存失败弹「保存失败」提示
- **属性面板 Notion 风格统一**：标签作为属性行呈现（`TagRow` 芯片 + 单标签移除）；属性面板底部「＋ 添加标签 / ＋ 添加属性」同款双按钮；属性值行内编辑，面板按非标签属性计数
- **HTML+Markdown 混排导入**：新增 `mdToHtml` 转换器 + 直接 HTML→Lexical 导入（`htmlToLexical`），GitHub README 这类「HTML+Markdown 混排」内容保留结构——`align="center"` 居中、徽章成排、`<br>`、行内 `<img>` 尺寸；新增 `ImageRowNode`（flex 行节点）解决 Lexical 内联图片不横排导致的徽章竖排问题

### 修复

- 导入含 HTML 的 Markdown 显示源码（转化为 Markdown 后再解析）
- 导入的页面重载后内容丢失（放宽节点校验，内容有块即保留）
- 属性编辑/删除不保存：按属性串行写入（写队列），删除成功后从 DB 重同步；消除面板里 tag 类型合成行（与 `TagRow` 重复、删不掉）——统一由标签行管理
- 标签管理菜单：删除标签后列表不刷新（`TagAddButton` 的 `allTags` 现跟随全局标签 revision 重新加载）
- 「该节点不是页面」持久红字：`openPage` 成功后清空 `error`（此前失败的错误一直挂着）；自动打开跳过文件夹（只开 page/database）；面包屑点击文件夹改为进入文件管理视图

### 变更

- **品牌化**：窗口标题显示「ShuyoNote · 数友笔记 · v版本号」（运行时版本）；侧边栏显示可重命名的空间名（非应用名）
- **主题**：强调色 hover 深色随所选主题色联动（`--accent-strong`）
- **布局**：标签栏由页面底部移至页面顶部（标题→属性→标签→正文）；文件管理、侧边栏 UI 打磨
- **排版**：文档左右内边距（`--doc-pad`）加大至 52px，页面内容更内收；属性行 12px 左缩进
- **文档**：新增 `docs/README.md` 文档体系总索引（按 定位/方案/对比/设计交付/变更记录 组织），README「📚 文档体系」指向该索引

---

## [1.4.0] - 2026-08-22

### 新增

- **数据库视图扩展**：数据库页视图切换扩为 7 种（表格 / 画廊 / 看板 / 列表 / 日历 / 时间轴 / 目录）；日历按月翻页按 `date` 属性落格、时间轴按 `date` 排序、目录按页面层级树状展示
- **新页面引导层**：空「新页面」首屏提供「页面 / 数据库 / 从模板库 / 导入 Markdown / AI（预留）」入口，输入后自动隐藏
- **主题自定义**：侧边栏 🎨 主题设置——基础主题（系统/亮/暗）+ 6 色强调色（CSS 变量覆盖，亮暗各配柔和色）
- **插件启用/禁用**：命令面板插件可启用/禁用（`registry` 增加 enabled 状态，面板按启用状态过滤）
- **PDF 导出**：工具栏「🖨 导出 PDF」——复用 HTML 导出 + 隐藏 iframe 触发系统打印（另存为 PDF）
- **竞品聚焦演进**：对标 Wolai / FlowUs 补充多数据库视图与冷启动引导

### 已知剩余（路线图）

- M2 端到端加密 · M6 移动端

---

## [1.3.0] - 2026-08-22

### 新增

- **块级引用与反链升级**：每个顶层块拥有稳定 UUID（`blockId`）；`((blockId))` 块引用（`/引用块` 选择器插入、点击跳转、悬停预览）；`{{blockId}}` 块嵌入（`/嵌入块` 只读镜像、跳转原块、手动/自动刷新）
- **块级反链**：反链面板分「块级引用 / 页面引用」两组，块级反链带来源块与被引用块内容片段，双向定位
- **关系图视图**：侧边栏新增「关系图」（`Ctrl+E` 三视图循环、命令面板「打开关系图」），页面节点力导向布局、可拖拽、点击打开页面、按引用类型着色（页面引用 / 块引用 / 块嵌入）
- **关系图块级图层**：关系图可切换「块级」图层，展示块节点（所属边 + 块级引用边），点击块节点跳转定位；局部图谱 / 缩放平移 / 聚焦高亮 / 出入链着色
- **块引用/嵌入目标缓存**：保存后自动刷新 `((blockId))` 展示文案与 `{{blockId}}` 镜像内容
- **属性系统**：页面可挂带类型的自定义属性（文本 / 数字 / 日期 / 布尔 / 单选 / 多选 / 标签 / 引用），页面标题下方可折叠「属性」面板键值编辑
- **数据库视图**：新建数据库页面（`kind=database`），表格 / 画廊 / 看板 三种视图；列=属性、单元格内联编辑、排序、筛选、列管理、select/multi 选项管理
- **看板泛化**：看板分组字段可选任意 `select` 属性（不再仅限标签）
- **标签属性互通**：`tag` 属性类型读写真实标签系统（`page_tags`），与标签面板/侧栏筛选/关系图一致
- **搜索属性语法**：`prop:属性=值` 过滤（多条件交集）
- **关系图属性维度**：关系图可按标签或任意 select 属性过滤与着色
- **Markdown 无损往返**：自定义转换器覆盖图片 `![]()`、视频 `!video()`、块嵌入 `{{id}}`、块引用 `((id))`、分隔线、待办、Callout、Markdown 表格（补齐 Lexical 默认转换器缺口）
- **属性驱动仪表盘聚合**：数据库页顶部汇总条——select 列按值着色计数、number 列合计/均值
- **竞品与定位文档**：新增三方对比（Obsidian/思源/ShuyoNote）、四方对比（FlowUs/Wolai/Notion/ShuyoNote）、产品定位、演进路线图

### 修复

- 打开/新建页面或数据库时自动切回笔记视图（此前在看板/关系图视图下「点了没反应」）
- 直接命令参数改用 camelCase（修复 `get_page_props` 等「missing required key」报错）

### 变更

- 依赖升级：vite 8、TypeScript 7、@vitejs/plugin-react 6；`cargo update` 升级 Rust 依赖

---

## [1.2.0] - 2026-08-16

### 新增

- **表格交互（Wolai 风格）**：光标进入单元格时，表格上方浮现悬浮工具栏，支持上方/下方插入行、左侧/右侧插入列、表头行·列切换、左/中/右对齐、背景色（9 色调色板）与删除行列
- **列宽拖拽调整**：拖动列边界实时改变列宽（`TableNode.setColWidths`，总宽恒定、跟随指针 1:1），最小列宽 60px
- **单元格选区高亮**：选中行/列/单元格时以品牌色底 + 描边高亮
- **分隔线优化**：正文分隔线改为 Wolai 风格细分隔线（1px、垂直居中），悬停可显示块手柄并拖动排序

### 修复

- 表格块手柄：单元格是 Lexical shadow root，之前会在每个单元格内容左侧各自弹出 `⋮⋮` 手柄；改为用 `$findTableNode` 识别，悬停表格任意位置只在表格整体显示一个手柄

---

## [1.1.0] - 2026-08-16

### 新增

- **块拖拽排序**：悬停块左侧出现 `⋮⋮` 手柄，拖拽实时显示插入指示线，松手重排
- **编辑器内查找**：`Ctrl+F` 高亮全部命中并逐个导航（CSS Custom Highlight，不污染编辑器状态）
- **侧边栏折叠/展开**：状态持久化
- **空状态引导 + 树节点双击行内重命名**
- **UI/UX 设计系统 v2**：品牌蓝 `#3370FF` + 中性面 + 8 色分类 token，参考 FlowUs / Wolai
- **Toast 反馈系统**：保存 / 同步 / 备份 / 删除 / 恢复等操作底部提示，替代 `alert` 弹窗
- **标签 / 看板分类色**：标签名稳定哈希映射到 8 色
- **命令面板增强**：分组展示（页面 / 命令）、`↑/↓` 键盘导航、底部快捷键提示
- **骨架屏**：侧栏加载态
- **无障碍**：全局焦点环、`prefers-reduced-motion` 支持
- **通用文件附件**：页面附件面板（多选导入 / 列表 / 打开 / 定位 / 移除），超大文件流式存取
- **附件同步流式化**：上传/下载分块传输，避免超大文件整块进内存
- **附件导入进度条**：后端 event 回传流式进度
- **块菜单**：点击 `⋮⋮` 手柄弹出「复制块 / 删除块」菜单
- **顶部工具栏**：页面顶部图标工具栏（查找 / 导入 / 导出 Markdown / 导出 HTML / 版本历史）
- **空间名称**：侧栏显示空间名称，双击可重命名
- **图片块 / 视频块**：斜杠菜单插入本地图片/视频（流式导入 + 内容寻址），视频带播放控件

### 修复

- 拖拽手柄「显示但无法拖拽」：悬停检测从编辑器根元素改为 `document`、手柄命中区紧贴正文消除空隙；目标块定位改为顶层块几何比对，避免 `setEditable(false)` 后 reconcile 导致插入线失效
- 代码块插入/显示：补注册 `CodeHighlightNode`、斜杠菜单空块改用 `CodeHighlightNode`、代码块样式补 `display:block` + `white-space:pre`
- 切页内容错乱：编辑器初始内容改为直接读取 `current.content_json`，消除 `useEffect` 滞后导致的旧内容初始化
- `dialog.confirm` 权限：`window.confirm` 改为 Tauri 对话框插件 `confirm()`
- 附件导入进度条不消失：事件竞态（迟到进度事件覆盖 null），用 ref 守卫忽略导入结束后的事件
- 侧边栏弹窗被裁切：改为 `position: fixed` + JS 定位，并支持点击外部关闭
- 应用标识变更：`com.cnzen.shuyonote` → `cn.shuyo.shuyonote`（数据目录随之迁移）

### 文档

- 新增 `design/` 设计体系（设计系统 / UX 流程 / 高保真原型 / 实现计划）
- 重写 README 为专业化文档

---

## [1.0.0] - 2026-08-16

首个正式版本。

### 新增

**编辑**

- Lexical 块编辑器（标题 / 引用 / Callout / 代码块 / 列表 / 待办 / 表格 / 分隔线等 12 种块类型）
- 斜杠菜单（`/`）、Markdown 快捷输入
- 图片粘贴（SHA-256 内容寻址去重存储）
- Markdown 一键导入 / 导出、HTML 导出

**知识组织**

- 页面树（无限层级嵌套、页面 / 文件夹 `kind`、拖拽精确排序）
- 标签系统（页面打标签、侧栏筛选）
- 反向链接（`[[双链]]` 语法自动聚合）
- 看板视图（按标签分列、卡片拖拽跨列）
- 全文搜索（SQLite FTS5 + trigram，中文子串检索、命中高亮与定位）

**数据安全**

- 自动保存（防抖写入，无「保存」按钮）
- 版本历史（每页 50 份快照、自动去重、一键回滚）
- 回收站（软删除 + 恢复 + 彻底删除）
- 整库备份（zip：数据库一致性快照 + 附件目录）

**多设备同步**

- Outbox 变更日志 + 页面级 LWW 合并 + 墓碑
- 附件内容寻址双向增量同步
- 独立 sync-server（Axum + SQLite）
- 启动同步 + 每 5 分钟周期同步

**体验**

- 暗色 / 亮色 / 跟随系统三态主题
- 命令面板（`Ctrl+K`，插件命令扩展点）
- 多窗口（页面弹出独立窗口编辑）

