mod ai;
mod engine_pack;
// S3 第三片：**块级活动明细**（只读 ✓）—— 由相邻两条同步载荷算「哪几段被新增/改过/删掉」✓；
// 时间分桶仍归前端那**一处**口径（`src/lib/kbTimeline.ts` 的 `TIMELINE_DAY_BUCKET`）✓。
mod activity;
// MCP 宿主面那半「本机通道」（方向②：桥 → App，App 当服务端 ✓）—— **默认关** ✓，
// 详见 `mcp_channel.rs` 头部与判据 `scripts/check-mcp-host-channel.mjs` ✓。
mod attachments;
mod attachments_zip;
mod community;
mod community_publish;
mod mcp_channel;
mod space_import;
// ⭐ 2026-10-11（owner：「确定：点一下就通」）：⭐ 一键信任的**纯函数内核** ✗
//    —— 判定「要不要两端确认」「收到的确认算不算」✓，⛔ 不碰 IO／网络／密钥 ✓。
//    出处：`docs/plans/2026-10-11-one-click-trust-decision.md`（第 ① 步 ✓）。
mod pairing_trust;
// ⭐ 2026-10-11：⭐ 客户端侧的**许可证校验** ✗（`src/relay_license.rs` ✓）—— ⭐ 纯函数 ✓：
//    形状 ＋ `kid` 查表（⭐ 查不到就拒 ✓ fail-closed）＋ Ed25519 验签 ＋ 时间窗四态 ＋ `cap` 必须含 `crossnet`。
//    ⚠️ ⭐ 公钥现在是**占位** ✗（真公钥由 owner 给）⇒ ⭐ 真凭证**一律验不过**，⭐ 这是**有意**的 ✓。
//    ⛔ 边界：⭐ 自己写 ✗，⛔ 不许从专有中继仓拷代码（⭐ 那仓专有、本仓 AGPL ✓）。
mod relay_license;
// ⭐ 2026-10-18（个人版「跨网同步订阅」客户端）：
//    · `device_identity` —— 本机 ed25519 私钥 ＋ `dev-<sha256(pubkey)[..8]>` 令牌；
//      私钥坏了**明确报错、⛔ 绝不换新**（换了旧卡就续不了）。
//    · `license_http` —— 只许打**登记过的那台**发卡站（同源复核）＋ 用本机私钥签调用方给的字节；
//      ⚠️ 被签名的四条字节**只在** `src/lib/license/signedBytes.ts` 拼（⛔ 这里不自己拼 ✗）。
mod device_identity;
mod license_http;
// ⭐ 2026-10-11（owner 拍「甲：一端点就通，图④为准」）：⭐ 一键信任的**命令层** ✗ ——
//    点一下就通 ✓：⭐ 用本空间**已有的网格令牌**把对面登记好（⭐ 调 `sync::remember_peer_card` ✓，
//    那是"⭐ 登记对面 ✗"的唯一实现 ✓）＋ ⭐ 广播一条"⭐ 我想信任你 ✗"。⭐ 令牌**不上线** ✓。
//    ⚠️ 代价与兜底写在 `docs/plans/2026-10-11-one-click-trust-decision.md` §2 ✓。
mod mesh_trust;
// ⭐ **P1.5 主件 · A1**（2026-10-13）：设备直连那一屏的**本机读数**（只读 ✓，⛔ 不动协议 ✗）——
//    `mesh_panel_scopes`（每个空间"对外宣称"的状态）＋ `mesh_panel_spaces`（本机有哪些空间 ✓；`offer` 待 B 片）。
mod device_key;
mod mesh_panel;
// ⭐ 2026-11-10（owner 批 B）：「同名但 space_uid 不同」的**人确认一次**入口 ——
//    冲突候选落库 ＋ 确认记录；融合闸 `RefuseDifferentUid` 经确认后放行（不绕过身份/名字闸）。
mod mesh_uid_confirm;
// 「能力」按需下载包的落盘（2026-10-02）—— ⚠️ **不信任 webview**：白名单 ＋ 体积上限 ＋
// sha256 自己再算一遍，三条任一不过就拒收 ✓（见 `abilities.rs` 头部）。
mod abilities;
// P0 格式引擎（Kreuzberg v4.10.x，MIT ✓）—— 补 eml/msg/zip/rtf/odt/epub/学术格式那一类；
// ⛔ 只返回文本、**不写派生表**（派生表唯一写入者仍是 `src/lib/extract/` ✓）。
// ⚠️ 特性集不含 `chunking`（与 boa_engine 的 icu 依赖互斥 ✗ 实测；见 `Cargo.toml` 注释 ✓）。
pub mod auto_backup;
mod backlinks;
mod backup;
mod backup_verify;
mod extract_kz;
// Office 导入第一期（task-10 ③）：`--import <文件>` 的解析与交班。
// ⚠️ 它**必须是 `pub`**：`main.rs`（bin）要用它做冷启动解析 ✓（见那一份的文件头 ✓）。
mod block_rev;
mod blocks;
mod bookmark;
mod commands;
// 只读文档直接导出 PDF（Windows WebView2 PrintToPdf；其它平台诚实返回不支持）。
mod crypto;
pub mod office_import;
mod print_pdf;
// 国密（SM4-CBC ＋ HMAC-SM3）应用层 AEAD —— **2026-09-20 起是默认特性**（方案 §3.4「无兼容快路」）；
// 要编旧行为（只写 v1）用 `--no-default-features`。
// 默认包里它整个不存在 ⇒ 默认构建既不多编一个 crate，也不可能写出 v2 密文。
#[cfg(feature = "sm-crypto")]
mod crypto_sm;
// 库级国密 provider 的**运行期反向验证**（P2/P3 里属于 AMD 的那半；探针 + 判据）。
// 与 mac 的分工见 `2026-09-19-gm-p1-application-layer.reply-2.md` §七：构建期出"编进去的是哪个后端"，
// 这里出"SM3/SM4 到底有没有被 SQLCipher 真的走通"。**目前是探针阶段**（先量事实再写判据）。
mod gm_provider;
// 「哪份 SQLCipher 源码 / 有没有 SM3 标记」的解析 —— **同一份代码被 `build.rs`（`include!`）与本 crate
// 的判据共用**，免得"构建期判据"和"判据里的判据"各写一份、各自漂移
// （2026-09-19 macOS 侧的受控实验证明第一版取法错了：按 mtime 挑版本会挑到陈旧副本）。
//
// ★ **2026-09-25 清理**：这个模块在产品二进制里**根本不需要存在** —— 它在本 crate 里唯一的使用者
// 就是判据（构建期那一半走的是 `build.rs` 的 `include!`，那是**另一次编译**，与本行无关）
// ⇒ 声明成 `#[cfg(test)] mod` 比"整模块 `#[allow(dead_code)]`"更诚实：不是"编进来了但没人用"，
// 而是"没编进去"。8 处逐项豁免（5 个 `#[allow]` ＋ 3 个 `cfg_attr`）随之全部删除。
mod database;
mod db;
#[cfg(test)]
mod gm_patch_probe;
// 本地英汉词典（ECDICT）：应用内划词查词第一期，**只读**两条命令。
// ⚠️ 本模块**不碰**系统钩子/全局划词（owner 2026-10-09 拍"只做应用内划词"），
//    数据文件不入库（65.9MB，见 `scripts/fetch-ecdict.mjs`）。
mod dictionary;
mod disk;
// 「文档内容」那一层（read/write/merge/derive）：阶段 0「接口收口」的壳，**行为等价**。
// 它存在的唯一目的：换 CRDT / 做块级 LWW 时**只改这一个文件**。
// 见 `docs/plans/2026-09-18-doc-content-layer-inventory.md`。
mod doc_content;
// 冲刺 CRDT S7（2026-09-23）：每页的 **CRDT 状态**存取（`page_crdt` 表）—— 与前端那一层
// `readPageCrdtState` / `writePageCrdtState` / `clearPageCrdtState` 成对，判据也成对。
mod page_crdt;
// 冲刺 §11.4 收口（2026-09-23 第 42 轮）：**同步载荷里的 CRDT 状态字段**（桌面侧）—— 与前端
// `src/lib/crdt/wireState.ts` 成对（同一套语义：没有 ⇒ 走今天那条路、版本不认识 ⇒ 不猜、坏载荷 ⇒ 如实报）。
mod crdt_wire;
// 冲刺 §13.3 第 2 条（2026-09-23 第 49 轮）：**页级血统冲突**的留痕与裁决（表 `page_lineage_conflicts`）。
// ⚠️ 与块级 `page_conflicts` **不是一族**：两条独立血统在 Yjs 结构上就合不了（S1 红线），
// 只能"留本机 / 用对端 / 两个都要（一页变两页）"。
mod lineage_conflict;
// **丙（真网状）**：**HLC 判序** —— 纯函数（`tick` / `observe` / 全序 / 定长可排序编码）
// ＋ LWW 折叠与投影 ＋ **戳挂到记录载荷上**（丙-②）。它替掉的是"只能由一个地方发"的 `changes.seq`，
// 见 `docs/plans/2026-09-24-lan-p2p-topology-decision.md` §4/§6 与 §12/§13。
// ★ **2026-09-25 清理**：③-b 落地后按 `hlc.rs` 文件头那张清单**逐条核了一遍**，"还没全接线"的
// 模块级 `#[allow(dead_code)]` 收据**已撤**（收据兑现了：那时写着"等 ③-b 接完再核"）：
//   · **产品路径在用**：`Hlc` / `with_stamp` / `stamp_of_payload` / `PayloadStamp` / `Verdict` / `verdict`
//     （`sync.rs` 的页 upsert 与收侧判序、`mesh.rs` 的对等交换面）；
//   · **只服务判据与仿真夹具**：`StampedRecord` / `merge_record` / `projection` / `winner` /
//     `without_stamp` —— 各自在 `hlc.rs` 里带 `#[cfg(test)]`（夹具 `mesh_sim.rs` 本身也在测试里）。
//     哪天内容比较那一处真接上 `without_stamp`，就把那一条 `#[cfg(test)]` 摘掉（而不是复活整模块豁免）。
mod hlc;
// 丙 的**仿真夹具**（N 对端 / 乱序 / 重复 / 无中枢）—— 只在判据里用，**不进产品二进制**。
// 真机验不了"任意投递顺序"，所以收敛这条承重判据必须先在这里可编排、可复现。
#[cfg(test)]
mod mesh_sim;
// **丙-③-b：对等交换面** —— 客户端之间**直接**收发带戳的记录（没有中枢、没有号牌、没有账本）。
// 见 `docs/plans/2026-09-24-lan-p2p-topology-decision.md` §13 的 ③-b。
// ⚠️ 收据已撤（2026-09-25，③-b-2b）：设置面（`mesh_set_config`）与同步面（`mesh_sync_now`）
// 两条命令都在 `generate_handler!` 里 ⇒ 这一层**没有只服务判据的死代码**了。
mod mesh;
// ⭐ 2026-10-25（跨网中继「数据面」Step 1a）：端点抽象 —— 同步只认「往哪发」，不认「怎么连上的」
mod mesh_endpoint;
// ⭐ 2026-10-25（Step 3-1）：跨网对端的「路线表」（只读 JSON，⛔ 不依赖 iroh）
mod relay_route;
// ⭐ 2026-10-25（Step 2b-1）：隧道帧协议 —— 把**原样 HTTP 请求**搬到对端的一条字节流上
//   （⛔ 不依赖 iroh：入参是 AsyncRead/AsyncWrite，谁给流都行；iroh 接线是 Step 2b-2）
mod relay_tunnel;
// ⭐ **P3-2a（2026-11-08）**：**无中继 QUIC 直连端点骨架** —— 只在 `--features lan-quic` 下编。
//   ⚠️ 本笔只建端点/暴露 node_id＋本地 UDP 地址＋connect；⛔ 不接同步轮次、⛔ 不改默认/relay 行为。
//   `relay` 构建也带 `lan-quic`（feature 分层）⇒ 这个模块在 relay 构建里同样编，但**没有任何调用者**
//   （除它自己的测试）；正式接线是 P3-2 后续步骤。
#[cfg(feature = "lan-quic")]
pub mod lan_quic;
// 评估用探针（2026-09-30）：量一次**真实网格窗口**的 `/mesh/pull` 在线上多少字节。
// ⚠️ 它必须待在 crate 内（`mod mesh` 是私有的 ⇒ 外部 crate 拿不到 `start`/`MeshConfig`）；
//    默认 `#[ignore]`，跑法写在文件头。**它不碰 `mesh.rs`** ✓（那是 AMD 的写域）。
#[cfg(test)]
mod mesh_wire_bytes;
// ⭐⭐ **同名融合的「是不是同一个人」身份闸**（`SamePerson` / `IdentityBasis` / `MergeGate` / `merge_gate` /
// `IdentityOracle` / `PairedDeviceOracle`）＋ **融合账本**（`MergeLedger`：撤销／永久不分离）。
// 2026-10-10 入库，**2026-10-12 才接进构建** ✓（在那之前它不在本清单里 ⇒ 连它自己的判据都**不在二进制里** ✗）。
//
// ## ⭐⭐ 2026-10-17：**闸接上了**（第 1 档）—— 本条收据据此改写（⛔ 不是删掉不收 ✗）
// 接线点：`mesh::absorb_peer_batch`（设备直连那一批的落库口）⇒
// `mesh_merge_ledger::batch_merge_gate`（先类别/名字取证 ⇒ `merge_gate`）＋
// `sync::merge_ledger_record`（账本落到 `meta.sync_state` 的 `LEDGER_KEY` 那一格）✓。
// ⇒ 下列**现在有生产调用者**：`normalize_space_name`（账本的 `name_key`）、`merge_gate`、
// `SamePerson`／`IdentityBasis`／`WhyUnknown`、`IdentityOracle`／`PairedDeviceOracle`、
// `MergeRequest`／`MergeOutcome`、`MergeLedger::record`／`view`／`encode_state`／`decode_state`、
// `LedgerStore`／`LedgerError`／`MergeRecord`／`SpaceView` ✓。
//
// ⚠️ **本模块仍然带 `#[allow(dead_code)]`，而且这是如实的**（⛔ 别把它读成"闸没接上" ✗）：
// 下面这些**今天仍只有判据/下一笔在用** —— **撤销/永久不分离的界面入口尚未接线**
// （图②「撤销这次融合」／图③「永久不分离」是后续那笔的界面事）：
// `MergeLedger::undo`／`mark_permanent`／`release_permanent`、`UndoRequest`／`UndoResult`、
// `PermanentRequest`／`MarkOutcome`／`ReleaseOutcome`、`PairMark`、`MemStore`、
// `MergeRecord::undone_at_ms` 那一侧 ✓。
// ⛔ 什么时候删这处 `#[allow(dead_code)]`：**撤销/永久那两格也接上生产调用者**那一轮
//   （那时整模块都在用，`allow` 自然可删）；⚠️ 若那时它还在，说明那两格**没真接上** ✗。
// ⚠️ 与 `sync.rs` 那两条账号身份收据是**不同的事**（那两条是第 2/3 档，仍未消费 ✓）。
#[allow(dead_code)]
mod mesh_merge_ledger;
// 隐私边界的**第 0 步**（2026-09-23）：**钥匙袋** —— 主口令 ⇒ 主密钥 ⇒ 每空间随机密钥被包裹。
// ⚠️ 本步**只落格式与判据、不接线**：现有 `encryption_enabled` / `key_space_conn` / `encrypt_payload`
// 一字不动（按空间是第 1 步、同步闸门是第 2 步）。见 `docs/plans/2026-09-23-keyring-step0-workorder.md`。
pub mod keyring;
// 隐私边界**第 1 步（第一半）**（2026-09-23）：**按空间**的开关与钥匙解析 ——
// 空间 id 从库文件主干反推、钥匙袋放 meta（公开材料）、会话里存主密钥；
// **袋子优先、旧路兜底** ⇒ 没有钥匙袋时行为与接线前**逐字相同**。
pub mod space_crypto;
// 桌面「近实时」流通道的**纯函数内核**（SSE 帧解析 ＋ 重连退避）—— 设计稿
// `docs/plans/2026-09-23-desktop-near-realtime-stream-design.md` §7 第 1 步：先有判据。
mod sync_stream;
// 旧二进制 Office → OOXML 的平台转换器（`deps.convertLegacy` 的桌面实装；抽取器在 TS 侧）。
// 命令面：`convert_legacy_office(data, to)`。详见该文件头注（三条口径：`to` 由抽取器定 / 失败一律 Err / 临时件自清）。
mod legacy_convert;
// 交付通道协议 `shuyonote://` 的 **OS 层**。**两平台共用同一份实现**：桌面靠 argv、
// Android 靠 intent，但接收 URL 的入口 API 相同（`app.deep_link()` / `on_open_url`）。
// 这里曾经写着"移动端 `on_open_url` 不存在"并据此把 `plugin()` / `attach()` 收窄到桌面，
// **那句话是错的**，代价是手机上点了深链完全没反应（2026-09-13 真机复现并修好）。
mod deeplink;
// 聚合邮箱（含发信）：**桌面专属**（2026-09-13 定）。它走 `native-tls`，而移动端为此要从
// 源码交叉编译 OpenSSL；移动端本就不提供该功能（`EmailPanel` 里早就写着"桌面版独有能力"），
// 所以模块连同依赖一起收窄到桌面。前端侧用 `emailSupported()` 判断，不要用
// `isDesktopPlatform()` —— 后者在同步/插件/加密处表示"有没有 Rust 内核"，移动端是要有的。
#[cfg(desktop)]
mod email;
mod graph;
mod models;
mod net;
#[cfg(desktop)]
mod smtp;
// 局域网发现（甲-1 纯函数内核）：见 [`lan`] 模块头 —— UDP 收发与「代言」在下一片接线。
mod lan;
// 发现层的**归属**：对端表 = 应用级单例 ＋ 按需启用（owner 2026-09-25 拍板，见 workorder §8 ②）。
mod lan_state;
// ⭐ §13.2 S2 P0（2026-11-22，**2026-11-25 核实已接线**）：网络变化检测 —— 采样＋去抖在 lan_state 的 1s 循环，
//    公告条件走 `force_due`，发出去才清零；⛔ 只有 `SHUYONOTE_LAN_NETWATCH=1/true/on` 才生效，默认零行为变化。
mod lan_netwatch;
// ⭐ §13.2 S1 P0（2026-11-22，**2026-11-25 核实：部分已接线**）：心跳策略纯函数 —— `loop_gap_ms`/`is_wake_gap`
//    已用于 `[loop-gap]` 诊断、`wake_resync_enabled_from` 用于 `SHUYONOTE_LAN_WAKE_RESYNC`；
//    ⛔ `tier_for`/`heartbeat_interval_ms`/`probe_due`/`backoff_after_fail` **零生产调用点**（策略层待 owner 拍）。
mod lan_heartbeat;
// ⭐ §13.3 F3 P0（2026-11-22）：公告扇出节流（默认关）。
mod lan_fanout;
// ⭐ §13.3 F3-b（2026-11-25）：带宽自适应第一刀 —— 用 `[sync-metrics] bytes=` 决定公告扇出档位（默认关）。
mod lan_bw;
// ⭐ 2026-11-25：被「同名但 uid 不同」拒绝的空间，退避窗口内不再打这一对（确认后立刻清零）。
mod lan_refuse_backoff;
// 配对载荷（B 片纯函数内核）：见 [`pairing`] 模块头 —— 二维码 / 短码 PAKE / 界面在接线那一片。
// ⚠️ 本模块**不含任何密码学**：短码通道必须 PAKE，而选型要单独过一次目（见该文件头）。
mod cap_limits;
mod capabilities_gen;
mod pairing;
// MuPDF 光栅化：**2026-09-21 起是构建期特性**（默认不编，见 Cargo.toml 的 `mupdf-rollback`）。
// PDFium 从 1.91.13 起是默认引擎，这条只剩"一键回滚"；平时不背它那份重量级 C 依赖。
#[cfg(feature = "mupdf-rollback")]
mod pdf_native;
// PDFium 光栅化：默认引擎（`PdfEngine::DEFAULT = Pdfium`，见 commands.rs）。
mod pdfium_native;
// P3 对拍（**仅测试**）：两引擎渲同一页 + 比像素 + 落裸 RGBA。
// 它同时用两个引擎 ⇒ 只有编了 `mupdf-rollback` 才有意义。
// ⚠️ 本机（Windows）跑不了 `cargo test`（0xC0000139）⇒ 这里只保证它**编得过**，
// 结论由 AMD(WSL2)/Mac 执行后给出。
#[cfg(all(test, feature = "mupdf-rollback"))]
mod pdf_engine_compare;
// 「用户选的文件」的唯一落地入口：Android 的选择器返回 `content://` URI 而不是文件路径，
// `std::fs` 打不开它——这一层负责把它拷成临时真实路径（详情见模块头注释）。
mod picked_file;
// 按**内容**（magic bytes）认类型：Android 导入的附件在拿到名字之前是无扩展名的，
// 这一层让"图片能预览、PDF 能进内置阅读器"不依赖任何 Android 专属代码。
mod magic;
// Android 专属：自建本地 Tauri 插件，问系统「这个 `content://` URI 叫什么 / 是什么类型」。
// 名字那半边**只能**这样拿（`ContentResolver` 是唯一可靠来源），理由见模块头注释。
#[cfg(target_os = "android")]
mod android_fs;
// 「用户选的目标位置」的落地入口（picked_file 的写侧）：Android 的**保存**对话框同样给
// `content://` URI，`std::fs` 写它会得到 EROFS（真机实测）——这一层负责"先写缓存、再搬进 URI"。
mod plugin_budget;
pub mod plugin_host;
mod plugin_index;
mod plugin_validate;
mod plugins;
mod save_target;
// MCP **宿主面**（M1 · Task 5；R106=A：**进程内模块** ✓）：外部会话那一路**只**把调用转交给
// 唯一鉴权点 `plugins::dispatch_capability` ✓（自开库/自判权限由 `check-mcp-host-authz` 挡 ✓）。
mod mcp_host;
// ⭐ B1c（2026-10-29）：导出/下载**句柄表**与唯一落盘处（`exports/`）——纯内存、单次、TTL 120s、绑会话。
mod mcp_blobs;
// ⭐ B1c 收尾（2026-10-29）：**Rust → 前端**的请求/应答桥 —— 导出类能力（唯一实现是 TS）按句柄交付时
// 靠它把前端算好的字节取回来；⛔ 不在 Rust 里重写一份导出（两套实现会漂）。方法白名单 + 15s 超时。
mod frontend_tool;
mod properties;
mod search;
// 派生文本层的**唯一运输通道**（桌面）：TS 的索引代码靠它把 `attachment_text`/`chunks` 写进
// SQLCipher 库（桌面没有别的通道；Web 那边 TS 直接跑 sql.js）。纪律见模块头注释。
mod derived_transport;
// Android 专属：把 TLS 证书校验交给系统证书库。**不是可选项**——不做这一步，
// Rust 侧任何 HTTPS 一按就 panic（真机 logcat：`Expect rustls-platform-verifier to be initialized`）。
// 为什么是个独立模块、以及为什么要在两套 jni 之间做裸指针桥接，见模块头注释。
#[cfg(target_os = "android")]
mod tls_android;
// Android 专属：局域网发现要收 **UDP 广播/组播**，而 Android 在应用不持有
// `WifiManager.MulticastLock` 时会把这些入站帧过滤掉（2026-09-25 真机实测：两台手机同热点、
// ping 通、广播收不到；改成单播立刻生效 ⇒ 挡的就是这一层）。见模块头。
#[cfg(target_os = "android")]
mod lan_android;
// 跨网中继（relay）**客户端**那一侧（2026-10-09 第 1 期）—— 读配置 / 连接＋握手 / 许可窗口判定。
// ⚠️ 只有库级接入：⛔ 今天**没有**注册 Tauri 命令 ✗（那要同步 `commands.ts` ＋ `web.ts`，
//    门禁 `check-web-commands` 三个方向都查，而那两个文件不在本期写域内）—— 见模块头。
// `pub`（不是 `mod`）：这一层就是给下一期接线用的**库级接口** ⇒ 不这样做整模块全是 dead_code 警告 ✓
mod mac_lights;
pub mod relay_client;
mod security;
mod space_snapshot_client;
mod storage;
mod sync;
mod sync_core;
mod sync_core_daemon;
mod tags;
mod tempdir;
mod templates;
mod textnorm;
mod titlebar;
mod trash;
mod updates;
mod versions;
mod wiki_export;
mod windows;
mod workspace_io;
mod workspaces;

use db::Db;
use std::borrow::Cow;
use std::sync::Mutex;
use tauri::http::header::CACHE_CONTROL;
use tauri::webview::PageLoadEvent;
use tauri::{utils::config::Color, Manager, WebviewUrl, WebviewWindowBuilder};

/// Apply cache headers to the Tauri-served web resources so that a version
/// upgrade does not leave the WebView serving a stale `index.html` from cache.
///
/// - The app shell (`index.html`, manifest, root) gets `no-cache`, so the next
///   launch re-validates and pulls the freshly embedded shell after an update.
/// - Content-hashed assets under `/assets/` stay immutable+long-lived (they are
///   content-addressed, so a stale hash can never point at wrong content).
fn with_cache_headers(
    request: tauri::http::Request<Vec<u8>>,
    response: &mut tauri::http::Response<Cow<'static, [u8]>>,
) {
    let path = request.uri().path().to_string();
    let value = if path.starts_with("/assets/") {
        "public, max-age=31536000, immutable"
    } else {
        "no-cache"
    };
    if let Ok(header_value) = value.parse() {
        response.headers_mut().insert(CACHE_CONTROL, header_value);
    }
}

/// ⭐ 2026-10-09 修复（macOS 侧）：`generate_context!` 在整个 crate 里**只能展开一次** ✗
/// —— 每次展开都会发一份 `_EMBED_INFO_PLIST` ⇒ 两处（`run()` 与 `run_backup_once()`）
/// 会**链接期重复定义** ✗（`cargo build` 报 `symbol _EMBED_INFO_PLIST is already defined` ✓）。
/// ⇒ 收敛到这一个函数 ✓：调用点可以有多个，**宏展开只此一处** ✓（上下文语义不变 ✓）。
fn app_context() -> tauri::Context {
    tauri::generate_context!()
}

/// P3：⭐ **无头**跑一次备份 ⇒ 返回退出码（⛔ 不建窗口 ✓；⭐ 也不起周期线程 ✓）
///
/// ⚠️ 退出码口径（⭐ 与仓库的五档契约同向 ✓）：0 成功／1 失败／2 起不来／3 跳过（⭐ "跳过了"不是"通过" ✓）
///
/// ⭐ 2026-10-25：同一个入口现在也接 `--migrate-attachments-once`（整理附件布局）。
///    两条都**不建窗口**、都"跑完就退" ⇒ 共用这一处初始化（各自只调自己那一条 ✓）。
pub fn run_backup_once() -> i32 {
    use auto_backup::{CliMode, RunResult};
    let mode = cli_mode_of_args();
    if mode == CliMode::Normal {
        return 4; // ⭐ 不是无头调用 ⇒ 不该走到这里 ✓
    }
    let app = match tauri::Builder::default().build(app_context()) {
        Ok(a) => a,
        Err(e) => {
            eprintln!("[auto-backup] 无头启动失败：{e}");
            return 2;
        }
    };
    // ⭐ 无头路径用的是**裸 Builder** ✗ ⇒ 它不带 `run()` 那条链（插件 ＋ `.setup()` ✓）
    //    ⇒ ⭐ `Db` 不会有人托管 ✓ —— 这就是上一轮量到「数据库 5 秒内没就绪 ⇒ 包数 0」的根因 ✓
    //    ⇒ ⭐ 这里**照 `setup()` 里那三步**自己来 ✓（⛔ 不多复制别的：不建窗口、不起插件 ✓）
    // ⚠️ 先声明、后赋值（不是 `= None` 再覆盖）—— 否则会多一条 `value assigned is never read` 的警告
    //    （2026-10-25 实测：那条警告就是这么来的 ✓）
    let app_data_dir_for_migration: std::path::PathBuf;
    {
        use tauri::Manager;
        let app_data_dir = match db::resolve_app_data_dir(app.path().app_data_dir().ok()) {
            Some(d) => d,
            None => {
                eprintln!("[auto-backup] 拿不到应用数据目录（也没有 SHUYONOTE_DATA_DIR）");
                return 2;
            }
        };
        let conn = match db::init(app_data_dir.clone()) {
            Ok(c) => c,
            Err(e) => {
                eprintln!("[auto-backup] 初始化数据库失败：{e}");
                return 2;
            }
        };
        security::startup_lock(&conn);
        app.manage(Db(Mutex::new(conn)));
        app_data_dir_for_migration = app_data_dir;
    }
    // ⭐ 2026-10-25：**分岔只在最后一步**（初始化共用 ⇒ 两条无头路径的"能起得来"口径一致 ✓）
    // ⭐ 2026-10-25（真机事故）：给附件行补一次变更记录就退出
    if mode == CliMode::BackfillAttachmentChanges {
        let dir = app_data_dir_for_migration;
        let out = attachments::backfill_attachment_changes_all(&dir);
        eprintln!(
            "[attachments] 补变更记录：空间 {} ｜ 扫到附件 {} 行 ｜ 补了 {} 条 ｜ 打不开 {} 个{}",
            out.spaces,
            out.scanned,
            out.appended,
            out.unreadable.len(),
            if out.unreadable.is_empty() {
                String::new()
            } else {
                format!("（{}）", out.unreadable.join("、"))
            }
        );
        return 0;
    }
    if mode == CliMode::MigrateAttachments {
        let dir = app_data_dir_for_migration;
        return match attachments::migrate_legacy_layout(&dir) {
            Ok(out) => {
                eprintln!(
                    "[attachments] headless 布局整理：扫 {} ｜ 复制 {} ｜ 删除 {} ｜ 保留 {} ｜ 空目录回收 {} ｜ 读不到的空间 {}",
                    out.scanned,
                    out.copied,
                    out.deleted,
                    out.kept,
                    out.pruned,
                    out.unreadable_spaces.len()
                );
                for n in &out.notes {
                    eprintln!("[attachments]   · {n}");
                }
                for u in &out.unreadable_spaces {
                    eprintln!("[attachments]   ⛔ 读不到：{u}");
                }
                0
            }
            Err(e) => {
                eprintln!("[attachments] 布局整理失败：{e}");
                1
            }
        };
    }
    let r = tauri::async_runtime::block_on(backup::run_auto_backup_once(app.handle()));
    eprintln!("[auto-backup] headless {}", r.note());
    match r {
        RunResult::Ok { .. } => 0,
        RunResult::Failed { .. } => 1,
        RunResult::Skipped { .. } => 3,
    }
}

/// 本进程的启动模式（⭐ 收在一处 ⇒ `setup()` 与 `main.rs` 用同一口径 ✓）
pub fn cli_mode_of_args() -> auto_backup::CliMode {
    auto_backup::cli_mode(std::env::args().skip(1))
}

/// 生命周期日志的毫秒时间戳（与 `plugin_audit` 的 `at_ms` 同口径：Unix epoch ms）。
fn lifecycle_now_ms() -> u128 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}

/// ⭐ 2026-11-01（排查"更新笔记后应用自己退出"）：把**退出原因**写进 stderr（`tauri dev` 的日志里能看到）。
///
/// 为什么需要它：那次的日志只有 `[mesh]` 刷屏 + `tauri dev` 的 `exit code: 1`，
/// 分不清"用户关窗 / 另一个实例唤起 / 二次启动 / 程序化 exit / 被杀"。
/// 这里在每个可能触发退出的入口各打一行，**一行一个原因**，下次直接看日志即可：
///   - `start`：本次进程启动（带 pid，和退出行配对）
///   - `second_instance`：**另一个进程**启动了同名应用（single-instance 回调）——这是"被别的会话
///     启动/重启"的最直接证据
///   - `window_close_requested`：收到关窗请求（用户点 X / Alt+F4 / 别处 PostMessage WM_CLOSE）
///   - `window_destroyed`：窗口已销毁（退出前的最后一步）
///   - `exit_requested`：Tauri 决定退出（`code=None` 常是用户关最后一个窗口；`Some(_)` 是程序化 `AppHandle.exit`）
///   - `exit`：事件循环真正结束
fn log_lifecycle(kind: &str, detail: &str) {
    if detail.is_empty() {
        eprintln!("[lifecycle] {kind} at_ms={}", lifecycle_now_ms());
    } else {
        eprintln!("[lifecycle] {kind} {detail} at_ms={}", lifecycle_now_ms());
    }
}

/// P1（DEC-2 A，2026-11-08 拍板）：**托盘是否真的建起来了**。
///
/// ⚠️ 它不是"托盘句柄"（句柄由 Tauri 自己持有），只是一个**布尔读数**，给
/// `RunEvent::WindowEvent::CloseRequested` 用：只有托盘在，才敢把「关闭」改成「隐藏」。
/// 托盘建不起来（例如 Linux 没有 AppIndicator / 系统不支持）时若还隐藏窗口，
/// 进程就成了**关不掉也找不回来**的幽灵（Windows 上尤其致命）⇒ 那种情况按原样关闭。
#[cfg(desktop)]
#[derive(Clone, Copy)]
struct TrayReady(bool);

/// P1：建托盘/菜单栏图标 ＋ 菜单（**打开主窗口** / **退出**），返回是否建成。
///
/// 边界（这一片只做这一件事，⛔ 不新增第二条同步路）：
/// · 图标用 App 自己的：`default_window_icon()` 在 macOS 上取 `tauri.conf.json` 里第一个
///   `.png`（即 `icons/32x32.png`）；macOS 侧 `tray-icon` 会把它缩到菜单栏的 18pt。
/// · ⛔ **不做「立即同步」**：`sync_now` 是 `#[tauri::command]`（吃 `State<Db>`、由前端自己
///   刷新界面状态），从托盘直接调会绕开前端那份状态更新 ⇒ 那正是要求里说的"第二条同步路"。
///   等 P3-1a 把调度搬下来再接；⛔ 也不新增设置 UI、不碰 DB/同步协议/MCP。
/// · 失败**不阻断启动**：如实打一行，退回"关窗真的关"（见 [`TrayReady`]）。
#[cfg(desktop)]
fn setup_tray(app: &tauri::App) -> bool {
    use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
    use tauri::tray::TrayIconBuilder;

    let build = || -> tauri::Result<()> {
        let open = MenuItem::with_id(app, "tray-open", "打开主窗口", true, None::<&str>)?;
        let sep = PredefinedMenuItem::separator(app)?;
        let quit = MenuItem::with_id(app, "tray-quit", "退出 ShuyoNote", true, None::<&str>)?;
        let menu = Menu::with_items(app, &[&open, &sep, &quit])?;

        let mut builder = TrayIconBuilder::with_id("main-tray")
            .menu(&menu)
            .tooltip("ShuyoNote")
            .on_menu_event(|app, event| match event.id.as_ref() {
                "tray-open" => {
                    log_lifecycle("tray_open_main_window", "");
                    show_main_window(app);
                }
                // ⭐ 这是**唯一**的托盘退出路径：真退出（`app.exit(0)`），不是隐藏。
                //   与「关窗」严格分开 —— 关窗只隐藏，退出才停进程（要求 2 的原话）。
                "tray-quit" => {
                    log_lifecycle("tray_quit", &format!("pid={}", std::process::id()));
                    app.exit(0);
                }
                _ => {}
            });
        if let Some(icon) = app.default_window_icon() {
            builder = builder.icon(icon.clone());
        }
        builder.build(app)?;
        Ok(())
    };

    match build() {
        Ok(()) => true,
        Err(e) => {
            eprintln!("[tray] ⚠️ 托盘创建失败（关窗将退回「真的关闭」）：{e}");
            false
        }
    }
}

/// P1：把主窗口叫回来 —— 托盘「打开主窗口」与 macOS 点 Dock 图标**共用这一处**。
#[cfg(desktop)]
fn show_main_window(app: &tauri::AppHandle) {
    match app.get_webview_window("main") {
        Some(w) => {
            let _ = w.show();
            let _ = w.unminimize();
            let _ = w.set_focus();
        }
        None => log_lifecycle("show_main_window_missing", "找不到 label=main 的窗口"),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // ⭐ **P3-1b（task-59）**：`--sync-core-daemon` 无头 daemon 分流 —— **必须在任何
    //   Tauri / 单实例初始化之前**（与 `plugin_host::HOST_FLAG` 同款）。没有这个 flag
    //   ⇒ 这一句只做一次纯参数判断，后面逐字走原来那条启动路（⛔ 不建锁/不起任务）。
    if sync_core_daemon::is_daemon_flag(std::env::args().skip(1)) {
        std::process::exit(sync_core_daemon::run_daemon());
    }
    // M11.13 阶段 1：**宿主子进程分流必须在最前面**——在任何 Tauri / 单实例初始化之前。
    // 放在后面会出两个真实后果（见方案 §7）：macOS 上多一个 Dock 图标；single-instance
    // 插件把子进程当成"第二个实例"，于是用户开第二个窗口时被"唤起已有窗口"。
    //
    // 子进程是**纯解释器**：不碰数据库、不拿解密密钥、没有路径，只跑插件 JS 并把结果
    // 回给父进程（能力调用在阶段 1 是假应答，阶段 2 起改成 RPC 回父进程）。
    if std::env::args().any(|a| a == plugin_host::HOST_FLAG) {
        std::process::exit(plugin_host::serve_stdio());
    }
    // 与下面的 exit 行配对：判断"这个 pid 是正常运行中被关的，还是根本没起来就被单实例顶掉"。
    log_lifecycle("start", &format!("pid={}", std::process::id()));

    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        // fs 插件：**不是为了给前端开文件 API**（capabilities 里没授它任何权限，前端调不动），
        // 而是为了 `picked_file` 能在 Android 上用它的 `Fs::open`——那一条经 Kotlin 的
        // `ContentResolver` 取 fd，能打开选择器给的 `content://` URI。桌面侧它的 `open`
        // 就是 `std::fs::OpenOptions`，等价，不受影响。
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init());

    // Android 专属：我们自己的本地插件（Kotlin 类由
    // `scripts/android-mobile-shell.mjs` 注入到 `gen/`）。它只回答一个问题——
    // 「这个 `content://` URI 叫什么名字、是什么类型」。
    //
    // 为什么非要自建：选择器只把 URI 字符串交出来（`tauri-plugin-dialog` 的
    // `DialogPlugin.kt::createPickFilesResult` 里只有 `uris.add(uri.toString())`），
    // 而 URI 尾段在 MediaStore/Downloads 上是 **id 不是名字** ⇒ 名字只有
    // `ContentResolver` 知道。走官方扩展点（`register_android_plugin`）是
    // `tauri-plugin-fs`/`-opener`/`-dialog` 同款做法，Rust 侧因此能同步问 Kotlin。
    // 桌面**完全不注册**（`#[cfg]`），连这个类型都不存在。
    #[cfg(target_os = "android")]
    let builder = builder.plugin(android_fs::plugin());

    // **深链在移动端也要注册**（桌面那份在下面的 `#[cfg(desktop)]` 块里，顺序有讲究）。
    // Android 上系统把 `shuyonote://…` 作为 intent 交给 Activity，插件的移动实现读走它并 emit
    // **同名事件** `deep-link://new-url`；再由 `deeplink::attach` 转成前端在听的
    // `deep-link-new-url`，所以语义分派（`page` / `save` / `test/…`）**两条路共用一套**，
    // 不需要各写一遍。
    //
    // **不要在这里直接写 `tauri_plugin_deep_link::init()`**：注册与接线必须成对出现，
    // 走 `deeplink::plugin()` 才能被 `scripts/check-deep-link.mjs` 和接线那一句一起守住。
    // （曾经这里直接调 `init()`、而 `attach` 是 `#[cfg(desktop)]`，结果手机上插件 emit 了
    // 却没人接：点深链完全没反应。）
    #[cfg(mobile)]
    let builder = builder.plugin(deeplink::plugin());

    // 桌面专属插件：移动端（Android/iOS）不适用，仅在桌面注册。
    // - deep-link：交付通道 `shuyonote://`。**只做 OS 层**（注册 scheme / 被唤起 /
    //   已有实例转发 / 把整条 URL 原样交给前端），语义解析在前端 src/lib/deepLink.ts。
    //   scheme 名单在 tauri.conf.json > plugins > deep-link > desktop > schemes，
    //   打包时 tauri-cli 会把它映射给 bundler，由 NSIS 模板写注册表（见 docs）。
    // - single-instance：只为 windows/macos/linux 实现（移动系统本身保证单实例），
    //   移动端引用其 `init` 会编译报 `cannot find function init`。
    // - updater：依赖桌面更新机制（移动端走应用商店更新）。
    #[cfg(desktop)]
    let builder = {
        // ⚠️ **`deep-link` feature 必须开**（见 Cargo.toml）。Windows 上系统唤起深链的
        // 方式是"起一个新进程、URL 作为唯一命令行参数"；没有这个 feature，回调里
        // **不会**把 argv 喂给 deep-link 插件，那条 URL 就被丢掉——而窗口照样会被还原，
        // 于是表现成"应用醒了，但什么也没发生"（最难查的那种：看起来像解析失败）。
        // 开了之后顺序是：插件先 `handle_cli_arguments` ⇒ 入队 + emit，然后才是
        // 「还原窗口 + 抢焦点」。
        let single_instance = tauri_plugin_single_instance::init(|app, args, _cwd| {
            // ⭐ 2026-11-01：第二实例回调 —— 先记一行（含 argv）。如果"应用自己退出"其实是**另一个
            //   进程/会话启动了同名应用**，这行就是最直接的证据（谁先谁后看 at_ms 与 pid）。
            log_lifecycle("second_instance", &format!("args={args:?}"));
            // `_args` 不用自己解析：`deep-link` feature 已经把 URL 送进 deeplink
            // 模块的队列并 emit 出去了，这里只负责让用户**看见**窗口。
            // ⭐ 2026-10-09（task-10 ③）**追加**：`args` 里还有一条 `--import <文件>`（Windows 文件关联那一半）——
            //    deep-link 只认 URL、认不出本地路径 ⇒ 它此前被丢掉 ✗；这里交给 `office_import` 认 ✓
            //    （⛔ 单实例守卫仍由本插件负责 —— 下面那段"禁止多开"的注释口径不变 ✓）。
            // ⭐ task-14（2026-11-01）：**office-import 被停用 ⇒ 不转交**（这一条 OS 唤起入口是真的被关上，
            //    ⛔ 不是"先转交、再让界面假装拦一下" ✗）。真正解析 `.docx` 的是 TS 那条链，Rust 只负责
            //    把路径带过去 ⇒ 「不转交」就是这里唯一能真拦的动作。界面侧那条 guard 照旧负责给人话
            //    （用户从应用内发起时能读到"已禁用"）；这一条被丢掉时只留一行可诊断的日志。
            if abilities::office_import_allowed(app) {
                office_import::forward_import_args(&args, |p| {
                    let _ = tauri::Emitter::emit(app, office_import::IMPORT_EVENT, p.to_string());
                });
            } else {
                log_lifecycle(
                    "office_import_skipped_disabled",
                    "第二个实例带来的 --import 请求被丢弃（能力页里 office-import 处于禁用状态）",
                );
            }
            //
            // 唤起已有实例到前台：先还原最小化窗口，再抢焦点。否则二次启动时最小化的
            // 实例只是被 set_focus，不会取消最小化/前置，用户以为没响应用户。
            fn raise(w: tauri::WebviewWindow) {
                let _ = w.unminimize(); // 最小化 → 还原
                let _ = w.show(); // 确保显示（可能在托盘/隐藏）
                let _ = w.set_focus(); // 抢焦点到前台
            }
            if let Some(w) = app.get_webview_window("main") {
                raise(w);
            }
        });
        let updater = tauri_plugin_updater::Builder::new().build();

        // 单实例：禁止多开。ShuyoNote 是本地优先单库（meta.db 一个 device_id /
        // token / auth_sessions），多实例会互相覆盖 token、device 绑定冲突（同机多实例
        // 各自登录 = 之前 zhaizy/cnzen001 那类 403）。第二个实例启动时唤起第一个。
        //
        // ## 与 deep-link 的注册先后：**与成败无关**
        //
        // 上一轮我怀疑"谁先注册"会决定"应用已开着时再点链接有没有反应"。查代码后否掉了，
        // 理由是一条**结构性**的、不是靠试出来的：
        //
        // - 所有插件的 `setup` 都在 `App::run()` 内、**窗口与事件循环起来之前**按序同步执行
        //   （tauri 的 plugin 初始化路径），所以等任何 WM_COPYDATA 回调可能发生时，
        //   两个插件的托管状态都已建好；
        // - `single-instance` 的 `deep-link` feature 是在**回调执行时**才
        //   `app.try_state::<DeepLink<R>>()` 取插件的 —— 运行时查状态，不是注册时绑定。
        // - 因此顺序不进入这条因果链。**真正会让第二次点击静默失效的是不开那个 feature**
        //   （见 Cargo.toml）：回调照跑、窗口照样还原，只有 URL 没了。
        //
        // 真机三步跑的是**下面这个默认顺序**（deep-link 先）。留着这个常量是为了
        // "需要时能一行切到另一种顺序再验一遍"，**不是**因为顺序可疑。
        const DEEP_LINK_REGISTERED_FIRST: bool = true;
        let builder = builder.plugin(updater);
        if DEEP_LINK_REGISTERED_FIRST {
            builder.plugin(deeplink::plugin()).plugin(single_instance)
        } else {
            builder.plugin(single_instance).plugin(deeplink::plugin())
        }
    };

    builder
        // E1 attachment at-rest decryption-on-serve: `convertFileSrc(path, "attachment")`
        // produces a platform-correct `attachment://`/`http://attachment.localhost` URL;
        // this handler percent-decodes the target path, validates it is under the app's
        // attachments dir, reads the (possibly session-key encrypted) bytes and returns
        // them decrypted — so the WebView renders plaintext WITHOUT writing it to disk.
        .register_uri_scheme_protocol("attachment", |ctx, request| {
            use percent_encoding::percent_decode;
            use std::path::{Component, Path};
            use tauri::http::header::{ACCESS_CONTROL_ALLOW_ORIGIN, CONTENT_TYPE};
            let raw_path = request.uri().path().as_bytes();
            let decoded = percent_decode(if raw_path.len() > 1 { &raw_path[1..] } else { raw_path })
                .decode_utf8_lossy()
                .into_owned();
            let app = ctx.app_handle();
            let data_dir = db::resolve_app_data_dir(app.path().app_data_dir().ok());
            let attachments_dir = data_dir.as_ref().map(|d| d.join("attachments"));
            // Validate the target is inside the attachments dir. A lexical
            // `starts_with` is NOT a boundary (it doesn't normalize `..`), so:
            // 1) reject any `..` path component outright, and
            // 2) canonicalize both sides and compare the resolved paths.
            let ok = attachments_dir
                .as_ref()
                .and_then(|ad| ad.canonicalize().ok())
                .and_then(|canon_ad| {
                    let p = Path::new(&decoded);
                    if p.components().any(|c| matches!(c, Component::ParentDir)) {
                        return None;
                    }
                    let canon = p.canonicalize().ok()?;
                    canon.starts_with(&canon_ad).then_some(())
                })
                .is_some();
            if !ok {
                return tauri::http::Response::builder()
                    .status(403)
                    .body(Cow::Owned(Vec::new()))
                    .unwrap();
            }
            let raw = std::fs::read(&decoded).unwrap_or_default();
            // ⭐ **2026-10-27（owner：「修」）**：钥匙按**这个附件所属的空间**取 ——
            //   旧写法拿的是"连接自己"的钥匙；活动空间切走之后连接还停在旧空间 ⇒ 拿到 `None`
            //   ⇒ 把盘上密文当明文交给 WebView（图片/PDF 就成了打不开的乱码文件）。
            let key = {
                let db = app.state::<Db>();
                let c = db.0.lock().expect("db mutex poisoned");
                let space = attachments::active_space_id(&c);
                data_dir
                    .as_deref()
                    .and_then(|d| security::key_for_space(d, &space))
            };
            // ⭐ **2026-10-27（owner：「修」）**：拿不到钥匙、盘上却是**密文** ⇒ 403（⛔ 不把密文交给 WebView ✗）。
            if key.is_none() && security::looks_like_attachment_ciphertext(&raw) {
                return tauri::http::Response::builder()
                    .status(403)
                    .header(CONTENT_TYPE, "text/plain; charset=utf-8")
                    .body(Cow::Owned(
                        "这一件在盘上是密文，但本会话拿不到这个空间的钥匙 —— 先在应用里解锁该空间"
                            .as_bytes()
                            .to_vec(),
                    ))
                    .unwrap();
            }
            let out = security::decrypt_attachment_bytes(key.as_ref(), &raw).unwrap_or(raw.clone());
            let ext = Path::new(&decoded)
                .extension()
                .map(|e| e.to_string_lossy().to_string())
                .unwrap_or_else(|| "bin".to_string());
            let mime = match ext.as_str() {
                "png" => "image/png",
                "jpg" | "jpeg" => "image/jpeg",
                "gif" => "image/gif",
                "webp" => "image/webp",
                "svg" => "image/svg+xml",
                "pdf" => "application/pdf",
                _ => "application/octet-stream",
            };
            // The app shell (http://tauri.localhost in prod / localhost:1420 in dev)
            // fetches these URLs cross-origin. Without ACAO the browser blocks the
            // response and the PDF/image fails to load. Echo the caller's origin if
            // it is one of our app origins (attachment URLs are content-addressed and
            // unguessable, so we do NOT use `*`).
            let origin = request
                .headers()
                .get("origin")
                .and_then(|v| v.to_str().ok())
                .map(|s| s.to_string());
            let allow_origin = match origin.as_deref() {
                Some(o)
                    if o.starts_with("http://tauri.localhost")
                        || o.starts_with("http://127.0.0.1")
                        || o.starts_with("http://localhost") =>
                {
                    o
                }
                _ => "http://tauri.localhost",
            };
            tauri::http::Response::builder()
                .header(CONTENT_TYPE, mime)
                .header(ACCESS_CONTROL_ALLOW_ORIGIN, allow_origin)
                .body(Cow::Owned(out))
                .unwrap()
        })
        .setup(|app| {
            // 临时目录**最先**定向：Android 上 `std::env::temp_dir()` 就是 `/tmp`，而 Android
            // 根下没有 `/tmp` ⇒ 晚一步就会有调用点先踩坑（真机症状是「建临时目录失败」，
            // 原因离症状很远，见 `tempdir.rs` 的模块注释）。放最前面还顺带保证：下面任何
            // 一句提前 return，临时根也已经是好的。
            match app.path().app_cache_dir() {
                Ok(cache) => tempdir::init(cache.join("tmp")),
                Err(e) => eprintln!(
                    "[tempdir] 拿不到应用缓存目录：{e}；临时文件将退回系统临时目录（Android 上必然失败）"
                ),
            }

            // 深链接线：建队列 → 补收冷启动那一次 → 订阅后续。
            //
            // 必须放在**本 setup 的最前面**，而且不能挪进 `deeplink::plugin()`：
            // 插件的 `init()` 返回 `TauriPlugin<R, Option<Config>>`，而那个 `Config`
            // 没有公开导出，所以没法自己用 `Builder` 复刻它的 setup（试过，见
            // deeplink.rs 里那段 panic 记录）。放在这里还能顺带保证：下面任何一句
            // 提前 return，都不会让深链处于"注册了但没人接"的半截状态。
            // **两个平台都接线**：桌面靠 argv、Android 靠 intent，但都收敛到同一条
            // "先入队再 emit"（来源与对照表见 deeplink.rs 的 attach 文档）。
            // 曾经这里带 `#[cfg(desktop)]`，手机上是"注册了但没人接"。
            deeplink::attach(&app.handle());

            // ⭐ 2026-10-09（task-10 ③）**追加 1 行**：Office 导入那条 `--import <文件>` 的**冷启动交付** ——
            //    `main.rs` 早在 `run()` 之前就把路径记进本进程了 ✓（app 那时还没建 ⇒ 只能记、不能发 ✓）；
            //    发（emit）必须等 app 建好 ⇒ 位置只能是**紧接上面那行深链补收** ✓（同族：都是"补收冷启动那一次" ✓）。
            //    ⚠️ 第二个实例那一路在单实例回调里（`lib.rs:346` 那段 ✓）；两条最终都落到同一个事件名 ✓。
            // ⭐ task-14（2026-11-01）：office-import 被停用 ⇒ **不交付、并把队列丢掉**（与上面第二个实例
            //    那条同一个理由：真正解析 `.docx` 的是 TS 链，Rust 能做的是"不把路径带过去"）。
            //    ⚠️ 丢弃是**故意的**：留着队列的话，用户之后一启用它会突然冒出来建一页 —— 那才是意外。
            if abilities::office_import_allowed(app.handle()) {
                office_import::deliver_pending(|p| { let _ = tauri::Emitter::emit(app, office_import::IMPORT_EVENT, p.to_string()); });
            } else {
                log_lifecycle(
                    "office_import_skipped_disabled",
                    "冷启动的 --import 请求被丢弃（能力页里 office-import 处于禁用状态）",
                );
                let _ = office_import::take_pending_imports();
            }

	// P1 自动备份：⭐ 启动时先跑一轮，然后按间隔再看
	//（P1 逐字＝「调度器（启动触发 ＋ 每 24h）」✓）
	// ⚠️ 间隔与轮询都可用环境变量缩短 ⇒ 本机能把 P1 的端到端判据真的跑一遍 ✓
	//    （不设时：每 24h 才真跑一次、每 3600s 醒一次 ✓）
	{
	    let handle = app.handle().clone();
	    let secs = |k: &str, d: u64| -> u64 {
	        std::env::var(k).ok().and_then(|v| v.parse().ok()).unwrap_or(d)
	    };
	    let interval = secs("SHUYONOTE_AUTO_BACKUP_INTERVAL_SECS", auto_backup::DEFAULT_INTERVAL_SECS);
	    let tick = secs("SHUYONOTE_AUTO_BACKUP_TICK_SECS", 3600);
	    auto_backup::spawn_loop(auto_backup::MemoryStore::default(), interval, tick, move || {
	        let r = tauri::async_runtime::block_on(backup::run_auto_backup_once(&handle));
	        // ⭐ 目标要求「可读读数/日志」⇒ 每轮都打一行固定形状的日志（`[auto-backup] …` ✓）
	        eprintln!("[auto-backup] {}", r.note());
	        r
	    });
	}

            // PDFium 动态库在**打包形态**下的所在目录。必须在这里登记：
            // Tauri 在 Linux 上 `resource_dir` ≠ 可执行文件目录（deb = `/usr/lib/<id>`、
            // AppImage = `$APPDIR/usr/lib/<id>`），而库正是被 `tauri.linux.conf.json`
            // 的 `bundle.resources` 映射进那个目录的 ⇒ 不登记的话 Linux 发行包上
            // `library_dir()` 只会探 exe 同目录，真机症状是「找不到 PDFium 动态库」。
            // （Windows 上是重复探测，无害；拿不到只影响"切到 PDFium"那条路，不影响启动。）
            match app.path().resource_dir() {
                Ok(dir) => pdfium_native::set_resource_dir(dir),
                Err(e) => eprintln!("[pdfium] 拿不到资源目录：{e}；打包形态可能找不到 PDFium 动态库"),
            }

            let app_data_dir = db::resolve_app_data_dir(app.path().app_data_dir().ok())
                .ok_or_else(|| std::io::Error::other("拿不到应用数据目录（也没有 SHUYONOTE_DATA_DIR）"))?;
            // ⭐ **P3-1b 第二/三小步（task-60/61）**：**单写者锁 —— 必须在本进程打开任何库之前拿到**。
            //   · 读锁信息后：只有 role=daemon 且 pid 活着 ⇒ **弹确认**"停止 daemon 并继续"；
            //     用户 Yes 才 TERM ＋ ≤5s 重抢；app/unknown/死 pid ⇒ **不杀**、只可读报错；
            //   · 成功 ⇒ 锁 **托管进 app**（只在进程退出时 Drop；⛔ 不许提前释放）；
            //   · 失败 ⇒ 不 restore / 不 init DB，`exit(1)` ＋ setup 返回 Err。
            //   ⛔ 这一格是"不会两个进程同时开库"的唯一保证：App 与 daemon 抢**同一个文件**。
            let db_lock = match sync_core_daemon::acquire_for_app_or_exit(app, &app_data_dir) {
                Ok(l) => l,
                Err(code) => {
                    app.handle().exit(code);
                    return Err(std::io::Error::other(format!(
                        "单写者锁被占用（退出码 {code}）"
                    ))
                    .into());
                }
            };
            app.manage(db_lock);
            // ⭐⭐ **2026-10-28（owner：「本机备份 全空间打包，要能原样恢复」）**：
            //   「原样恢复」是**重启生效**的 —— 在**打开任何库之前**把 staging 换上来
            //   （当前数据整份挪到 `restore-prev-<毫秒>/`，⛔ 不删 ✗）。失败不影响启动（如实打一行）。
            match crate::backup::apply_staged_restore(&app_data_dir) {
                Ok(Some(note)) => eprintln!("[restore] {note}"),
                Ok(None) => {}
                Err(e) => eprintln!("[restore] ⚠️ 暂存的恢复没应用成（按原样继续启动）：{e}"),
            }
            let conn = db::init(app_data_dir).map_err(|e| {
                eprintln!("failed to init db: {e}");
                std::io::Error::other(e.to_string())
            })?;

            // ⭐ 2026-11-07（owner：「要更彻底的方案」）：把随包的 MCP 桥**复制到用户目录**
            // （`<app data>/mcp-bin/<版本>/`），自动填给客户端的就是那份 ⇒ 安装器更新时
            // **永远不碰运行中的桥**（它由外部 MCP 客户端长期占用，Windows 不允许覆盖运行中的 exe）。
            // 老配置仍指向安装目录那份 ⇒ 安装器侧另有「杀掉→改名腾位」兜底（`nsis/file-assoc-hooks.nsh`）。
            // 只在打包形态做（dev 构建继续用仓库里那份）；失败只打一行，行为退回旧口径。
            // ⭐ 2026-12-01（清理）：**历史残留清理与"是不是打包形态"无关** —— dev 也会清。
            //   来由：复制/清理原先整段都在 `#[cfg(not(debug_assertions))]` 里 ⇒ 开发机上
            //   `mcp-bin` 里的旧 `index.mjs` / `paths.mjs` / `.old-*` 永远不会被收掉（实测踩到）。
            //   复制本身仍只在打包形态做（dev 用仓库里那份）。
            if let Some(data) = crate::db::app_data_dir_ref() {
                crate::mcp_channel::cleanup_user_bridge_dir(&data);
            }
            // ⭐ 2026-12-01（owner 拍）：**新装默认「只读（当前空间）」** —— 只在"从没配置过"时播种；
            //   老用户的 config.json 存在 ⇒ 这里什么都不做。失败只打一行（⛔ 不挡启动）。
            if let Err(e) = crate::mcp_channel::ensure_first_run_config() {
                eprintln!("[mcp] 首启播种失败（不挡启动）：{e}");
            }
            #[cfg(not(debug_assertions))]
            {
                let res = app.path().resource_dir().ok();
                match mcp_channel::ensure_bridge_copy(res.as_deref()) {
                    Some(p) => println!("[mcp] 桥已复制到用户目录：{}", p.display()),
                    None => eprintln!("[mcp] 桥复制到用户目录失败（退回安装目录那份）"),
                }
            }
            // E1: if workspace encryption is enabled, default to the locked state on
            // launch so the passphrase must be re-entered before any encrypted sync.
            security::startup_lock(&conn);
            app.manage(Db(Mutex::new(conn)));
            // ⭐ P3-1a 第三刀（task-55）：Rust sync_core 调度器 —— **默认关闭**，
            //   只有 `SHUYONOTE_SYNC_CORE=1/true/on` 才启动（缺省该函数立刻返回，零行为变化）。
            crate::sync_core::start_if_enabled(app.handle());
            // ⭐⭐ **2026-10-26（移动端局域网同步）**：⭐ 手机/平板**没有桌面那张「设备直连」设置卡** ✗
            //   （owner 2026-10-14 把那张卡删了）⇒ 移动端要在**启动时**把设备直连的两样前置备好，
            //   否则发现层永远不发言（`should_run_discovery` 恒假）⇒ 手机在「附近的设备」里
            //   **一台都看不到**、配对屏也配不了 ✗（真机根因，见 `sync::ensure_mobile_mesh_defaults` ✓）。
            //
            //   ⚠️ **只在 `cfg(mobile)` 下做** ✗：桌面版保持「用户不配就不广播」（隐私/噪音口径不变 ✓）。
            //   ⚠️ 失败**只记一行**、不挡启动（与发现层同一条纪律 ✓）。
            //   ⚠️ 锁只在这一小块里拿（下面 `lan_state::start` 自己会再拿一次 ⇒ 必须先 drop ✓）。
            #[cfg(mobile)]
            {
                let db = app.state::<Db>();
                let c = db.0.lock().unwrap_or_else(|e| e.into_inner());
                match crate::sync::ensure_mobile_mesh_defaults(&c) {
                    Ok(()) => eprintln!(
                        "[mesh] 移动端：局域网直连前置已就绪（监听地址 ＋ 同步组名）⇒ 发现层会开始发言"
                    ),
                    Err(e) => eprintln!(
                        "[mesh] 移动端：局域网直连前置没备好（发现层这一轮不会发言，其余功能不受影响）：{e}"
                    ),
                }
            }
            // 甲-1 接线第 1 件（2026-09-25）：**启动时就把局域网发现的循环拉起来**。
            //
            // ⚠️ 为什么必须在**这里**（而不是等界面第一次 `lan_status`）：发现层要在
            // **每次同步请求**之前就有对端表（`sync::effective_base` 读的就是它）—— 若等用户
            // 打开同步面板才起，那"面板没开过"的会话里**永远不会有局域网路由**，而现象是
            // "装好了却一直走公网"（没有报错、没有日志、`cargo test` 也照绿）。
            //
            // ⚠️ 起它**不等于开始广播**：循环每轮重读"绑了同步的空间数"（`should_enable`），
            // 一个都没绑 ⇒ 开关是关的 ⇒ **不发一条公告**（用户看不见，但那是隐私与噪音的两重错）。
            // 绑不上 UDP（端口被占 / 系统限制）⇒ 只记一行日志，**不挡同步**（发现层是加分项）。
            if let Err(e) = lan_state::start(app.handle().clone()) {
                eprintln!("[lan] 发现层没起来（同步不受影响，照旧走配置地址）：{e}");
            }
            // 方向②（桥 → App，App 当服务端）的**宿主面那半通道**（2026-10-01 ✓，Task 5 笔记 §8）：
            // ⚠️ **默认关** ✓：开关可以是 ① 环境变量 `SHUYONOTE_MCP_SWITCH=on`（判据/开发 ✓）
            // 或 ② 设置面板写下的 `<app data>/mcp/config.json`（R89 的开关 ✓）—— 两者任一为真才算开 ✓。
            // 起来了也只绑 `127.0.0.1`（临时端口 ✓）＋ 每次会话一次性令牌 ✓ ⇒ 出不了本机 ✓。
            // 与上面那条同一条纪律：**起不来不挡应用**（只是这条通道不通 ✓）—— 但要**说清**（否则
            // "开关开了却没作用"会一点线索都没有 ✓）。
            //
            // ⚠️ 2026-10-06（M1 收口）删掉了这里原来的 `if resolve_config().is_some()` 守卫 ✗ ——
            //    它只认**环境变量**，于是"设置面板打开开关"这条路上，这段代码**根本不会跑** ✓
            //    （实测：面板写完 `config.json(enabled:true)` 重启 ⇒ 端口文件一直不出现 ✓）。
            //    现在由 `start_if_enabled()` 自己判"开不开"（env **或** 配置文件 ✓）。
            // ⭐ M2（施工单 Task W3）：**外部草稿的出口** —— 宿主面只把草稿**转交**给前端 ✓，
            //    落库仍然只有 `src/lib/ai/apply.ts` 一处 ✓（⛔ 宿主面绝不自己建页 ✗）。
            //    免确认开关开着时，事件里带 `auto_apply: true` ⇒ 前端不再弹确认框、直接走同一条落库路 ✓。
            {
                let h = app.handle().clone();
                mcp_host::set_external_draft_sink(move |source, payload| {
                    use tauri::Emitter;
                    let _ = h.emit(
                        "mcp:external-drafts",
                        serde_json::json!({ "source": source, "payload": payload }),
                    );
                });
            }
            // ⭐ B1c 收尾：**前端桥出口** —— 能力层（`export.markdown` / `export.docpackage`）需要前端
            // 用现成的 TS 实现算字节，这里装上事件出口（与上面草稿出口同一处、同一形态）。
            {
                let h = app.handle().clone();
                // ⭐ 2026-10-31（WorkBuddy 评估修）：出口**不再吞错** —— emit 失败（窗口已销毁/
                // 事件系统不可用）⇒ 把原因交回能力层，由它**立刻**报 `frontend_unavailable: <原因>`，
                // ⛔ 不许变成"没人应答"再空等 5 秒超时。stderr 诊断保留（失败原因也出现在应用日志里）。
                frontend_tool::set_emitter(move |event, payload| {
                    use tauri::Emitter;
                    // ⚠️ 2026-11-08 真机定位：这里原先把 payload（已经是 JSON 字符串）再 `to_string()`
                    //   ⇒ 前端收到的 payload 是**字符串**，`req.method` 读不到 ⇒ 回执永远不发 ⇒ 5s 超时。
                    //   改成发**对象**（与草稿出口 `mcp:external-drafts` 同一形态）。
                    let v: serde_json::Value = serde_json::from_str(payload)
                        .unwrap_or(serde_json::Value::String(payload.to_string()));
                    h.emit(event, v).map_err(|e| {
                        eprintln!("[mcp] 前端桥事件发送失败（{event}）：{e}");
                        e.to_string()
                    })
                });
            }
            match mcp_channel::start_if_enabled() {
                Some(addr) => println!("[mcp] 宿主面通道已起：{addr}（只绑回环 ✓，端口已写到公布文件 ✓）"),
                None => {
                    if mcp_channel::is_enabled() {
                        eprintln!("[mcp] 通道开关是开的，但监听没起来（端口被占？）—— 这条通道不通 ✓");
                    }
                }
            }
            // 聚合邮箱定时收取：后台轮询未读数并推事件给前端（WebView 最小化时
            // 会节流 JS timer，所以放在 Rust 侧做）。**桌面专属**，见 mod email 的说明。
            #[cfg(desktop)]
            {
                app.manage(email::EmailPollState::default());
                email::start_email_poller(app.handle().clone());
            }
            // Seed a bundled demo plugin so the plugin system has something to load.
            let _ = plugins::ensure_demo_plugin(&app.handle());

            // The main window is built in code so we can attach the resource
            // cache-header hook (config-created windows can't). Its label is
            // "main" to match the `default` capability and the rest of the app.
            let version = app.package_info().version.to_string();
            let url = WebviewUrl::App("index.html".into());
            let main_builder = WebviewWindowBuilder::new(app, "main", url)
                .title(format!("ShuyoNote 数友笔记 · v{version}"));
            // ⚠️ 2026-10-23（真机读数定死根因）：`inner_size(1200, 800)` 原来是**无条件**的 ⇒
            // iOS 上窗口也被建成 1200×800（真机探针：`innerWidth=1200 innerHeight=800`，
            // 而 `screen=[402,874]`）⇒ CSS `@media (max-width:768px)` 为 false ⇒ 手机上
            // 渲染的是**桌面布局**（手机 tab 栏不出现）。这就是 owner 报的「iOS 上还是桌面界面」。
            // ⇒ 尺寸只在桌面给；移动端交给系统（窗口默认铺满屏幕）。
            #[cfg(desktop)]
            let main_builder = main_builder.inner_size(1200.0, 800.0);
            // 自绘标题栏（前端 <TitleBar />）。做成无边框而不是保留系统栏，
            // 是为了让顶栏能显示「当前页面 · 空间」并与应用配色连成一体。
            // 用户可在 设置 → 外观 关掉，前端会运行时 setDecorations(true)
            // 恢复系统标题栏——因为 Windows 上无边框要自己接管 Aero Snap
            // 与边缘 resize，万一某台机器手感不对得有退路。
            // ⚠️⚠️ 2026-10-10（**真事故**，owner 报"标题栏一条都没有"）：这里原来是
            // `decorations(false)` ✗，上面那段注释假定"用户可在设置里关掉自绘栏、
            // 前端运行时 `setDecorations(true)` 恢复系统标题栏" —— ⭐ **那条恢复在真机上不成立** ✗：
            // 无边框窗口创建之后再运行时切 `decorations`，Windows 上往往要重建窗口
            // ⇒ 实测 `setDecorations(true)` **不报错、也不生效** ✓
            //   （几何读数 `NC top = 7` 物理像素 ✗，而真标题栏该 ≥46 ✓）；
            //   同时前端 `custom` 的出厂默认曾是 false ✗
            // ⇒ **两个开关同时为假 ⇒ "一条标题栏都没有"是可达状态** ✗（owner 看到的正是它 ✓）。
            // ⇒ 改成 `true`：**默认就有系统标题栏** ✓ ⇒ 那个可达状态**结构性消失** ✓。
            //   自绘栏（前端 `<TitleBar />`）改为**用户显式开启** ✓ —— 那时前端调
            //   `setDecorations(false)`，方向是"**从有到无**"✓，与上面那条不可靠的
            //   "从无到有"**不是同一件事** ✓（owner 2026-10-10 拍 A：默认系统栏 ✓）。
            // 注意：`decorations` 是桌面概念，移动端（Android/iOS）的 builder 无此
            // 方法（窗口装饰由系统管理），故按平台条件编译——与下面 drag_and_drop 同款写法。
            #[cfg(desktop)]
            let main_builder = main_builder.decorations(true);
            // ⭐ 2026-10-23（owner 报「系统标题栏好丑」）：macOS 走**原生透明标题栏**。
            //
            // 形态＝Finder / 系统应用那一套：标题栏透明、内容铺到窗口顶端、红绿灯浮在
            // 内容之上、标题文字隐藏。这样就不会再顶着一条"白色空条"——顶栏底色改由
            // 各列**自己的背景**提供（左竖条/侧栏灰、主区白）：前端 CSS `.is-macos` 把
            // 每列内容整体下移 28px（红绿灯占位），`<TitleBar>` 在 macOS 且未开自绘栏时
            // 渲染一条可拖拽的 `.mac-titlebar`（Overlay 下**必须**自己提供 drag-region，
            // 否则窗口拖不动 —— tauri 文档原话）。
            // ⛔ Windows 不走这条：那边仍是「默认系统栏 + DWM 染色」（`titlebar.rs`），
            //    自绘栏（`customTitleBar`）那条 `decorations(false)` 的路也一个字不动。
            // 标题栏：透明 Overlay + 隐藏文字（内容铺到窗口顶端，见 App.css `.is-macos`）。
            // 红绿灯由前端自绘（系统那三颗在窗口构建后被 `mac_lights` 藏掉）——
            // 原生尺寸 macOS 不给改，`traffic_light_position` 实测在这套窗口上也不生效，
            // 详见 `src/mac_lights.rs` 模块头。
            #[cfg(target_os = "macos")]
            let main_builder = main_builder
                .title_bar_style(tauri::TitleBarStyle::Overlay)
                .hidden_title(true);
            // ⚠️ 2026-11-09（真机：拖文件进窗口**完全没反应**，连 Tauri 事件都没有）：
            //   这里原先开着 `#[cfg(windows)] main_builder.drag_and_drop(false)`（为了
            //   `data-tauri-drag-region` 能拖窗口）⇒ tao 跳过 `OleInitialize` ⇒ wry 的
            //   `RegisterDragDrop` 注册失败（静默）⇒ **OS 拖拽事件一条都收不到**。
            //   现在**不再关**（默认 true）：tao 会 `OleInitialize` 并装 IDropTarget，
            //   wry/tauri 也装自己的 handler ⇒ 前端能收到 `onDragDropEvent`。
            //   代价如实记：Windows 上 `data-tauri-drag-region`（自绘标题栏拖窗）可能失效；
            //   默认标题栏是**系统**的（decorations(true)），自绘标题栏是用户显式开的选项。
            let _window = main_builder
                // 关键注释：Windows 上 dragDropEnabled 默认 true，此时
                // data-tauri-drag-region 不生效（标题栏拖不动）。这里显式关掉，
                // 文件视图挂载时前端临时打开（api.setDragDropEnabled(true)）。
                // 关键：Windows 上必须 dragDropEnabled=false，data-tauri-drag-region
                // 才生效（否则标题栏/PDF 头部都拖不动窗口——默认值 true 时 WebView
                // 把鼠标当文件拖入处理）。代价是 OS 文件拖入上传失效，因此文件视图
                // 挂载时会临时 setDragDropEnabled(true)，离开时再关（见 api.ts
                // setDragDropEnabled）。
                // Start hidden + brand-dark background: WebView2 cold-start shows a
                // white window before the HTML/SW/splash paints. We tint the
                // window to the splash's dark background and only reveal it once
                // the page has finished loading, so there's no white flash.
                .background_color(Color(11, 21, 51, 255))
                .visible(false)
                .on_page_load(|window, payload| {
                    if payload.event() == PageLoadEvent::Finished {
                        let _ = window.show();
                    }
                })
                .on_web_resource_request(with_cache_headers)
                // 开启调试控制台：正式版也能 Ctrl+Shift+I / F12 打开 WebView2
                // devtools，看 console 报错（排查 mermaid 等问题）。
                .devtools(true)
                .build()?;
            // macOS：把系统那三颗红绿灯藏掉 —— 它们改不了尺寸，而 owner 要"像微信那样小一号"
            // ⇒ 由前端 `<MacLights>` 自绘 10px 的小灯（见 `mac_lights` 模块头注释）。
            let _ = mac_lights::hide_native_traffic_lights(&_window);
            // 全屏/退出全屏时切换"原生灯 vs 自绘灯"：全屏里系统只在鼠标到顶部时把原生
            // 标题栏浮出来（微信同款），自绘灯在那条原生标题栏**下面**看不见 ⇒ 全屏改用原生灯。
            // （owner 2026-10-23：「最大化后，恢复工具栏也要有」/「那部分是空白」。）
            #[cfg(target_os = "macos")]
            {
                let handle = _window.clone();
                _window.on_window_event(move |event| {
                    if matches!(event, tauri::WindowEvent::Resized(_)) {
                        let full = handle.is_fullscreen().unwrap_or(false);
                        let _ = mac_lights::set_native_traffic_lights_visible(&handle, full);
                    }
                });
            }

            // Android：把 HTTPS 的证书校验交给系统证书库。**必须在任何 HTTPS 请求之前**——
            // reqwest 在没初始化时是 **panic 不是报错**。放在这里是因为要从 WebView 才能
            // 拿到 JNI env 与 Activity（`jni_handle()`）；`exec` 会把闭包投递到主线程，
            // 所以真正生效的时机是 setup 之后、事件循环刚开始时，仍早于网页触发任何网络命令。
            // 详见 `mod tls_android` 与 docs/MOBILE.md §2.4。
            #[cfg(target_os = "android")]
            tls_android::init(&_window);

            // 局域网发现的前置：拿一把 MulticastLock（否则 Android 会把入站的 UDP 广播/组播
            // 过滤掉 ⇒ 两台手机同热点也互相发现不了）。**必须在这里**（窗口建好之后），
            // 与 `tls_android::init` 同一个理由：`exec` 需要一个能取 `jni_handle()` 的窗口。
            // 失败只记一行日志（发现层是加分项，拿不到锁就退化成"只有单播/回环能用"）。
            #[cfg(target_os = "android")]
            lan_android::ensure_multicast_lock(&_window);

            // ⭐ P1（DEC-2 A，2026-11-08 拍板）：**托盘常驻**。
            //   放在 setup **末尾**：主窗口已经建好，`default_window_icon()` 也取得到；
            //   失败不阻断启动 —— 只记一行，关窗行为退回"真的关闭"（见 `TrayReady`）。
            #[cfg(desktop)]
            {
                let tray_ready = setup_tray(app);
                app.manage(TrayReady(tray_ready));
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // ⛔ **2026-10-29（owner 拍：团队功能第三阶段）**：⭐ 这里原来注册着 **32 条 `sync::team_*`** ✗
            //   —— `shuyonote-sync-server` 已归档、零用户 ⇒ **前端契约/UI（第二阶段）＋ Rust 团队实现（第三阶段）
            //   都已删除** ✓（`sync.rs` 里那 31 个 `team_*` 函数、9 个 `Team*` 类型、配套 helper 全部移除 ✓；
            //   第二阶段先只摘了 IPC、第三阶段把实现也删了 ✓）。
            //   ⚠️ **`sync_profiles` / 工作区同步 / `space_id`（含历史 `SpaceKind::Team`）保留** ✓ ——
            //   个人同步与历史团队空间数据仍要读得懂 ✓；**`docs/specs/**`（含企业 IM）保留**（企业版引用 ✓）。
            //   ⛔ 别再在这里补注册 ✗；⛔ 也别把门禁改成"忽略 team_" ✗。

            abilities::save_ability_pack,
            // ⭐ task-14（2026-11-01）：能力的**启停**与**卸载** —— 白名单（闭集）＋ 原子写
            //    `<app_data>/abilities-state.json`（tmp ＋ rename）＋ 卸载**只删** `packs/<id>` 且幂等。
            //    ⚠️ 三条都**桌面专属**：能力包只落在本机应用数据目录（Web 壳没有那个位置）。
            abilities::ability_states,
            abilities::ability_set_enabled,
            abilities::ability_uninstall,
            storage::cleanup_orphan_derived,
            // ⭐ 2026-10-11：只读附件引用体检（⭐ 报表，⛔ 不删不改 ✓）—— 用来把"加密空间有没有引用老明文"说死 ✓
            storage::audit_attachment_refs,
            // ⭐ 2026-10-11（owner 拍「甲」）：给"引用老明文却没自己副本"的加密空间**补一份加密副本** ✓
            //    ⛔ 不删老布局那份 ✓（别的空间还在用 ✓）、⛔ 不动明文字节 ✓、⭐ 幂等 ✓、⭐ 写前核指纹 ✓
            storage::adopt_legacy_refs_for_encrypted_spaces,
            extract_kz::extract_with_kreuzberg,
            commands::list_pages,
            commands::list_workspace_pages,
            workspaces::list_workspaces,
            workspaces::create_workspace,
            workspaces::get_active_workspace_id,
            workspaces::set_active_workspace_id,
            workspaces::copy_page_to_workspace,
            workspaces::delete_workspace,
            workspaces::get_workspace_name,
            workspaces::rename_workspace,
            workspaces::set_workspace_settings,
            commands::get_page,
            // S3 第三片：**只读**活动明细（页面级 ＋ 块级 ✓）—— 与 Web 侧同口径实现 ＋ CommandMap 三方对齐 ✓
            activity::activity_feed,
            commands::create_page,
            commands::create_folder,
            // 聚合邮箱命令：**桌面专属**（与 mod email 同一条边界）。移动端这些命令**不存在**，
            // 前端用 `emailSupported()` 把入口隐藏掉，不会去调它们。
            #[cfg(desktop)]
            email::email_save_as_note,
            #[cfg(desktop)]
            email::email_fetch_inbox,
            #[cfg(desktop)]
            email::email_fetch_all,
            #[cfg(desktop)]
            email::email_fetch_all_months,
            #[cfg(desktop)]
            email::email_save_uid,
            #[cfg(desktop)]
            email::email_get_body,
            #[cfg(desktop)]
            email::email_get_html,
            #[cfg(desktop)]
            email::email_get_message,
            #[cfg(desktop)]
            email::email_get_attachments,
            #[cfg(desktop)]
            email::email_save_account,
            #[cfg(desktop)]
            email::email_get_account,
            #[cfg(desktop)]
            email::email_list_accounts,
            #[cfg(desktop)]
            email::email_remove_account,
            #[cfg(desktop)]
            email::email_unseen_count,
            #[cfg(desktop)]
            email::email_list_folders,
            #[cfg(desktop)]
            email::email_list_months,
            #[cfg(desktop)]
            email::email_set_flag,
            #[cfg(desktop)]
            email::email_mark_read,
            #[cfg(desktop)]
            email::email_move_to_trash,
            #[cfg(desktop)]
            email::email_move_many_to_trash,
            #[cfg(desktop)]
            email::email_mark_many_read,
            #[cfg(desktop)]
            email::email_send,
            #[cfg(desktop)]
            email::email_test_connection,
            updates::fetch_update_manifest,
            // 应用内更新（Android）：下载 + 校验 + 交给系统安装器。桌面上第二条会报"只在 Android 可用"
            // （桌面走 tauri-plugin-updater，见 AboutDialog 的分支）。
            updates::download_android_update,
            updates::install_android_update,
            commands::create_database,
            commands::save_page,
  commands::mcp_hidden_spaces_get,
  commands::mcp_hidden_spaces_set,
  attachments_zip::export_attachments_zip,
  plugins::mcp_download_grant,
  space_import::space_package_import,
            // 冲刺 CRDT S7-2（2026-09-23）：每页 CRDT 状态的读/写（`page_crdt` 表）。
            // 与前端 `api.readPageState` / `api.savePageState` 成对 —— 接上之后**桌面**才真正
            // 与 Web 同行为（在此之前它俩只登记为 web 专用，桌面上每次打开页面都会绑定失败）。
            commands::read_page_state,
            commands::save_page_state,
            // 冲刺 §11.4 收口（2026-09-23 第 42 轮）：**待并的远端状态**（桌面 pull 收下的，
            // 交给界面侧在打开页面时合并；Web 平台恒为空 —— 它当场合并）。
            commands::read_pending_page_states,
            commands::clear_pending_page_states,
            // 冲刺 §13.3 第 1 条（2026-09-23 第 49 轮）：**把投影写回落盘列**
            //（界面侧算好 JSON 传进来 —— Rust 没有 Yjs；不写这一列时反链/导出要等下一次保存才跟上）。
            commands::write_page_projection,
            // 隐私边界第 1 步的命令面（2026-09-23）：**按空间**启用/禁用加密
            //（只换那一个空间的库；与旧的 `set_encryption` 应用级那条路并存）。
            // ⚠️ 登记为**桌面专属**：Web 平台没有钥匙柜（`ciphertextSniff` 那条会把密文拒掉）。
            commands::enable_space_encryption,
            commands::disable_space_encryption,
            // 隐私边界 A=3 ＋ ②b 的读数面（2026-09-24）：空间分类的**手动出口**
            //（正常路径由"本地新建 ⇒ personal"自动落）＋ **一次读全**的隐私读数
            //（分类 ＋ 加密状态 ＋ 闸门裁决 —— 界面不用知道"钥匙袋"存在）。
            // ⚠️ 同样登记为**桌面专属**：Web 没有钥匙柜 ⇒ `in_keyring`/`encrypted_on_disk` 读不出来，
            //    真给它一份读数只会是**误导**（缺口已记在交接文档 §5，不是"已做到"）。
            commands::set_space_kind,
            commands::space_security_overview,
            // ① 存量迁移的命令面（2026-09-24）：★ owner 第三轮拍板后**整条删掉** ——
            // 它的对象是"应用级加密留下的旧钥匙"，而那套（含解锁/读老库的兜底）已按拍板删净，
            // 迁移/轮换也就没有对象了。现在"密文库 ＋ 袋里没有它的盒子"这条路的出路只有一条：
            // 从别处取回公开材料（界面那句报错说的就是它）。
            // 桌面「近实时」流通道（2026-09-23 第 48 轮）：订 SSE 变更流、把"有变更"发成事件，
            // **拉取仍由前端发起**（这样自动经过 C2 闸门/防重入/状态行）。
            // ⚠️ 这三条**登记为 web 专属**（浏览器自带 SSE，Web 侧是 `useSyncStream.ts` 自己那条流）。
            sync_stream::sync_stream_start,
            sync_stream::sync_stream_stop,
            sync_stream::sync_stream_status,
            // ⭐ 2026-10-11（owner 拍「甲：一端点就通，图④为准」）：⭐ 一键信任 ✗ ——
            //    ⭐ 点一下就通 ✓（⭐ 登记对面 ＋ ⭐ 广播"⭐ 我想信任你 ✗"），⭐ 令牌⛔ 不上线 ✓。
            //    ⚠️ 登记仍调 `sync::remember_peer_card`（⭐ 唯一实现 ✓），⛔ 不另写一遍 ✓。
            mesh_trust::mesh_trust_begin,
            // ⭐⭐ **2026-10-17**：⭐ 只开一轮比对（生成 `trust_ask`）✗ —— ⛔ 不登记信任 ✓。
            //    ⭐ 比对码要在"登记之前"看到 ✓，而码的料只在握手那一格里 ⇒ ⭐ 两件事必须拆开 ✓
            //    （owner 真机："点接入了，也没有（码）" ✓ ⇒ 见 `mesh_trust.rs` 那段逐字 ✓）。
            mesh_trust::mesh_trust_prepare,
            // ⭐ 2026-10-11（任务 B）：⭐ 信任状态的**只读**读数 ✗ ——
            //    ⭐ 内核（`pairing_trust::TrustHandshake::state()`）一直在推进 ✓，而前端原先**没有读它的口子** ✗
            //    ⇒ ⭐ "点了到底通没通"在界面上说不出来 ✓。⭐ 它只读 ✓（⛔ 一个字节都不写 ✗）。
            mesh_trust::mesh_trust_state,
            // ⭐ **P1.5 主件 · A1**（2026-10-13）：设备直连那一屏的**本机读数** ✗ ——
            //    ⭐ 只读 ✓（⛔ 一个字节都不写 ✗、⛔ 一个包都不发 ✗）；⛔ 回给界面的字段不含内部标识 ✓。
            mesh_panel::mesh_panel_scopes,
            mesh_panel::mesh_panel_spaces,
            // ⭐ 2026-11-10（owner 批 B）：「同名但 uid 不同」冲突的列表与确认（只碰元数据）。
            mesh_panel::mesh_uid_conflicts,
            mesh_panel::mesh_uid_confirm,
            // ⭐ A3（2026-11-21）：一次确认多对（批量勾选 ＋ 同 uid 传播；⛔ 仍只由用户点击发起）。
            mesh_panel::mesh_uid_confirm_batch,
            // ⭐ 2026-11-11（§13 A2）：只读「设备×空间水位」。
            mesh_panel::mesh_watermarks,
            mesh_panel::list_sync_gaps,
            // 甲-1 接线第 1／3 件（2026-09-25）：局域网发现的**启动**与**读数**。
            // ⚠️ 只有桌面：发现靠 Rust 收发的 UDP（`lan.rs`），Web 平台上没有这一层 ——
            //    Web 侧的实现如实回"配置地址那一档 ＋ 局域网不可用"（不是假装发现了谁）。
            sync::lan_status,
            // ⭐ 2026-10-28（owner：「一步到位」·P1）：加密空间的逐条同步状态（为什么没数据）
            sync::space_sync_state,
            // 丙-③-b：**对等交换的产品入口**（确认窗口 ＋ 从发现到的对端各拉一轮）
            // ＋ **设置面**（写监听地址 / 口令，并把窗口的开关跟着改）。
            sync::mesh_sync_now,
            // ⭐ P3-1a：App 自动同步的**一次调用**入口（Rust 侧逐空间串行编排）。
            sync::mesh_sync_all_now,
            sync::mesh_missing_spaces,
            sync::mesh_create_spaces,
            sync::mesh_set_config,
            sync::mesh_set_manual_peer,
            sync::mesh_clear_manual_peer,
            sync::mesh_manual_peers,
            // ⭐ 2026-10-27（owner 拍 M2）：用户**进入「局域网同步」页**时才备好局域网前置
            //   （设备身份／自动组名／监听地址／档案行）—— ⛔ 不在启动时自动写（桌面隐私口径不变 ✓）。
            sync::mesh_ensure_defaults,
            // 阶段 1 · 冲突留痕与裁决（提示 UI 的两个入口；数据在本地表 `page_conflicts`）
            commands::list_page_conflicts,
    commands::record_page_conflicts,

            commands::resolve_page_conflict,
            // 冲刺 §13.3 第 2 条（2026-09-23 第 49 轮）：**页级血统冲突**（记 / 读 / 裁决）。
            // ⚠️ 与上面那两条**不同族**：块级可逐块选一侧；页级是"两条独立血统撞上"（合不了）。
            commands::record_lineage_conflict,
            commands::list_lineage_conflicts,
            commands::resolve_lineage_conflict,
            commands::set_page_lineage_fp,
            // 阶段 1 · 正文文本的本地修复（合并/裁决之后由"有编辑器的那一侧"喂正确文本）
            commands::refresh_page_text,
            // 阶段 1 · B1："正文待重建"队列（补算器按它把合并/裁决过的页面补上）
            commands::list_stale_text_pages,
            // B 方案（2026-09-22）：页级"保留本地"时被游标吃掉的那一版远端内容 —— 清单与三个真裁决
            commands::list_pending_remote_pages,
            commands::resolve_pending_remote,
            commands::set_page_cover,
            commands::set_page_icon,
            commands::set_page_cover_height,
            commands::set_page_cover_pos,
            commands::save_pdf_annotations,
            commands::list_pdf_annotations,
            commands::list_all_pdf_annotations,
            commands::render_pdf_page,
            community::fetch_community_post,
            community::fetch_community_json,
            community_publish::community_connection,
            community_publish::community_connect_start,
            community_publish::community_connect_poll,
            community_publish::community_disconnect,
            community_publish::community_publish_note,
            community_publish::community_upload_attachment,
            community_publish::community_publish_state,
            community_publish::community_content_rev,
            community_publish::community_taxonomy,
            commands::delete_page,
            commands::move_page,
            search::search,
            search::search_chunks,
            search::read_attachment_text,
            derived_transport::derived_apply,
            derived_transport::derived_query,
            sync::get_sync_config,
            sync::set_sync_config,
            sync::sync_now,
            sync::list_sync_profiles,
            sync::set_sync_profile,
            // P6.1「每空间开关」：只切换附件字节同步。**刻意不复用 set_sync_profile**——
            // 那个命令对未传字段是"清空"语义，用它翻转开关会清掉 token / space_id。
            sync::set_sync_attachments,
            // P6.3「按需取字节」：用户主动下载**单件**附件（复用同步那条下载实现，
            // 刻意不受 C1 预算闸门约束——显式操作照做）。
            sync::download_attachment,
            // ⭐ P3-4 第四步（task-71）：取消附件下载（保留 .part；只置进程级标记）。
            sync::cancel_attachment_download,
            // C1 预算刹车（2026-09-15）：磁盘余量下限 / 单文件阈值 / 本轮总量上限。
            // 设备级设置，存 meta.sync_state 的 KV。
            sync::get_sync_budget,
            sync::set_sync_budget,
            // C2 网络闸门（2026-09-15）：Android 上真查网络类型，其它平台回 "n/a"（闸门不适用）。
            net::network_type,
            sync::sync_workspace,
            sync::sync_core_round,
            sync_core::sync_core_status,
            sync_core::sync_core_set_enabled,
            sync_core_daemon::sync_core_ipc_status,
            // 冲刺 CRDT S9（2026-09-23）：**血统 claim** —— 桌面侧与 web 侧同端点
            // （`POST /sync/lineage-claim`）、同口径。接上它之后这条命令才不是"web 专属"
            // （`scripts/check-web-commands.mjs` 的 `WEB_ONLY_COMMANDS` 已相应撤回）。
            sync::claim_page_lineage,
            space_snapshot_client::sync_upload_snapshot,
            // B 片 ①-a（2026-09-25）：换设备的**文本搬运**（复制/粘贴、存/读文件）。
            // 同样是**桌面专属**：Web 上没有钥匙柜，也就没有"公开材料"可搬
            // （理由写在 `check-web-commands` 的 `DESKTOP_ONLY_COMMANDS` 里）。
            sync::pairing_export,
            sync::pairing_import,
            // ⭐ T3（2026-10-01）：**设备直连配对**两条 —— 与上面那两条**不是同一件事** ✓
            // （上面搬钥匙袋公开材料；这两条搬"接到哪台设备"：地址 ＋ 窗口口令 ✓）。
            // ⚠️ 载荷**含窗口口令** ⇒ 也是桌面专属（Web 侧没有发现层与窗口 ✓）。
            sync::device_pair_export,
            // ⭐ U11/T5：**逐台解除**（只踢那一台 ✓）
            sync::device_unpair,
            sync::device_pair_import,
            // ⭐ U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）：邀请式配对四条 ——
            // 复用上面 device_pair_* 的实现（邀请 = 抄码 + exp/nonce/sig；台账在 meta.db，设备级）。
            // 桌面专属（同上面两条：Web 没有发现层/窗口）。
            sync::invite_export,
            sync::invite_import,
            sync::invite_list,
            sync::invite_revoke,
            sync::list_sync_history,
            sync::clear_sync_history,
            attachments::save_image,
            attachments::attachment_path,
            attachments::copy_attachment,
            attachments::list_attachment_hashes,
            attachments::read_attachment_bytes,
            // ⭐ 2026-10-28（owner：「打开 html 变成 BIN 文件」）：按原始文件名落一份临时副本再交给系统
            attachments::prepare_attachment_open,
            attachments::write_attachment_bytes,
            legacy_convert::convert_legacy_office,
            attachments::import_attachment_files,
            attachments::import_attachment_bytes,
            attachments::list_page_attachments,
            attachments::list_all_pdf_attachments,
            attachments::remove_attachment,
            attachments::remove_attachments,
            attachments::move_attachment,
  attachments::detach_attachment,
            attachments::rename_attachment,
            attachments::get_attachment,
            attachments::restore_attachment,
            // ⭐ 2026-10-25：整理附件布局（把老布局按引用者复制进各空间；见 `migrate_legacy_layout`）
            attachments::attachments_migrate_legacy,
            bookmark::fetch_bookmark_metadata,
            backlinks::get_backlinks,
            blocks::resolve_block,
            blocks::get_page_blocks,
            // 08-a②（2026-10-10）：设备名的读写（落 `meta.sync_state` ✓ 免迁移 ✓）
            lan_state::get_device_name,
            lan_state::set_device_name,
            blocks::search_blocks,
            blocks::list_block_backlinks,
            graph::get_graph,
            properties::list_attr_defs,
            properties::create_attr,
            properties::update_attr,
            properties::delete_attr,
            properties::reorder_attrs,
            properties::set_page_prop,
            properties::remove_page_prop,
            properties::get_page_props,
            database::get_db_columns,
            database::add_db_column,
            database::remove_db_column,
            database::query_database,
            database::board_by_attr,
            database::reorder_db_columns,
            database::list_db_views,
            database::save_db_view,
            database::delete_db_view,
            database::set_db_rule,
            database::get_db_rule,
            database::resolve_refs,
            tags::list_tags,
            tags::create_tag,
            tags::rename_tag,
            tags::set_tag_color,
            tags::delete_tag,
            tags::page_tags,
            tags::add_tag,
            tags::remove_tag,
            tags::pages_by_tag,
            tags::board_data,
            tags::move_card,
            tags::reorder_card,
            tags::reorder_tag,
            templates::list_templates,
            templates::save_as_template,
            templates::delete_template,
            trash::list_deleted,
            trash::restore_page,
            trash::purge_page,
            versions::list_versions,
            versions::restore_version,
            versions::clear_page_versions,
            backup::export_backup,
    print_pdf::export_webview_pdf,
            backup::import_backup,
            // ⭐ 2026-10-28（owner：「本机备份 全空间打包，要能原样恢复」）：
            //   替换式恢复 —— 解到 staging，**重启后**在打开任何库之前整份替换（旧数据另存一份）
            backup::restore_backup_replace,
            backup::write_text_file,
            backup::write_binary_file,
            backup::read_text_file,
  backup::read_binary_file,
            // ⭐ task-20：自动备份那两条（只读读数 ＋ 立刻备份一次）—— 都只是"把已有能力开口" ✓
            backup::auto_backup_status,
            backup::data_inventory,
            backup::auto_backup_run_now,
            workspace_io::export_workspace,
        wiki_export::export_wiki,
        wiki_export::wiki_export_pages,
            workspace_io::import_workspace,
            storage::storage_stats,
            storage::clear_trash,
            storage::cleanup_orphan_attachments,
            storage::cleanup_old_versions,
            storage::cleanup_temp_files,
            storage::purge_deleted_workspaces,
            windows::open_page_window,
            titlebar::set_titlebar_theme,
            titlebar::show_window_menu,
            titlebar::set_mica_effect,
            plugins::plugin_settings,
            plugins::set_plugin_setting,
            // 「重新确认」：插件声明扩张后宿主会暂停它，用户点这个按钮才恢复。
            // **别漏**：漏了的话前端有契约、有按钮，桌面点下去只有
            // "command approve_plugin not found"（而 web 平台的 stub 让它看起来正常）。
            // scripts/check-web-commands.mjs 现在会拦这种"CommandMap 有、Rust 没注册"。
            plugins::approve_plugin,
            plugins::emit_plugin_event,
            plugins::list_plugins,
            plugins::set_plugin_enabled,
            plugins::run_plugin_command,
            // 「取消」= 终止那次运行的宿主子进程（M11.13 / D4）。
            plugins::cancel_plugin_run,
            plugins::uninstall_plugin,
            plugins::install_plugin,
            // M11.11a：索引协议（拉索引 / 从索引安装）。
            plugins::fetch_plugin_index,
            plugins::install_plugin_from_index,
            // M11.11b 第一块：离线撤回列表（记住"这个版本不该再用"，离线也拦得住）。
            plugins::plugin_revocations,
            plugins::ignore_plugin_revocation,
            // M11.11b 第二块：发布者公钥固定（TOFU）。
            plugins::plugin_publisher_keys,
            // M11.11b：按发布者密钥撤回。
            plugins::plugin_revoked_keys,
            plugins::ignore_revoked_publisher_key,
            plugins::open_plugin_dir,
            plugin_validate::validate_plugin,
            // M11.11b 治理：事实清单（只摆事实，不评分）。
            plugins::plugin_facts,
            // M11.11a 多源：订阅一组索引（自托 / 社区 / 企业内网），可增删、可逐个检查。
            plugins::plugin_index_subscriptions,
            plugins::subscribe_plugin_index,
            plugins::unsubscribe_plugin_index,
            plugins::check_plugin_index_subscriptions,
            plugin_validate::plugin_dir_stamp,
            plugins::plugin_logs,
            plugins::clear_plugin_logs,
            plugins::plugin_audit,
            plugins::clear_plugin_audit,
            // ★ owner 第三轮拍板（2026-09-24）：**应用级加密（全局一把钥匙）那两条命令已删**
            //（`set_encryption` / `disable_encryption`）—— 连同它们的 meta 配置、契约、界面一起删净。
            // 留下的是**会话级**的锁定/解锁（解锁按钥匙袋记的 KDF 参数推主密钥、由解盒子回答口令对不对）
            // 与 `encryption_status`（界面靠它决定要不要出解锁屏）。
            security::encryption_status,
            security::lock_encryption,
            security::unlock_encryption,
            security::keyring_status,
            ai::ai_complete,
            ai::ai_probe,
            ai::ai_complete_stream,
            // `shuyonote://` 冷启动取件：前端挂载时 drain 一次队列。
            // 为什么要一条命令而不是只靠事件：主窗口是 `visible(false)` 先隐藏、
            // 页面 load 完才 show，冷启动那条事件在前端注册监听之前就过去了。
            // 队空 ⇒ 返回空数组 ⇒ 前端什么都不做（普通启动零副作用）。
            deeplink::deep_link_take,
            // ⭐ Office 导入（task-15）：`--import <文件>` 那条路径的 **drain**（前端挂载时取走一次）。
            // 与上面 `deep_link_take` **同一个理由**：冷启动那次 `emit` 发生在 `.setup()`，
            // 而那一刻前端还没挂载 ⇒ 只靠事件会稳定漏掉第一次 ✗ ⇒ 队列 ＋ 取走即空 ✓。
            office_import::office_import_take,
          // MCP 接入的 GUI 开关（M1 收口，2026-10-06 ✓）：状态／开关／轮换令牌 —— 只服务设置面板；
  // 通道那半仍归 `mcp_channel`（本层只做登记 ✓）。
  mcp_channel::mcp_status,
  mcp_channel::mcp_set_enabled,
  mcp_channel::mcp_rotate_token,
  // ⭐ 2026-11-06（A+B）：更新安装前结束外部客户端拉起的 MCP 桥（它会锁住安装目录里的
  // `shuyonote-mcp.exe`，Windows 安装器覆盖不了正在运行的 exe）。
  mcp_channel::mcp_kill_bridge_processes,
  // ⭐ M2（Task W2）：免确认写开关 —— 默认关 ✓
  mcp_channel::mcp_set_allow_write,
  mcp_channel::mcp_set_write_grant,
  mcp_channel::mcp_set_level,
  mcp_channel::mcp_log_apply_result,
  // ⭐ B1c 收尾 / B3：前端桥的两条（就绪信号 ＋ 结果回执；桌面专属 —— Web 没有本机 MCP 通道）
  frontend_tool::mcp_frontend_tool_ready,
  frontend_tool::mcp_frontend_tool_respond,
  plugins::mcp_draft_state,
  plugins::mcp_recent_drafts,
  plugins::mcp_recent_audit,
  // 本地英汉词典（ECDICT）第一期：**只读**两条 —— 查词 ＋ 状态读数。
  // ⚠️ 与 `check-web-commands.mjs` 的 `DESKTOP_ONLY_COMMANDS` 登记**不同**：
  //    这里**两条平台都要**（Web 侧同一条命令面走 sql.js 直查 —— 词典数据是普通 SQLite，
  //    浏览器里的 sql.js 完全够用，写第二份实现没有意义），所以**不登记**为桌面专属。
  // ⚠️ 查不到时返回的是"如实未收录"的三种状态之一（见 `dictionary::LookupOutcome`），
  //    ⛔ **不是**空串、⛔ **不是**编造的释义。
  dictionary::dictionary_lookup,
  dictionary::dictionary_status,
  // ⭐ 词库首次下载（owner 2026-10-10 拍「Rust 侧下载」）：86 MiB 过 base64-IPC 那条链结构上不成立
  //    ⇒ 下载/解压/校验/落盘全在 Rust 侧（`dictionary.rs`：先核压缩包、再核解压后的库，两段都过才 rename）。
  dictionary::dictionary_install_pack,
  // ── 跨网中继那两格（图⑤「中继」／图⑧「中继许可证」）──────────────────────────────
  // ⭐ 两格读数（人话与天数**都由后端出** ⇒ 界面只摆上去 ✓）：
  //   · `relay_status` —— **不联网**：配置 ＋ 许可窗口 ＋「还没检查」的连接那一格 ✓
  //   · `relay_probe`  —— 真发起一次连接＋握手（UI 的「重新检查」走这条 ✓）
  // ⚠️ 两条都**不是**桌面专属：Web 侧（`web.ts`）如实回 `available:false` ＋ 一句为什么 ✓
  //    —— 与 `mesh_sync_now` 同一处置（⛔ 不假装连上了 ✗）。
  relay_client::relay_status,
  relay_client::relay_probe,
  // ⭐ P-4 片③-a（2026-10-14）：⭐ 逐台「对码」读数 ✗ —— ⭐ 命令只是薄壳 ✓，
  //    ⭐ 派生在 `pairing_trust::pairing_code_for`（片① 已入库 ✓）；⛔ 一行算法都不在这儿 ✗。
  pairing_trust::pairing_code_reading,
  // ── 个人版「跨网同步订阅」：设备身份 ＋ 发卡站受控请求 ──────────────────────────
  //    ⚠️ 私钥**只在 Rust**（`device_identity`）；四条被签名字节由前端拼好后交过来签，
  //    ⛔ 这里不自己拼（否则那份契约就有两份实现 ✗）。Web 侧如实拒绝（`web.ts`）。
  device_identity::license_device,
  device_identity::license_sign,
  license_http::license_set_issuer,
  license_http::license_issuer_ready,
  license_http::license_http_request,
  license_http::license_apply_lease,
])
        .build(app_context())
        .expect("error while running tauri application")
        .run(|app_handle, event| match event {
            tauri::RunEvent::Ready => log_lifecycle("ready", ""),
            // macOS/iOS：系统“打开方式”在冷启动/热启动都会发 Opened（file:// URL）。
            // 与 Windows/Linux 的 `--import` 收敛到同一个队列 ⇒ 前端只认一条事件。
            #[cfg(any(target_os = "macos", target_os = "ios", target_os = "android"))]
            tauri::RunEvent::Opened { urls } => {
                for url in urls {
                    if let Ok(path) = url.to_file_path() {
                        let p = path.to_string_lossy().to_string();
                        office_import::set_pending_import(&p);
                        let _ = tauri::Emitter::emit(app_handle, office_import::IMPORT_EVENT, p);
                    }
                }
            }
            // ⭐ P1（DEC-2 A）：macOS「点 Dock 图标」＝ 把隐藏的主窗口叫回来。
            //   没有这一条的话，关窗隐藏后点 Dock 一点反应都没有 —— 那不是常驻，是失联。
            #[cfg(target_os = "macos")]
            tauri::RunEvent::Reopen { .. } => {
                log_lifecycle("reopen", "");
                show_main_window(app_handle);
            }
            tauri::RunEvent::ExitRequested { code, .. } => {
                log_lifecycle("exit_requested", &format!("code={code:?}"));
            }
            tauri::RunEvent::Exit => log_lifecycle("exit", ""),
            tauri::RunEvent::WindowEvent { label, event, .. } => match event {
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    // ⭐ P1（DEC-2 A）：**关窗 ≠ 退出**。
                    //   桌面端默认把"关闭"改成"隐藏"：进程与后台任务（同步/备份/MCP 桥）继续跑，
                    //   托盘图标照旧在；真正退出只有托盘「退出 ShuyoNote」或 Cmd+Q / 系统明确退出路径。
                    //   ⚠️ 托盘没建起来时**不**这么改（[`TrayReady`]）：否则窗口一关就再也找不回来。
                    #[cfg(desktop)]
                    {
                        let tray_ready = app_handle
                            .try_state::<TrayReady>()
                            .map(|s| (*s).0)
                            .unwrap_or(false);
                        if tray_ready {
                            api.prevent_close();
                            match app_handle.get_webview_window(&label) {
                                Some(w) => {
                                    let _ = w.hide();
                                    // ⭐ 2026-12-01：窗口不可见 ⇒ 外部 agent 的写回执要说清
                                    //   "确认框要等你把窗口调出来"（本仓关窗＝隐藏，前端仍在）。
                                    crate::frontend_tool::mark_window_visible(false);
                                    log_lifecycle(
                                        "window_close_requested",
                                        &format!("label={label}; 已隐藏（托盘常驻），进程继续"),
                                    );
                                }
                                None => log_lifecycle(
                                    "window_close_requested",
                                    &format!("label={label}; 找不到窗口，未隐藏"),
                                ),
                            }
                        } else {
                            log_lifecycle(
                                "window_close_requested",
                                &format!("label={label}; 托盘不可用，按原样关闭"),
                            );
                        }
                    }
                    #[cfg(not(desktop))]
                    {
                        // 移动端没有托盘（P1 只承诺桌面）：行为一个字不改，只留日志。
                        let _ = &api;
                        log_lifecycle("window_close_requested", &format!("label={label}"));
                    }
                }
                tauri::WindowEvent::Destroyed => {
                    log_lifecycle("window_destroyed", &format!("label={label}"));
                }
                // ⭐ 2026-12-01：窗口重新可见（点托盘/切回）⇒ 确认框又能被看到，位子复位。
                tauri::WindowEvent::Focused(true) => {
                    crate::frontend_tool::mark_window_visible(true);
                }
                _ => {}
            },
            _ => {}
        });
}

/// Tauri 的 **http 插件作用域**必须显式放行 —— 它的默认权限是"能发请求，但一个源都不许发"。
///
/// 缺陷 #9（2026-09-20，用户报「PDF 阅读器 AI 识别出错」）就是这个漏配：capability 里只写了
/// 字符串 `"http:default"`，而插件自带的 `permissions/default.toml` 写着
/// *"enables all fetch operations but **does not allow explicitly any origins to be fetched**.
/// This needs to be manually configured before usage."* ⇒ 桌面端所有走 `coreFetch`
/// （`@tauri-apps/plugin-http` 那条 native 路）的跨域 AI 调用都被权限系统拒掉；
/// Web 版走浏览器 `fetch`，所以"只有桌面端 AI 不好使"，而且空作用域是**失败关闭**，
/// 不会自己暴露 —— 用户只看到一句笼统的「AI 视觉识别失败」。
///
/// ⚠️ 这条判据只能证明**配置形状**（有作用域、且覆盖 https 与 http）；"打包后的桌面端真能发出去"
/// 仍要真机复验 —— 别把这条通过读成"AI 已经好了"。
#[cfg(test)]
mod capability_scope_tests {
    #[test]
    fn http_plugin_scope_allows_user_configured_endpoints() {
        // **运行时读**而不是 `include_str!`：后者会把 JSON 烘进二进制，改了 capability 不重编就测不出来
        // —— 而这条判据要守的恰恰是"文件里那份配置"。
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/capabilities/default.json");
        let raw = std::fs::read_to_string(path).expect("capabilities/default.json 必须存在");
        let v: serde_json::Value = serde_json::from_str(&raw).expect("capability 必须是合法 JSON");
        let perms = v["permissions"].as_array().expect("permissions 必须是数组");

        let scoped: Vec<&serde_json::Value> = perms
            .iter()
            .filter(|p| {
                p.is_object()
                    && p["identifier"]
                        .as_str()
                        .map(|s| s.starts_with("http:"))
                        .unwrap_or(false)
            })
            .collect();
        let plain_http = perms
            .iter()
            .any(|p| p.as_str().map(|s| s.starts_with("http:")).unwrap_or(false));

        assert!(
            !(plain_http && scoped.is_empty()),
            "http 插件被授予了权限、却没给任何 allow scope —— 插件自带文档明说这样『一个源都不许发』，\
             届时桌面端所有 AI 调用会被静默拒掉（缺陷 #9）"
        );

        let allows: Vec<String> = scoped
            .iter()
            .flat_map(|p| p["allow"].as_array().cloned().unwrap_or_default())
            .filter_map(|a| a["url"].as_str().map(|s| s.to_string()))
            .collect();
        assert!(
            allows.iter().any(|u| u.starts_with("https://")),
            "AI 服务商是可配置的（默认是 https 端点）⇒ 作用域至少要放行 https：{allows:?}"
        );
        assert!(
            allows.iter().any(|u| u.starts_with("http://")),
            "自建 / 局域网模型服务（Ollama、LM Studio、内网网关）走 http ⇒ 也要放行：{allows:?}"
        );
    }
}

/// ⭐⭐ **2026-10-25（数据面 Step 2a 判据）** ＋ ⭐ **2026-11-08（P3-2a · ADR §3.2 feature 拆分）**：
/// **`iroh` 只在 `lan-quic` 那一档 feature 里带；`relay` 叠在 `lan-quic` 上**。
///
/// 为什么判在 `Cargo.toml` 上而不是判 `cfg!`：
/// `cfg!(feature = "relay")` 在默认测试构建里**恒为假**（那只是"当前这次构建"），
/// 判它等于什么都没判；真正的风险是**后人把 `relay`／`lan-quic` 加进 `default = [...]`** ——
/// 那会让默认产物凭空多出一整套 QUIC/打洞依赖（体积与编译时间），而所有测试照绿。
///
/// **变异**：把 `relay` 写进 `default = ["sm-crypto", "relay"]` ⇒ 第一条红；
/// 把 `relay` 改回 `["dep:iroh"]`（丢掉 `lan-quic`）⇒ `relay_builds_on_top_of_lan_quic` 红；
/// 删掉 `iroh` 那行的 `optional = true` ⇒ `the_iroh_dependency_is_optional` 红。
#[cfg(test)]
mod relay_feature_tests {
    const MANIFEST: &str = include_str!("../Cargo.toml");
    /// 与 `mesh_endpoint.rs` 里**许可门的调用点**同源：本文件只读它来断言
    /// 「许可**模块**仍编，但**调用点**只在 relay cfg 下」—— ⛔ 不是"整份文件不许出现 lan-quic" ✗
    /// （ADR 下一步就会加 `lan_quic_endpoint_for`，那本来就该编进 lan-quic 构建）。
    const MESH_ENDPOINT: &str = include_str!("mesh_endpoint.rs");

    /// 某条**顶格** feature 定义行（`name = [...]`）；找不到 ⇒ `None`。
    /// ⚠️ 只认顶格（feature 区）—— 依赖表里的 `relay-*`／缩进行不会被误认 ✓。
    fn feature_line(name: &str) -> Option<String> {
        let prefix = format!("{name} =");
        MANIFEST
            .lines()
            .find(|l| l.starts_with(&prefix))
            .map(|l| l.trim().to_string())
    }

    #[test]
    fn the_relay_feature_is_not_in_the_default_set() {
        let line = MANIFEST
            .lines()
            .find(|l| l.trim_start().starts_with("default ="))
            .expect("Cargo.toml 里必须有 `default = [...]`");
        assert!(
            !line.contains("relay"),
            "owner 2026-10-25 拍：`iroh` 只在 QUIC feature 里带 ⇒ `default` 不许含 relay：{line}"
        );
    }

    #[test]
    fn the_lan_quic_feature_is_not_in_the_default_set() {
        let line = MANIFEST
            .lines()
            .find(|l| l.trim_start().starts_with("default ="))
            .expect("Cargo.toml 里必须有 `default = [...]`");
        assert!(
            !line.contains("lan-quic"),
            "P3-2a：`lan-quic` 也不许进 `default`（默认产物不加 QUIC/打洞依赖）：{line}"
        );
    }

    #[test]
    fn the_iroh_dependency_is_optional() {
        let line = MANIFEST
            .lines()
            .find(|l| l.trim_start().starts_with("iroh = "))
            .expect("Cargo.toml 里必须有 `iroh = { ... }`（隧道要它的 Endpoint）");
        assert!(
            line.contains("optional = true"),
            "`iroh` 必须 optional（否则默认构建也会编它）：{line}"
        );
        assert!(
            line.contains("=1.3.0"),
            "`iroh` 版本要与 `iroh-relay` 钉同一版（=1.3.0），否则隧道版本头对不上：{line}"
        );
    }

    #[test]
    fn lan_quic_is_the_feature_that_pulls_in_iroh() {
        let line = feature_line("lan-quic")
            .expect("Cargo.toml 必须有 `lan-quic = [\"dep:iroh\"]`（P3-2a feature 拆分）");
        assert!(
            line.contains("dep:iroh"),
            "`lan-quic` 必须带 `dep:iroh`（无中继 QUIC 端点本体）：{line}"
        );
    }

    #[test]
    fn relay_builds_on_top_of_lan_quic() {
        let relay = feature_line("relay").expect("Cargo.toml 必须有 `relay = [...]`");
        assert!(
            relay.contains("lan-quic"),
            "ADR §3.2：`relay` 必须叠在 `lan-quic` 上（relay ⇒ lan-quic）：{relay}"
        );
        assert!(
            !relay.contains("dep:iroh"),
            "`relay` 不许绕过 `lan-quic` 直接带 `iroh`（那会把两层又并回去）：{relay}"
        );
    }

    /// ⭐ **ADR §3.2 的准确口径（2026-11-08 复核修正）**：许可**模块**
    /// （`relay_client` / `relay_license` / `license_http`）在默认与 `lan-quic` 构建里**照编** ✓；
    /// 被 feature 隔离的是**调用点** —— `gate_for_new_tunnel` 在 `mesh_endpoint.rs` 的
    /// **非测试代码里应当恰好 1 处调用**，且它所在函数挂 `#[cfg(feature = "relay")]`
    /// ⇒ `lan-quic` 构建里**没有这处调用**（模块在、门不在）✓。
    ///
    /// ⛔ **不再**断言"文件里不许出现 `feature = "lan-quic"`" ✗ —— ADR 下一步就会加
    /// `lan_quic_endpoint_for`（那是 lan-quic 该编的）⇒ 那种断言预期必红，已撤掉。
    #[test]
    fn the_relay_gate_call_site_is_behind_the_relay_feature() {
        // 非测试代码 = 第一个 `#[cfg(test)]` 之前（`mesh_endpoint.rs` 的测试模块在文件尾部）。
        let test_at = MESH_ENDPOINT
            .find("#[cfg(test)]")
            .unwrap_or(MESH_ENDPOINT.len());
        let prod = &MESH_ENDPOINT[..test_at];

        // 只数**调用**（`gate_for_new_tunnel(`），⛔ 不数定义/注释里提到它的地方。
        let needle = "gate_for_new_tunnel";
        let mut calls: Vec<usize> = Vec::new();
        let mut from = 0usize;
        while let Some(rel) = prod[from..].find(needle) {
            let at = from + rel;
            let line_start = prod[..at].rfind('\n').map(|i| i + 1).unwrap_or(0);
            let line = prod[line_start..].lines().next().unwrap_or("").trim_start();
            // 注释行里"提到"这个符号不算调用点（例如文档里写 `gate_for_new_tunnel(...)`）。
            let in_line_comment = line.starts_with("//") || line.starts_with('*');
            let after = &prod[at + needle.len()..];
            let before = prod[..at].trim_end();
            // 调用：名字后面紧跟 `(`；定义：名字前面是 `fn `。
            if !in_line_comment && after.trim_start().starts_with('(') && !before.ends_with("fn") {
                calls.push(at);
            }
            from = at + needle.len();
        }
        assert_eq!(
            calls.len(),
            1,
            "`mesh_endpoint.rs` 非测试代码里 `gate_for_new_tunnel` 的调用点必须**恰好 1 处**（实际 {} 处）：{:?}",
            calls.len(),
            calls
                .iter()
                .map(|i| prod[*i..(*i + 40).min(prod.len())].trim())
                .collect::<Vec<_>>()
        );

        // 找这个调用所在的函数：最近一个 `fn ` 关键字 → 名字；再看它声明前的 cfg 属性。
        let call = calls[0];
        let head = &prod[..call];
        let fn_at = head.rfind("fn ").expect("调用点必须在某个函数里");
        let name: String = head[fn_at + 3..]
            .chars()
            .take_while(|c| c.is_alphanumeric() || *c == '_')
            .collect();
        let attr_region = &head[..fn_at];
        let cfg_at = attr_region
            .rfind("#[cfg(")
            .expect("许可门所在函数必须有 `#[cfg(...)]` 属性");
        let attr = &attr_region[cfg_at..];
        assert!(
            attr.contains("feature = \"relay\""),
            "许可门所在函数 `{name}` 的 cfg 必须含 `feature = \"relay\"`（实际：{attr}）"
        );
        assert!(
            !attr.contains("feature = \"lan-quic\""),
            "⛔ 许可门不许挂到 `lan-quic` 上（实际：{attr}）"
        );
    }

    /// 默认构建（不带 QUIC feature）⇒ 两档都为假（**构建形状自检**；manifest 级的真正守卫在上面几条）。
    /// ⚠️ `lan-quic` 的**实义**判据不在 `cfg!` 恒真上 —— 留给 P3-2 的端点/连接计数
    /// （一进程一端点、同对端连拉 10 次只 `connect` 1 次），所以这里只保留默认构建这一侧的互补断言。
    #[test]
    #[cfg(not(feature = "lan-quic"))]
    fn the_default_build_has_neither_quic_nor_relay() {
        assert!(!cfg!(feature = "lan-quic"), "默认构建不许带 lan-quic");
        assert!(!cfg!(feature = "relay"), "默认构建不许带 relay");
    }
}
