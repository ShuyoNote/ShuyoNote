// Command contract layer (M structural backlog #2).
//
// `CommandMap` is the single source of truth for backend command shapes:
//  - key   = the exact command name the Rust backend registers (generate_handler!),
//  - args  = the object shape `api.ts` actually sends for that command
//            (mirrors whatever the Tauri `invoke`/web `makeInvoke` receive),
//  - result= the resolved value type.
//
// `api.ts` routes every call through `invoke<K extends keyof CommandMap>(cmd, args)`
// so a misspelled command, a wrong args shape, or a wrong result type is a
// compile-time error on BOTH shells (tauri.ts and web.ts implement the same
// executor signature). Runtime behavior is unchanged: tauri.ts passes `(cmd,
// args)` straight to the Rust backend; web.ts still normalizes shape internally.
//
// Keep the args shape EXACTLY as api.ts sends it. If a command is later refactored
// to a single `args: XxxArgs` struct (rather than flat named params), update both
// this map and api.ts together.
//
// NOTE: SyncConfig / SyncProfile / WorkspaceSyncResult are redeclared here
// (structurally identical to the ones in api.ts) so this module does not create
// an import cycle with api.ts.

import type { WikiPageInput } from "../wikiExport";

import type {
  ActivityEvent,
  AttachmentMeta,
  AttrDef,
  BlockBacklink,
  BlockInfo,
  BoardColumn,
  BoardGroup,
  DatabaseQuery,
  DbViewMeta,
  GraphData,
  PageBlock,
  PageDetail,
  PageMeta,
  PageProp,
  PageVersion,
  PdfAnnotationRecord,
  PluginEventOutcome,
  PluginMeta,
  PluginIndexView,
  IndexSubscription,
  PluginFacts,
  PluginRevocation,
  PublisherKeyInfo,
  RevokedPublisherKey,
  PluginSetting,
  PluginValidation,
  PluginAuditEntry,
  PluginLogLine,
  PluginRunResult,
  SearchBlock,
  SearchResult,
  StorageStats,
  Tag,
  TemplateMeta,
  WorkspaceMeta,
  PluginApproval,
  McpStatus,
} from "../../types";

/**
 * 块级检索的一条命中（与 Rust `search::ChunkHit` **同形**：序列化走 camelCase）。
 *
 * 为什么两类 owner 各占一个字段：块可以属于**页面**（`page:<id>`）或**附件**（`att:<id>`），
 * 消费方（AI 工具、将来的块级 UI）必须能回链到其中之一 —— 塞一个 `owner` 字符串让调用方自己拆
 * 只会在两个平台里长出两种拆法。
 */
export interface ChunkHit {
  chunkId: string;
  pageId: string | null;
  attId: string | null;
  ord: number;
  loc: string;
  snippet: string;
  score: number;
}

export interface SyncConfig {
  server_url: string;
  token: string;
  space_id: string;
  device_id: string;
  last_pushed_seq: number;
  last_pulled_seq: number;
}
export interface SyncProfile {
  ws_id: string;
  server_url: string;
  token: string;
  space_id: string;
  last_pushed_seq: number;
  last_pulled_seq: number;
  /** P6.1「每空间开关」：1 = 同步附件**字节**（默认）；0 = 只同步元数据、字节按需。
   *  ⚠️ 只管字节——附件行仍随 `changes` 同步，所以关掉后对端"看得见但打不开"。 */
  sync_attachments: number;
}
export interface WorkspaceSyncResult {
  ws_id: string;
  pushed: number;
  pulled: number;
  last_pushed_seq: number;
  last_pulled_seq: number;
  error: string | null;
  conflicts: SyncConflict[];
  /**
   * ★ B 方案（2026-09-22）：本轮**页级保留本地**、已把"那一版远端内容"存进待裁决清单的**页面数**。
   * 与 `conflicts` **不是一回事**（别合成一个值）：`conflicts` 是"要你选保留本地/采用远端"的提示，
   * 这个是"已经替你留了痕、随时可以在「待取回的远端版本」里裁决"的件数。详情走 `list_pending_remote_pages`。
   */
  pending_remote_pages?: number;
  /** P6.1：附件同步**因开关被关掉而中途停止**（界面据此显示"因开关关闭而停止"）。 */
  attachments_paused: boolean;
  /** P6.1：本轮**因开关关闭而未传**的附件件数（界面显示"未上传 N 个 / 未下载 M 个"）。
   *  ⚠️ 定义是"**被开关挡下**"的件数，**不含**因网络失败而没传成功的件数。 */
  attachments_skipped_upload: number;
  attachments_skipped_download: number;
  /** C1：停止原因——`""` / `"switch"`（P6.1 开关）/ `"disk_floor"`（磁盘余量不足）/
   *  `"run_cap"`（撞上本轮总量上限）。`attachments_paused` 只说"停了"，这个说清"为什么停"。 */
  attachments_paused_reason: string;
  /** C1：因**单文件超过阈值**而跳过的件数。 */
  attachments_skipped_too_large: number;
  /** C1：**传输失败**（网络抖动 / 服务端错误）而跳过的件数。⚠️ 与"被开关挡下"是两码事：
   *  这些是本该传、但没传成功的 ⇒ 必须单独可见，否则就是静默丢件。 */
  attachments_failed: number;
  /** C1：本轮实际下载的字节数（默认"只报告不拦截"，报告的就是它）。 */
  attachments_bytes_downloaded: number;
}

/** C1 预算刹车（2026-09-15）的设备级设置。默认值由 Rust 侧裁定：
 *  磁盘余量下限 **1 GB（硬性、不可关）**、单文件阈值 **100 MB**、本轮总量 **0 = 只报告不拦截**。 */
export interface SyncBudget {
  /** MB；**硬性、不可关**（Rust 侧会夹取到 ≥256）。 */
  disk_floor_mb: number;
  /** MB；`0` = 不限。 */
  max_file_mb: number;
  /** MB；`0` = 只报告不拦截。 */
  max_run_mb: number;
  /** C2：只在 Wi-Fi 下自动同步。 */
  wifi_only: boolean;
}

export interface SyncConflict {
  entity_id: string;
  title: string;
}

/**
 * 桌面「近实时」流通道的**读数**（`sync_stream_status` 的形状，见 `src-tauri/src/sync_stream.rs`）。
 *
 * `running=false` 是**正常情况**（没绑服务器/没选空间/用户关掉了开关）—— 不是错误；
 * `reason` 说明是哪种，`last_error` 只装"真出过的问题"（**不静默**：界面据此能说清为什么没有近实时）。
 */
export interface SyncStreamStatus {
  running: boolean;
  ws_id: string;
  server: string;
  /** 最近一次收到帧的时刻（ms；`0` ＝ 还没收到过）。 */
  last_event_at: number;
  /** 当前这轮**连续**重连次数（收到帧后清零）—— 持续变大说明这条流一直连不上。 */
  reconnects: number;
  last_error: string;
  /** 为什么没在跑：`"no-binding"` / `""`。 */
  reason: string;
  /** L4a 读数：收到过的帧里最大的 `seq`（`0` ＝ 还没收到过带 `seq` 的帧）。 */
  last_seq: number;
  /** L4b 读数：判定为跳号的**次数**（`0` ＝ 从没跳号过）。 */
  gap_count: number;
  /** L4b 读数：最近一次跳号时那个 `seq`（`0` ＝ 从没跳号过）。 */
  last_gap_seq: number;
}

/**
 * 局域网发现的**读数 ＋ 状态行**（`lan_status` 的形状，见 `src-tauri/src/sync.rs::LanStatus`）。
 *
 * 口径（施工单 §2 ④ ／ 简报 §7）：**「没走成直连」是一个可断言的结果，不是静默降级** ——
 * 用户要能分辨"走了局域网"／"网段里没人"／"有人但都不服务这个空间"这三件**处置完全不同**的事。
 *
 * ⚠️ `line` 是 **Rust 侧 `lan::status_line` 的原文**：界面直接显示它，**不要**自己按地址形状
 * 再拼一次档位（那样会在"用户把配置地址填成私有网段"时说出与真实路由矛盾的档，判据 ⑭ 钉这条）。
 */
export interface LanStatus {
  /** 发现层现在开着吗（没绑同步 ⇒ 关，广播/监听整条不起）。 */
  enabled: boolean;
  /** **活着**的对端数（过对端存活期的不算）—— 与状态行里那个"N 台"是同一个数。 */
  peers: number;
  /**
   * 这一次走的是哪一档：`"lan"` / `"configured"` / `""`（尚未绑定）。
   *
   * ⚠️ 来自 Rust 的 `Route`（`lan::LinkKind::as_str`）：界面**只能拿它换标题**，
   * **不许**按地址形状自己再判一次档（判据 ⑭ 钉这条）。
   */
  kind: "lan" | "configured" | "";
  /** 状态行原文：「同步地址：直连（同一网络）… ｜ 附近发现 N 台 ｜ 中枢：<名字>」那一串。
   *  （⚠️ 2026-10-01 按 `lan.rs` 现口径改；旧词「直连（局域网）／本网段发现」只作历史保留 ✓。） */
  line: string;
  /**
   * ★ 丙-③-b-2b-2：**网格（对等交换）这一档的读数**（与 Rust `mesh::MeshConfigState` 同形）。
   * 面板据此开关与显示；`lan_status` 只**读**它，不开窗。
   */
  mesh: MeshConfigState;
  /**
   * ★ 丙档「附近设备」（2026-09-29）：**同网段里听得见的每一台别的设备**。
   *
   * ⚠️ 三条口径（与 Rust 侧 `sync::LanStatus.nearby` 逐字对齐）：
   * 1. **它与 `peers` 来自同一次读数** ⇒ `peers === nearby.length` 恒成立
   *    （`INV-NEARBY-one-source`）—— 界面**不许**自己数对端（数两遍就会漂）；
   * 2. **未启用发现层 ⇒ 空**（不是"网段里没人"）；
   * 3. **它不按当前空间过滤** —— "附近有哪几台设备"与"哪几台服务我这个空间"是两件事，
   *    后者由每一条的 `serves_current` 表达（**界面不许自己算这条交集**）。
   */
  nearby: NearbyPeer[];
}

/**
 * 同网段里的一台**别的设备**（与 Rust `sync::NearbyPeer` **逐字段相同**）。
 *
 * ⚠️ 字段名是 **snake_case**：Rust 侧 `LanStatus` **没有** `rename_all = "camelCase"`
 * （它只有 `#[derive(Serialize)]`，发出来的就是 snake_case —— 与它其余字段一致）。
 * **不许**只给新字段加一个 `rename_all`（一个结构体两种风格，规格 §3.2）。
 */
export interface NearbyPeer {
  /** 设备身份：**排障与去重**用，不许进用户可见的句子（`INV-UI-copy-no-internal-ids`）。 */
  device_id: string;
  /** 可能是空串（那台设备没报名字）⇒ 界面**如实说**，不许回落成 id 前几位。 */
  device_name: string;
  /** ⭐ 08-b②：对方公告里的**可显示短标识**（4–6 字符）。老对端不发 ⇒ 空串 ⇒
   *  界面**如实**说「对方没报短标识」（用 `src/lib/peerIdentity.ts` ✓），⛔ 不许回落成 id ✗。 */
  short_id: string;
  /** 收到它公告的来源地址（ip）。⚠️ 默认**不显示**（规格 §3.4：只用于排障）。 */
  addr: string;
  /**
   * ⭐ **2026-10-29（owner 拍 J9「精确端口读数」）**：⭐ 对端公告里 `hub_base` 的**端口** ✗
   * —— 界面据此把「两端参数不一致」从**原因清单**升级成**精确比对**（「本机 :8788 / 对方 :47999」✓）。
   *
   * ⚠️ 解析**只在 Rust 一处**（`lan::port_of_base` ✓）：公告里有显式端口才给数字；
   * 没报 `hub_base`／没有显式端口／坏 URL ⇒ **`null`**（⛔ 不按 http 默认 80 猜 ✗）。
   * ⚠️ `undefined`（老构建没这一格）与 `null` **同一处置**：当作"对方没报端口" ✓。
   * ⚠️ 端口号**可以显示给用户** ✓；⛔ **地址／设备号／配对暗号一律不进可见文案** ✗。
   */
  announced_port?: number | null;
  /** 它**自己声明**在服务哪些空间（远端 `space_id`）。界面不许自己算交集。 */
  spaces: string[];
  /** 它跟我**当前这个空间**相不相关（**Rust 判的**，界面直接显示）。 */
  serves_current: boolean;
  /** ⭐ **P-B（2026-10-13）**：上面那个布尔**为什么**是现在这个值 —— **原因码**（Rust 判的）。
   *
   *  取值：`"ok"` ／ `"no_secret"`（⭐ **本机这一侧还没有可直连的标识**：个人档＝没填配对暗号、
   *  团队档＝没绑组织空间）／ `"space_deleted"`（⭐ 对端报的那个空间在**本机已删**）／
   *  `"peer_not_serving"`（对端**没报**它服务谁）／ `"mismatch"`（两边都报了但对不上）。
   *
   *  ⚠️ 它**不参与任何判定** ⇒ ⛔ 界面**不许**拿它去开关按钮（开关仍旧只看 `serves_current`）；
   *  它只负责把"**看起来一样**"的三种处境**分开说**（缺暗号 ／ 空间已删 ／ 对端没服务）。
   *  ⛔ 它是**码**、不是人话，且**不含任何值**（尤其**不含暗号** —— `INV-UI-copy-no-internal-ids`）。 */
  serves_reason: string;
  /** ★ 它能不能被直接拉（那一行的第二列据此如实说"它没报可以直连的地址"），与 `mesh::mesh_peers` 同一把尺。
   *  ⚠️ 名字取自 2026-09-29 丙-乙片（当时它管的是「有没有邀请按钮」）——同日晚 owner 裁定 §14 撤掉了邀请，
   *  这个字段**留下来了**：它现在的语义是"**能不能被直接拉**"，不是"能不能被邀请"。 */
  invitable: boolean;
  /** ⭐ 2026-10-12（设备身份第 3 步）：对方的 **Ed25519 公钥**（十六进制 64 字符）。
   *  ⭐ 点「信任这台设备」时把它一起交给后端（那一下 ＝ **允许它来拿我的**）。
   *  ⚠️ 公钥**不是秘密**（它本来就随公告发出去）。⚠️ 老对端没这一格 ⇒ **空串** ⇒
   *  界面**如实**说「这一台还没报出它的身份」，⛔ 不许拿 `device_id` 凑一个。 */
  pubkey: string;
  /**
   * ⭐ **P-3a（2026-10-13，owner 承诺 R7）**：⭐ **这一台「钥匙变了」吗** ✗（**逐台** ✓ ——
   * 那条全局 `trustState` 推不出逐台 ✓）。
   *
   * ⚠️ **比的是**：本条公告的 `pubkey`（上面那一格 ✓）**vs** 本机 `mesh_paired_devices.pubkey`
   * （Rust 侧走 `db::paired_pubkeys` ✓）⇒ 两边**都有**且**不等** ⇒ `true` ✓。
   *
   * ⚠️ ⭐ **可空** ✗：`null` ＝ **读不到**（对面没报公钥／本机册子里没记过它 ✓ —— 原因见 `key_reason` ✓）
   * ⇒ ⛔ **绝不许把 `null` 当 `false`（「没变」）读** ✗：「没变」是**一个结论** ✓，
   * 「读不到」是**没有结论** ✓（与那几格读数同一把尺 ✓）。
   * ⛔ **不参与任何判定** ✗（判定仍是 `serves_current` ✓）。
   */
  key_changed: boolean | null;
  /** ⭐ 上面那一格的**原因码** ✓（⛔ 不含任何值 ✗ —— 尤其**不含公钥** ✓）：
   *  `"ok"`（比过 ✓）／`"peer_no_key"`（对面没报 ✓）／`"no_record"`（本机没记过 ✓）。 */
  key_reason: string;
  /**
   * ⭐⭐ **2026-11-08（P3-0b 消费第一步）**：对方公告里报的 **QUIC/iroh 端点候选地址**
   * （Rust `lan::LanAnnounce.quic_addrs` → `sync::NearbyPeer.quic_addrs`；
   *  元素是**不透明字符串**，形如 `ip:port`）。
   *
   * ⚠️ **P3-2 才消费**：⛔ 界面**不许**把它显示成"可用／已连接"、⛔ 不许据此改任何同步行为；
   * 本笔只把读数透到契约里（`Rust` 侧**原样复制**，不解析/不校验/不去重）。
   * ⚠️ 老对端没报／旧 Rust 构建缺这一格 ⇒ `undefined`；**`undefined` 与空数组同一处置**
   * （都是"没有"），⛔ 不许拿它当"一定连得上"或"一定连不上"的证据（P3-2 才校验）。
   */
  quic_addrs?: string[];
  /**
   * ⭐ **P3-3b 第二小步（2026-11-08）**：对端公告里的 `hub_space_uids`
   * （Rust `lan::LanAnnounce.hub_space_uids` → `sync::NearbyPeer.space_uids`；
   *  与 `spaces` **同序**，元素 32 位 hex，读不到时是**空串占位**）。
   *
   * ⚠️ **只透传、不消费**：P3-3b 后续才拿它当**稳定空间标识**；⛔ 今天**不得据此改任何行为**
   * （融合/挑对端仍只看 `spaces`/`serves_current`）；老构建缺这一格 ⇒ `undefined`
   * （与空数组同一处置 = "没有"）。
   */
  space_uids?: string[];
}

/** 一轮网格交换里**一台对端**那一行（与 Rust `mesh::PeerPullReport` 逐字段相同）。 */
export interface MeshPeerPullReport {
  peer: string;
  fetched: number;
  applied: number;
  cursor: number;
  /**
   * ★★ 丙-⑤：这一轮里**你本机那一版让给了远端**的页数（⟹ 已存进**版本历史**）。
   * ⚠️ 网格这一档**没有服务端**那份冲突清单 ⇒ 这一项是"你输了但没丢"的唯一凭证；
   * 界面上它只出现在 `note` 那句人话里（由 Rust 拼好），**不要在组件里自己数或自己判**。
   */
  superseded: number;
  /** ★★ 丙-⑤：这一轮里**等你裁决**的页数（⟹ 远端那一版在「待取回的远端版本」里）。 */
  awaiting: number;
  /** 拉不动时**如实写在这里**（`null` ＝ 这一台这一轮没问题）。 */
  error: string | null;
}

/** 一轮网格交换的总读数（与 Rust `mesh::MeshRoundReport` 逐字段相同）。 */
export interface MeshRoundReport {
  /** 网格这一档现在能不能用 —— 判据是"配没配监听地址"。 */
  enabled: boolean;
  /** **说得出为什么**：用户要能分辨"没开"／"开了但网段里没人"／"有人但都拉不动"。 */
  note: string;
  candidates: number;
  /** ⭐ 2026-10-29：本轮**真的收下**的页数（Rust 侧各对端 `applied` 之和）。 */
  applied: number;
  peers: MeshPeerPullReport[];
  /** 本机窗口**实际**绑在哪儿（没开 ⇒ `null`）。 */
  window: string | null;
}

/**
 * ⭐ **P3-1a 第一刀**：一个空间在「全部空间同步」里的结果
 * （与 Rust `sync::MeshSyncAllSpace` 逐字段相同）。
 *
 * ⚠️ `report` 与 `error` **互斥**：成功 ⇒ `report != null && error == null`；
 * 失败 ⇒ `report == null && error != null`（失败不连坐，其它空间照跑）。
 */
export interface MeshSyncAllSpace {
  wsId: string;
  report: MeshRoundReport | null;
  error: string | null;
}

/**
 * ⭐ **P3-1a 第一刀**：`mesh_sync_all_now` 的汇总（与 Rust `sync::MeshSyncAllReport` 逐字段相同）。
 *
 * `spaces` 顺序＝Rust 逐空间串行编排顺序（＝`sync_profiles` 顺序）；
 * `applied/candidates` 只累加**成功**空间（失败行没有 report）。
 */
/**
 * ⭐ **P3-1a 第二刀（task-54）**：App 自动同步**一轮**的汇总（Rust `sync::SyncCoreRoundReport`）。
 * · `server`：服务端那一支逐空间串行结果（只含 `server_url`＋`space_id` 都有的档案；失败行带 `error`）；
 * · `mesh`：网格那一支所有 profiles 逐空间串行汇总（失败不连坐）。
 * ⚠️ 定时器/网络闸门/退避仍在前端 —— 这条命令只做"编排"。
 */
/**
 * ⭐ **P3-1a 第四刀（task-57）**：`sync-core-round` 事件载荷（Rust `sync_core::SyncCoreRoundEvent`；
 * camelCase；**脱敏**：只有计数，无空间名/正文/路径/hash）。
 */
export interface SyncCoreRoundEvent {
  serverSpaces: number;
  serverErrors: number;
  meshSpaces: number;
  meshOk: number;
  meshFailed: number;
  meshApplied: number;
  hadChanges: boolean;
  emptyStreak: number;
  nextDelayMs: number;
}

/**
 * ⭐ **P3-1b IPC 只读查询（task-63）**：daemon 的 `/status` 结果包装。
 * daemon 不在/文件坏/超时 ⇒ `reachable=false` + `reason`（**不抛 UI**）；`status=null`。
 */
export interface SyncCoreIpcStatus {
  reachable: boolean;
  reason: string | null;
  status: SyncCoreStatus | null;
}

/** ⭐ 只读状态读数（Rust `sync_core::SyncCoreStatus`；默认 `enabled/running=false`）。 */
export interface SyncCoreStatus {
  /** 有效开关（env OR runtime）。 */
  enabled: boolean;
  /** ⭐ task-58：runtime 开关（App 按闸门启停 Core 用的那个位；默认 false）。 */
  runtimeEnabled: boolean;
  running: boolean;
  /** 最近一轮（没有 ⇒ null；⛔ 不编造）。 */
  lastRound: SyncCoreRoundEvent | null;
}

export interface SyncCoreRoundReport {
  server: WorkspaceSyncResult[];
  mesh: MeshSyncAllReport;
}

export interface MeshSyncAllReport {
  spaces: MeshSyncAllSpace[];
  total: number;
  ok: number;
  failed: number;
  applied: number;
  candidates: number;
}

/**
 * ⭐ **P1.5 主件 · A1**（2026-10-13）：一个空间在"网格面"上的形状 ✗
 * （与 Rust `mesh_panel::MeshPanelScope` **逐字段相同** ✓）。
 *
 * ⚠️ ⭐ **不含任何内部标识** ✗：`ws_id` 是**本机**的空间 id ✓（界面拿它当行键 ✓），
 * ⛔ 协议空间／暗号（`space_id`）**只在 Rust 侧用来判断**、⛔ 不回给界面 ✗
 * （`INV-UI-copy-no-internal-ids` ✓）。
 */
export interface MeshPanelScope {
  /** 本机空间 id ✓（与 `list_workspaces` 那些 `id` 同源 ✓）。 */
  wsId: string;
  name: string;
  /** `''` ＝ 未分类 ⇒ 界面**如实说**，⛔ 不替它猜成"个人" ✗。 */
  kind: string;
  /** ⭐ 这一侧**对外宣称在服务**它吗 ✓（与窗口同一把尺 ✓；Web 上恒 `false` ✓）。 */
  announced: boolean;
}

/** ⭐ 一条"空间"（只够界面列出来 ✓）。 */
export interface MeshPanelSpace {
  id: string;
  name: string;
}

/**
 * ⭐ `mesh_panel_spaces` 的读数 ✓。
 *
 * ⚠️ ⭐ **`offer` 本片留空** ✗（**待 B 片** ✓：owner 拍板 1 ＝ 这台机器**通过网格对外宣称
 * "我在服务"**的空间 ✓）⇒ ⛔ 空数组在这里**只表示"还没接线"** ✗，**不表示"没有"** ✗ ——
 * 界面不许把这两件事显示成同一种 ✓。
 */
export interface MeshPanelSpaces {
  offer: MeshPanelSpace[];
  /** ⭐ ＝ 本机**现在存在**的空间 ✓（`deleted_at IS NULL` ✓）。 */
  local: MeshPanelSpace[];
}

/**
 * ⭐ 2026-11-10（owner 批 B）：一条「同名但 `space_uid` 不同」的待确认冲突。
 *
 * ⚠️ 只含**同步元数据**（对端设备 id / 对端报的空间 uid / 两边的名字 / 最近时刻）——
 * ⛔ 不含任何页面正文 ✗。界面文案里**不显示** `peerUid`（内部标识）。
 */
export interface MeshUidConflict {
  /** 对端设备 id（只用于调确认命令，⛔ 不进界面文案）。 */
  peerDevice: string;
  /** 对端那一侧报的 `space_uid`（内部标识，⛔ 不进界面文案）。 */
  peerUid: string;
  /** 本机这个空间的名字。 */
  localName: string;
  /** 对端载荷里报的空间名。 */
  peerName: string;
  /** 最近一次看到冲突的时刻（毫秒）。 */
  lastSeenAt: number;
}

/**
 * ⭐ **A3（2026-11-21）**：一条**用户勾选**的待确认键（＝ 确认表的主键）。
 *
 * ⚠️ 只在请求体里出现；⛔ 不进界面文案（内部标识，`INV-UI-copy-no-internal-ids`）。
 */
export interface MeshUidKey {
  peerDevice: string;
  peerUid: string;
}

/** ⭐ **A3（2026-11-21，owner 拍「只批量、不传播」）**：批量确认的**读数**（只回数量，⛔ 不回任何 uid/正文）。 */
export interface MeshUidBatchDone {
  /** 真正写进确认表的对数（＝ 勾选命中数；**不做传播**）。 */
  written: number;
}

/**
 * ⭐ **2026-11-11（§13 A2）**：一条对等体的只读水位（⛔ 不含 `device_id`／正文）。
 * 界面按 `index` 显示（内部设备 id 不上界面 —— `INV-UI-copy-no-internal-ids`）。
 */
export interface MeshPeerWatermark {
  /** 对端序号（1 起）。 */
  index: number;
  /** 本机已收该对端到哪个 `device_seq`（0 ＝ 还没收过）。 */
  cursor: number;
  /** ⭐ 2026-11-12（§13 S1）：最近一次成功同步在 TTL 内吗？`null` ＝ 还没有成功记录（未知）。 */
  online: boolean | null;
  /** ⭐ 距离最近一次成功同步过了多少毫秒（`null` ＝ 还没有成功记录）。 */
  lastOkAgoMs: number | null;
}

/** ⭐ **§13 A2 第一刀**：当前空间的只读水位读数（本机高水位 ＋ 各对端已收水位）。 */
export interface MeshWatermarks {
  spaceName: string;
  localMaxSeq: number;
  peers: MeshPeerWatermark[];
  /** ⭐ 2026-11-12（§13 S1）：在线/离线/未知（未知＝还没有成功记录）。 */
  onlineCount: number;
  offlineCount: number;
  unknownCount: number;
  /** 口径说明（人话；界面可原样展示）。 */
  note: string;
}

/** 网格设置的**读数**（与 Rust `mesh::MeshConfigState` 逐字段相同）。 */export interface MeshConfigState {
  enabled: boolean;
  bind: string | null;
  /** ⚠️ **只说"设没设"**：口令本身不会回给界面（没有任何理由再拿回去一遍）。 */
  tokenSet: boolean;
  window: string | null;
  /**
   * ⭐ **U8（2026-10-01）**：这扇门**服务哪些空间**（Rust 侧**排过序** ⇒ 读数确定 ✓）。
   *
   * ⚠️ 一扇门可以服务**多个**空间（同一个绑定下的那些 ✓）；界面据此说清「这一扇门管几个」，
   * 而「关掉一个空间不许关掉整窗」这条口径也靠它才看得出来 ✓。
   */
  served: string[];
  /**
   * ⭐ **U11/T5（2026-10-02）**：这个空间**认了哪些设备**（界面靠它"点得出名字再逐台解除" ✓）。
   *
   * ⛔ **只有 `deviceId` 与时间，绝不含 `secret_sha256`** ✗ ——
   * 界面只需要能点名到那一台 ✓；哈希对它毫无用处、漏出去只有坏处 ✓（Rust 侧只 select 两列 ✓）。
   */
  paired: { deviceId: string; addedAtMs: number }[];
  /** 一句人话：开没开、**窗口开在哪**（服务多个空间时还会说清是几个）。 */
  note: string;
  /**
   * ⭐ **2026-10-14（owner：顶上那条绿字太长 ⇒ 拆两行）**：⭐ 单独一句「**别人拉不拉得到**」✓
   * —— 界面把它当**第二行**小灰字摆 ✓（第一行只说「监听地址／端口」✓）。
   *
   * ⚠️ 与 `note` 同一把尺：⭐ 后端原文 ✓、界面**不自己判档** ✓、过 `inlineMd` ✓。
   * ⚠️ 必填（⭐ 与 Rust `MeshConfigState` 同形 ✓）—— ⛔ 别写成可选 ✗：漏了它界面只会显示
   * 「报出去的是 未读到」✓，而那**看起来像读不到** ✗。
   */
  reach: string;
  /**
   * ⭐ **2026-10-14（owner 给了参照图）**：⭐ **枚举到的那个可达 base**（形如 `http://192.168.43.206:8788`）✓；
   * 枚举不出／窗口没起来 ⇒ `null` ✓。
   *
   * ⚠️ ⭐ 与 `window` **不是一回事** ✗：`window` 是"窗口**绑**在哪儿"（绑通配时就是 `0.0.0.0` ✗）；
   * 界面上「报出去的是 …」那句**只能用它** ✓（⛔ 拿 `window` 会写出 `0.0.0.0`，那是编造 ✗）。
   * ⚠️ 界面**只取 host** ✓（`new URL(...).hostname` ✓ 结构化 ✓，⛔ 不解析人话 ✗）。
   */
  announced: string | null;
  /**
   * ⭐ **U3（2026-11-12，owner 拍 ①A）**：**自动重试是否已停止**（连续 4 次网络类失败 ⇒ 回常态节拍）。
   * ⚠️ 只是读数：界面显示"已停止自动重试"并指向**已有的**手动入口（「立即同步」/「全部空间立即同步」）。
   * ⛔ 身份类失败（401/被移出/没配对）不会把它置真 —— 那类根本不做加速重试。
   */
  autoRetryStopped?: boolean;
  /** 已经用掉几次加速重试（0 ＝ 没在加速）；界面用它说"连续 N 次"。 */
  autoRetryStreak?: number;
}

/**
 * ⭐ 2026-10-11（任务 B）：⭐ **信任走到哪一步** ✗（与 Rust `mesh_trust::MeshTrustStateView` 逐字段相同 ✓）。
 *
 * ⚠️ `state` 是**机器读的那一格** ✓（`idle` ／ `trusted` ✓）—— ⭐ 界面**不许**自己从人话里猜 ✗。
 */
export interface MeshTrustStateView {
  /** `idle`（还没开始）／ `trusted`（通了）✓。 */
  state: string;
  /** 一句能给用户看的话 ✓（⛔ 不含任何内部标识 ✗）。 */
  message: string;
  /** 有没有**进行中**的握手 ✓（过期的不算 ✓）。 */
  active: boolean;
  /** 有几条「我想信任你」正等着被采纳 ✓（⭐ 只给**条数** ✗，⛔ 不给设备号 ✓）。 */
  pending: number;
}

/**
 * ⭐⭐ **2026-10-17**：⭐ **只开一轮比对** 命令的结果 ✗（与 Rust `mesh_trust::MeshTrustPrepare`
 * 逐字段相同 ✓）—— ⭐ 它**不登记信任** ✓（登记仍是 `mesh_trust_begin` ✓）。
 */
export interface MeshTrustPrepare {
  /** `false` ＝ 没开成（⭐ 如没给对面 ✓）—— 理由在 `message` 里 ✓。 */
  prepared: boolean;
  /** 一句能给用户看的话 ✓（⛔ 不含任何内部标识 ✗）。 */
  message: string;
}

/**
 * 「操作系统刚把一条 `shuyonote://` 交给应用」的宿主事件名。
 *
 * **必须与 Rust 侧 `src-tauri/src/deeplink.rs` 的 `EVENT_NEW_URL` 逐字符相同。**
 * 这类"前后端各写一遍字符串"是最容易悄悄对不上的地方，而且对不上的表现是
 * **什么都没有发生**（不是报错），所以它放在契约层、由两边的注释互相指着。
 * 事件载荷：`string[]`（原样的 URL 字符串，未解析）。
 */
export const DEEP_LINK_EVENT = "deep-link-new-url";

export interface EmailMeta {
  uid: number;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  seen: boolean;
  flagged: boolean;
  folder: string;
}

export interface EmailAccount {
  host: string;
  port: number;
  username: string;
  password: string;
  use_tls: boolean;
  auto_fetch: boolean;
  interval_minutes: number;
  smtp_host: string;
  smtp_port: number;
  smtp_security: string;
  smtp_user: string;
  smtp_pass: string;
  trusted_domains: string[];
  auto_trust_senders: boolean;
}

export interface EmailOpArgs {
  account: EmailAccount;
  uid: number;
  folder: string;
}

// ---- 一键发布到社区：给前端的形状（令牌不在其中，见 `community_connection` 的注释）----

/** 已连接时的信息：**没有令牌字段** —— 令牌只在本机文件里。 */
export interface CommunityConnection {
  base: string;
  username: string;
  scope: string;
  savedAt: string;
}

export interface CommunityDeviceStart {
  /** 给用户抄的码（`XXXX-XXXX`）。 */
  userCode: string;
  /** 客户端自己轮询用的码。 */
  deviceCode: string;
  verifyUrl: string;
  intervalSeconds: number;
  expiresInSeconds: number;
}

/** 轮询状态机：`approved` 之后后端已把令牌存下来了。 */
export type CommunityConnectState =
  | "pending"
  | "approved"
  | "expired"
  | "unknown"
  | "already_used"
  | `failed_${number}`;

/** 发布结果。分支按"用户该做什么"分，而不是按 HTTP 状态分。 */
export type CommunityPublishResult =
  | { status: "ok"; id: number; slug: string; url: string; idempotencyKey: string }
  /** 同一个幂等键还在处理中：稍后重试，不是错误。 */
  | { status: "inFlight" }
  /** 审核拦下（422），`error` 是社区给的原话。 */
  | { status: "rejected"; error: string }
  /** 令牌失效/被撤销 ⇒ 清本地令牌、回到"连接社区"。 */
  | { status: "unauthorized" }
  /** 403 `app_token_scope`：撞了 scope 白名单 —— 这是客户端 bug。 */
  | { status: "outOfScope" }
  | { status: "unexpected"; httpStatus: number; error: string };

/** 一张附件上传成功后的结果（与 Rust `UploadedAttachment` 同形，serde camelCase）。 */
export interface CommunityUploadedAttachment {
  /** 调用方手里那个 hash（本机附件 sha256），用来把正文里的本地引用换成社区地址。 */
  localHash: string;
  /** 社区算出来的 hash。正常情况下与 `localHash` 一致（同一份字节的 sha256），但**以它为准**。 */
  hash: string;
  /** 写进正文用的地址：**相对路径** `/attachments/<hash>`（社区自己的文档就是这么引用的）。 */
  url: string;
  mime: string;
  size: number;
}

/**
 * 一页的**发布台账**（与 Rust `PublishState` 同形）。
 *
 * 为什么需要它：发布时那份内容的**指纹**被记在这里，界面才能回答"这份内容发过没有、
 * 上次发出去的是不是同一份" —— 以及"再发一次是社区回放（不会多一篇）还是新建一篇"
 * （**P2 之前每次都会新建一篇**，用户更该知道）。台账是**只读**的：写入由后端在发布成功时自己做。
 */
export interface CommunityPublishState {
  pageId: string;
  slug: string;
  url: string;
  /** 发出去的那份内容的**指纹**（与 `community_publish_note` 收到的 `rev` 同源）。 */
  publishedRev: string;
  publishedAt: number;
}

/**
 * 社区侧的一个板块（`GET /api/boards`，公开只读）。
 *
 * 界面只让用户从这份列表里挑 slug —— 社区对认不出的 slug 会**静默**当"未分类"，
 * 所以"能选出来"这件事本身就是白名单。
 */
export interface CommunityBoard {
  slug: string;
  name: string;
  description: string;
  /** 该板块的帖子数（界面把"有人气的"排前面）。 */
  posts: number;
}

/**
 * 发布时要用的社区词表：板块（选哪个）＋ 已有标签（建议用哪些）。
 * 与 Rust `community_publish::CommunityTaxonomy` 同形。
 */
export interface CommunityTaxonomy {
  boards: CommunityBoard[];
  tags: string[];
  /** 非空 = 某一边没拿到（网络/形状）；发布本身不受影响，只是没有建议可选。 */
  error: string;
}

/**
 * B 片 ①-a：换设备的**产出侧**读数（`pairing_export`）。
 *
 * 口径（`docs/plans/2026-09-25-b-slice-pake-selection.md`）：走路线 ① ⇒ **不做 6 位短码、
 * 不引任何密码学实现**；防"换码"靠**比对码** —— 所以 `check_code` 必须显示给人看。
 */
/** ⭐ **U11/T5（2026-10-02）**：**逐台解除**的读数（与 Rust `mesh::MeshPairedState` 逐字段相同）。
 *
 * ⚠️ 只回**事实**（这一台解除了没、还认几台 ✓），⛔ **不回任何秘密** ✗。
 */
export interface DeviceUnpairOutcome {
  /** 刚被解除的那一台。 */
  peer: string;
  /** **解除之前**它是不是真在名单里（`false` ⇒ 它本来就没配过 ⇒ 界面要说清 ✓）。 */
  wasPaired: boolean;
  /** 解除**之后**这个空间还认几台 ✓。 */
  pairedCount: number;
  /** 一句人话 ✓。 */
  note: string;
}

/** ⭐ T3（2026-10-01）：**设备直连**产出侧读数（`device_pair_export`）。 */
export interface DevicePairExportOutcome {
  /** `not_configured` ＝ 这一档没开（没填地址或没设口令）⇒ 没有东西可以配对过去。 */
  outcome: "ok" | "not_configured";
  /** 载荷原文（紧凑 JSON）。⚠️ **含窗口口令** —— ⛔ 不是可以随便转发的公开材料 ✗。 */
  text: string;
  /** **比对码**：另一端算出来的必须与这个逐位相同才继续。 */
  check_code: string;
  /** 这台设备的绑定写法（对端会照它连）。 */
  bind: string;
  bytes: number;
  qr_fits: boolean;
  qr_svg: string | null;
  message: string;
}

/** ⭐ T3：**设备直连**采纳侧读数（`device_pair_import`）。 */
export interface DevicePairImportOutcome {
  /**
   * ⚠️ **三态**（这条命令的核心）：`need_confirm` ＝ 还没拿到人核对过的码 ⇒ **一个字节都没写**；
   * `rejected` ＝ 传了但对不上 ⇒ 同样零写入；`ok` ＝ 逐位相同 ⇒ 这时才写接线。
   */
  outcome: "ok" | "need_confirm" | "rejected";
  check_code: string;
  bind: string;
  message: string;
}

/** ⭐ U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）：**邀请**生成读数（`invite_export`）。 */
export interface InviteExportOutcome {
  /** `not_configured` ＝ 这台还没配好设备直连（没地址/没口令）⇒ 没有东西可以邀请过去。 */
  outcome: "ok" | "not_configured";
  /** 邀请原文（紧凑 JSON）。⚠️ **含窗口口令** —— 只发给你自己那台设备。 */
  text: string;
  qr_svg: string | null;
  qr_fits: boolean;
  bytes: number;
  /** 一次性 nonce（32 hex）。界面拿它去「没用掉的邀请」里撤销。 */
  nonce: string;
  /** 到期时刻（unix ms；签发 + 10 分钟）。 */
  exp: number;
  /** 一句人话（界面原样显示）。 */
  message: string;
}

/** ⭐ U1：邀请采纳读数（`invite_import`）。`rejected` ⇒ **一个字节都没写**。 */
export interface InviteImportOutcome {
  outcome: "ok" | "rejected";
  message: string;
}

/** ⭐ U1：邀请台账的一行（只含元数据，⛔ 不含邀请正文）。 */
export interface InviteRow {
  nonce: string;
  to_device_id: string;
  exp: number;
  created_at: number;
  used_at: number | null;
  revoked_at: number | null;
}

export interface PairingExportOutcome {
  outcome: "ok" | "no_material";
  /** 配对载荷原文（紧凑 JSON）。`no_material` 时是空串。**不是秘密**，但要只交给自己那台设备。 */
  text: string;
  /** **比对码**：另一端算出来的必须与这个逐位相同。 */
  check_code: string;
  bytes: number;
  /** 袋子里有几个盒子。 */
  spaces: number;
  /** 本机设备标识（显示"来自哪台设备"用）。**不是秘密**。 */
  device_id: string;
  /** 装得进一张二维码吗。`false` 时 `message` 里会说明走文本/拆码。 */
  qr_fits: boolean;
  /**
   * 装得下时：**一张二维码的 SVG**（界面当 data URI 贴进 `<img>`）；装不下 ⇒ `null`。
   *
   * ⚠️ 装不下就一定是 `null` —— 后端绝不画一张装不下的码。
   */
  qr_svg: string | null;
  /** 一句**人话**（界面原样显示）。 */
  message: string;
}

/** B 片 ①-a：换设备的**采纳侧**读数（`pairing_import`）。 */
export interface PairingImportOutcome {
  outcome: "ok" | "already_local" | "rejected";
  /** 这段载荷的比对码 —— 界面**必须显示出来**让人核对（`rejected` 时为空）。 */
  check_code: string;
  spaces: number;
  /** `already_local` 时：本机已有的空间。 */
  local_spaces: string[];
  /** `already_local` 时：覆盖之后会**失去**的空间（覆盖后那台设备再也开不开它自己的库）。 */
  would_lose: string[];
  /** 一句**人话**（界面原样显示）。 */
  message: string;
}

/** 一条 ECDICT 词条（只带界面要用的列；上游还有 bnc/frq/collins，本期不消费）。 */
export interface DictionaryEntry {
  word: string;
  phonetic: string;
  translation: string;
  definition: string;
  pos: string;
  tag: string;
  exchange: string;
}

/**
 * 查不到的**类别**。
 *
 * ⚠️ 存在的理由与 Rust 侧 `dictionary::MissKind` 同一条：界面文案要**如实**
 * （"没选中"／"中文词条英汉词典结构上没有"／"英文词但未收录"／"选太长了"是四件不同的事）。
 * 用一个 `null` 表达不了，于是界面只能含糊其辞 —— 那正是"不许静默空白"要挡的。
 */
export type DictionaryMissKind = "empty" | "not_english" | "not_found" | "too_long";

/**
 * 一次划词查询的结果。**三种状态互斥**（`status` 是判别键），**没有"空结果"这第四态**。
 *
 * ⚠️ `unavailable`（没装词典）与 `not_found`（装了但没这个词）**必须分开**：
 * 混在一起会让用户以为"查过了、没这个词"，而事实是"根本没查"。
 */
export type DictionaryLookupOutcome =
  | { status: "found"; query: string; matched: string; entry: DictionaryEntry }
  | { status: "not_found"; query: string; kind: DictionaryMissKind; message: string }
  | { status: "unavailable"; message: string }
  /**
   * ⭐ task-14（2026-11-01）：**这一项被用户在「设置 → 能力」里停用了**。
   *
   * ⚠️ 与 `unavailable`（没装/坏了）**必须分开**：处置完全不同 —— 一个去下载，
   * 一个去启用。混成一个状态，界面就只能说"未就绪"，把用户自己的选择说成故障。
   */
  | { status: "disabled"; message: string };

/**
 * 词库 pack **首次下载**完成后的读数（对应 `dictionary.rs::PackInstallReport`）。
 *
 * ⚠️ 下载由 **Rust 侧**做（86 MiB 过 base64-IPC 那条链结构上不成立）：先写 `.part` 再改名，
 * 白名单 ＋ 钉死 sha256 ＋ 体积（＝pin），校验不过 ⇒ **一个字节都不留**。
 * 进度走事件 `dictionary-pack-progress`（`{ received, total }`；没给 Content-Length ⇒ `total: null`）。
 */
export interface DictionaryPackInstallReport {
  /** 落点（`dictionary.rs` 第 2 顺位读的那个文件）。 */
  path: string;
  bytes: number;
  sha256: string;
  /** 取数来源（镜像仓地址），排错用。 */
  source: string;
}

/** 词典状态读数（界面据此决定显不显示"本地词典"那一档；`entries: null` = 读不出来，不猜）。 */
export interface DictionaryStatus {
  available: boolean;
  /**
   * ⭐ task-14：**盘上有没有那个词库文件** —— 与 `available` **不是一回事**：
   * 有文件但被用户停用 ⇒ `installed: true` ／ `available: false` ／ `disabled: true`。
   * 界面靠它把"已装但已停用"那一行留在「可用（已装）」里（⛔ 不许当成"没装" ✗）。
   */
  installed: boolean;
  /** ⭐ task-14：这一项在「设置 → 能力」里被停用了（停用 ⇒ `available` 恒为 false）。 */
  disabled: boolean;
  path: string | null;
  bytes: number | null;
  entries: number | null;
  source: string | null;
  /**
   * ⭐ 完整性：`true` = 字节数与 sha256 都过了；`false` = 没过（半包/指纹不符）；
   * `null` = 没有文件可核。
   *
   * ⚠️ `available: false` 时它才可能是 `false` —— 界面必须把"没装"与"装了但坏了"分开说
   * （两句话不同），⛔ 两者都不许说成"就绪"。
   */
  verified: boolean | null;
  message: string;
}

/**
 * 中继「连接那一格」的读数（图⑤）—— ⭐ **`label` 与 `detail` 都是后端出的原文** ✓，
 * 界面只负责摆上去（与 `LanStatus.line` 同一条纪律：同一件事只有一处实现 ✓）。
 *
 * ⚠️ `state === "unchecked"` ＝ **还没检查过** ⇒ ⛔ 界面绝不许把它显示成"已连上" ✗。
 */
export interface RelayConnectionView {
  state: "unchecked" | "connected" | "denied" | "refused" | "unreachable";
  label: string;
  detail: string | null;
  checked_at: number | null;
}

/**
 * 中继「许可那一格」的读数（图⑧）—— ⭐ 天数与那句人话都由后端出 ✓。
 *
 * ⚠️ 两条硬口径：
 * 1. **读不到就明说** ✗ ⇒ `state === "missing"` 时 `days_left === null`，
 *    ⛔ 不等于 0 天、⛔ 更不许显示"永久" ✗；
 * 2. `crossnet_allowed` **只**表示"放不放行**新建**跨网连接" ✓ ——
 *    ⛔ 与"本机能不能用"无关 ✗（到期只收回跨网：本机读写搜改一律照旧 ✓）。
 */
export interface RelayLicenseView {
  /** ⭐ `refused`（2026-10-11 加）：⭐ **有签名文本但验不过** ⇒ 读数里一个天数都没有 ✓。 */
  state: "ok" | "grace" | "expired" | "not_yet" | "missing" | "refused";
  days_left: number | null;
  grace_days_left: number | null;
  label: string;
  crossnet_allowed: boolean;
  /**
   * ⭐ 这一格的读数**从哪来的** ✗（2026-10-11 加，⭐ 后端原文 ✓）：
   * `verified`（签名文本验过了 ✓）／ `refused`（有文本但验不过 ✓）／
   * `placeholder`（没有签名文本 ⇒ 只有裸数字 ✓）／ `unstated`（只拿到窗口、没说来源 ✓）。
   */
  source: string;
  /** ⭐ 拒收那一档的机器可读码 ✗（⭐ 其余档为 `null` ✓）：`bad_shape`／`unknown_kid`／`bad_signature`／`not_yet`／`expired`／`no_crossnet_cap`。 */
  refusal: string | null;
}

/** ⭐ 中继那两格的完整读数（形状与 `src-tauri/src/relay_client.rs::RelayStatus` 逐字段相同 ✓）。 */
export interface RelayStatus {
  /** 这一档在当前平台能不能用（Web 版恒 `false` ＋ 一句为什么 ✓）。 */
  available: boolean;
  /** 一句补充说明（用户可见；没有 ⇒ 空串）。 */
  note: string;
  configured: boolean;
  url: string | null;
  connection: RelayConnectionView;
  license: RelayLicenseView;
}

/**
 * ⭐ task-14（2026-11-01）：一条能力在「设置 → 能力」里的**启停读数**
 * （对应 Rust `abilities::AbilityEnabled`）。
 *
 * ⚠️ 它是**后端状态**，⛔ 不是界面自娱自乐的开关：`office-import` 的入口拦截、
 * `dictionary_status` / `dictionary_lookup` 的 `disabled` 都读同一份（`<app_data>/abilities-state.json`）。
 */
export interface AbilityEnabledFlags {
  id: string;
  /** 缺省（后端没这条记录）= 启用；读不到状态 ⇒ 界面按启用处理（fail-open，与 Rust 同口径）。 */
  enabled: boolean;
  /** 能不能卸载：`builtin` / `local-endpoint` ⇒ `false`（可禁用，但没有可删的 pack）。 */
  uninstallable: boolean;
}

/**
 * ⭐ task-14：卸载的读数（对应 Rust `abilities::UninstallReport`）。
 * ⚠️ `removed: false` = 它本来就不在（**幂等**，不是错误）；⛔ 界面不许把两者说成一样。
 */
export interface AbilityUninstallReport {
  /** 那个 pack 目录的路径（删之前记下的）。 */
  path: string;
  removed: boolean;
  bytes: number;
}

export interface CommandMap {
  // ---- 交付通道 shuyonote:// 的 OS 层（桌面） ----
  /**
   * 取走**待处理**的深链 URL（启动时 drain 一次）。
   *
   * 为什么需要它，而不只是听事件：主窗口是 `visible(false)` 先隐藏、页面 load 完才 show
   * （避免 WebView2 冷启动白屏），所以"应用没开时被唤起"那条事件在前端注册监听**之前**
   * 就已经发过了——只听事件会稳定丢掉冷启动深链。队列空时返回 `[]`，前端据此不做任何事。
   *
   * 返回值是**原样的 URL 字符串**（不含任何解析结论）：是 `page/` 还是 `save?`、
   * 参数合不合法，全部交给 `src/lib/deepLink.ts` 判——OS 层不重复一遍白名单。
   */
  deep_link_take: { args: undefined; result: string[] };
  /**
   * ⭐ Office 导入（task-15）：**取走**待导入的文件路径（**取走即空**）。
   *
   * 与上面的 `deep_link_take` **同一个理由**：`--import <文件>` 冷启动那条在 `.setup()` 里
   * `emit`，而那一刻前端还没挂载 ⇒ 只听事件会**稳定漏掉第一次** ✗
   * ⇒ 队列 ＋ 挂载时 drain 一次 ✓（去重靠"取走即空"，⛔ 不靠猜 ✗）。
   * 队列空时返回 `[]`（普通启动**零副作用** ✓）；路径是**原样的文件路径**，
   * 认不认、能不能转由 `src/lib/office/` 那条链判（OS 层不重复一遍白名单 ✓）。
   */
  office_import_take: { args: undefined; result: string[] };
  // ---- 能力（官方引擎 · 按需下载，桌面专属） ----
  // ⚠️ 落盘判据在 **Rust 侧**（白名单 ＋ 体积上限 ＋ sha256 自己再算一遍 ✓）——
  //    这里只是契约声明；`base64` 是下载好的包（页面已校验过一次，Rust 会再校验 ✓）。
  save_ability_pack: {
    args: { packId: string; base64: string };
    result: { path: string; bytes: number; sha256: string; audit: string };
  };
  // ⭐ task-14（2026-11-01）：能力的**启停**与**卸载**（桌面专属 —— 能力包只落在本机 packs 目录）。
  //    ⚠️ 白名单是**闭集**（`office-import` / `ecdict-en-zh` / `vlm-ocr`），后端对别的 id 一律拒；
  //    卸载**只删** `<app_data>/packs/<packId>` 且幂等；状态存 `<app_data>/abilities-state.json`（原子写）。
  ability_states: { args: undefined; result: AbilityEnabledFlags[] };
  ability_set_enabled: { args: { packId: string; enabled: boolean }; result: AbilityEnabledFlags[] };
  ability_uninstall: { args: { packId: string }; result: AbilityUninstallReport };
  // ---- P0 格式引擎（Kreuzberg v4.10.x，MIT；桌面专属） ----
  // ⚠️ 只**取文本**：不写派生表（`attachment_text` / `chunks` 的唯一写入者仍是 `src/lib/extract/` ✓）。
  // 补的是本仓既有 TS 链吃不下的一类：eml／msg／zip／7z／gz／rtf／odt／epub／学术格式 ✓。
  // ⚠️ 收 **base64 ＋ mime ＋ filename**（抽取层手上只有字节、没有路径 ✓）。
  // ⚠️⚠️ **注释不能插在键与 `args` 之间** ✗ —— `check-web-commands.mjs` 的解析正则是
  //    `/^\s{2}([a-z_0-9]+):\s*\{\s*args/gm`，要求 `args` **紧跟 `{`**；
  //    中间夹一行注释 ⇒ 它判"契约层缺这个命令"（2026-10-02 实测踩过 ✓ 判据是对的 ✓）。
  extract_with_kreuzberg: {
    args: { base64: string; mime: string; filename: string };
    result: { text: string; chars: number; ms: number; engine: string };
  };
  // ---- Email（聚合邮箱，桌面专属） ----
  email_save_as_note: { args: { args: { raw: string } }; result: PageDetail };
  email_fetch_inbox: { args: { args: { account: EmailAccount; folders: string[]; limit: number; offset: number; date_from?: string; date_to?: string } }; result: EmailMeta[] };
  // `errors`：拉取失败的账号（key = host|username）＋错误原文。**不许静默跳过**——见
  // `src-tauri/src/email.rs` 的 `EmailAccountError`：某账号拉不到时，它的邮件会整账号不在列表里，
  // 界面必须能说清"哪个账号、为什么"，否则用户只看到"这封信没来"。
  email_fetch_all: { args: { args: { folders: string[]; limit: number; offset: number; date_from?: string; date_to?: string; accounts?: string[]; force?: boolean } }; result: { emails: EmailMeta[]; unread: number; accounts: string[]; errors: { account: string; message: string }[]; fetched_at?: number } };
  email_fetch_all_months: { args: { args: { folders: string[]; accounts?: string[] } }; result: string[] };
  email_save_uid: { args: { args: { account: EmailAccount; uid: number; folder: string } }; result: PageDetail };
  email_get_body: { args: { args: { account: EmailAccount; uid: number; folder: string } }; result: string };
  email_get_html: { args: { args: { account: EmailAccount; uid: number; folder: string } }; result: string };
  email_get_message: { args: { args: { account: EmailAccount; uid: number; folder: string } }; result: { text: string; html: string } };
  email_get_attachments: { args: { args: { account: EmailAccount; uid: number; folder: string } }; result: AttachmentMeta[] };
  email_save_account: { args: { account: EmailAccount }; result: void };
  email_get_account: { args: undefined; result: EmailAccount | null };
  email_list_accounts: { args: undefined; result: EmailAccount[] };
  email_remove_account: { args: { account: EmailAccount }; result: boolean };
  email_unseen_count: { args: { args: EmailAccount }; result: number };
  email_list_folders: { args: { args: EmailAccount }; result: string[] };
  email_list_months: { args: { args: { account: EmailAccount; folders: string[] } }; result: string[] };
  email_set_flag: { args: { args: EmailOpArgs; flag: boolean }; result: void };
  email_mark_read: { args: { args: EmailOpArgs; read: boolean }; result: void };
  email_move_to_trash: { args: { args: EmailOpArgs }; result: void };
  email_move_many_to_trash: { args: { args: { account: EmailAccount; uids: number[]; folder: string } }; result: number };
  email_mark_many_read: { args: { args: { account: EmailAccount; uids: number[]; folder: string }; read: boolean }; result: number };
  email_send: { args: { args: { account: EmailAccount; to: string; subject: string; body: string } }; result: void };
  email_test_connection: { args: { account: EmailAccount }; result: string };
  // ---- Update（更新清单，桌面 native 拉取；Web 走 server version.json） ----
  // android_url / android_sha256 来自清单的 platforms["android-aarch64"]（老清单里没有
  // 这个键时是 null）。Android 不接桌面那套下载并安装，只用它给「下载 APK」入口。
  fetch_update_manifest: {
    args: { url?: string };
    result: {
      version: string | null;
      notes: string | null;
      pub_date: string | null;
      android_url: string | null;
      android_sha256: string | null;
    } | null;
  };
  /** Android 应用内更新的两步（见 docs/MOBILE.md §2.5）：下载校验 → 交给系统安装器。 */
  download_android_update: { args: { url: string; sha256: string }; result: string };
  install_android_update: { args: { path: string }; result: void };

  // ---- Pages ----
  list_pages: { args: undefined; result: PageMeta[] };
  list_workspace_pages: { args: { workspaceId: string }; result: PageMeta[] };
  get_page: { args: { id: string; spaceId?: string }; result: PageDetail };
  delete_page: { args: { id: string; spaceId?: string }; result: void };
  purge_page: { args: { id: string }; result: void };
  restore_page: { args: { id: string; spaceId?: string }; result: void };
  list_deleted: { args: undefined; result: PageMeta[] };
  create_page: { args: { args: { parent_id: string | null; title?: string; content_json?: string; content_text?: string } }; result: PageDetail };
  create_folder: { args: { args: { parent_id: string | null; title?: string } }; result: PageDetail };
  create_database: { args: { args: { parent_id: string | null; title?: string } }; result: PageDetail };
  save_page: { args: { args: { id: string; title?: string; content_json?: string; content_text?: string } }; result: PageDetail };
  // 冲刺 S3b-2c（2026-09-23）：每页的 **CRDT 状态**读/写（`page_crdt` 表）。
  // ⚠️ 载荷用 `number[]`（JSON 安全）：状态是二进制，跨 IPC 不能直接过 `Uint8Array`；
  //    两侧边界各转一次（Web 侧就在分派那里）。桌面实现归切片 S7。
  read_page_state: { args: { args: { page_id: string } }; result: number[] | null };
  save_page_state: { args: { args: { page_id: string; state: number[] } }; result: null };
  // 冲刺 S9（2026-09-23）：**CRDT 血统 claim** —— 原子裁定"谁先给这一页建血统"。
  // 服务端端点 `/lineage-claim`（`shuyonote-sync-server` 的 sync 路由，**挂在根上**）。
  // ⚠️ 入参是**本地工作空间 id**（页所属那一个）：远端 `space_id` 由平台层从该工作空间的档案里取
  //    （两者是两套 id，见 `crdt/claimScope.ts` 文件头）。
  claim_page_lineage: { args: { args: { workspace_id: string; page_id: string } }; result: { granted: boolean; unavailable?: boolean } };
  // CRDT 阶段 2 · 客户端「加密快照」的**上传**切片（2026-10-23）。
  // 服务端只存不解析：`PUT /spaces/{id}/snapshot?snapshotSeq=<n>`，体是**不透明字节**
  // （`shuyonote-sync-server` 提交 `e7245bc` / v17；契约 `scripts/lib/crdt-snapshot-contract.mjs`）。
  // ⚠️ **只在桌面端成立**：快照源是空间库文件本身，而"服务端解不开"靠的是它**在磁盘上就已经是密文**
  //    ⇒ Web 平台既没有空间钥匙、库也不是密文，平台层直接拒绝（见 `web.ts` 那条）。
  sync_upload_snapshot: { args: { args: { space_id?: string } }; result: { space_id: string; snapshot_seq: number; bytes: number; updated_at: string } };
  // 冲刺 §11.4 收口（2026-09-23 第 42 轮）：**待并的远端状态**（桌面 pull 收下的）。
  // ⚠️ **两侧行为不同是平台事实**：桌面 Rust 没有 Yjs ⇒ 只能先把字节收进 `page_crdt_pending`，
  //    由界面侧在打开页面时合并；Web 平台在 `applyChange` 里**当场**合并 ⇒ 恒为空数组 / 0 条。
  read_pending_page_states: { args: { args: { page_id: string } }; result: { seq: number; state: number[] }[] };
  clear_pending_page_states: { args: { args: { page_id: string } }; result: number };
  // 冲刺 §13.3 第 1 条（2026-09-23 第 49 轮）：**把状态投影写回落盘列**（＋派生）。
  // 为什么要有它：桌面"打开页面"那条路只写状态 ⇒ 反链/插件/AI/导出读的**投影**要等下一次保存才跟上；
  // 语义与三条纪律（**不是保存**：不动 `dirty`、不盖章、不快照；没变不写；数据库页排除）见
  // `doc_content::write_page_projection` 与 TS 侧 `writePageProjectionIfChanged`。
  // ⚠️ 字段名刻意叫 `doc_json`（**不是存储列名**，与 `StaleTextPage.doc_json` 同一处置）：
  //    这一份 JSON 由**界面侧**算好传进来（Rust 没有 Yjs ⇒ 它算不出"状态 ⇒ JSON"）。
  // 返回**是否真的写了**（`false` ＝ 无事可做：没变／数据库页／页面不存在）。
  write_page_projection: { args: { args: { page_id: string; doc_json: string } }; result: boolean };
  // 隐私边界第 1 步的命令面（2026-09-23）：**按空间**启用/禁用加密。
  // ⚠️ **桌面专属**（登记进 `check-web-commands` 的 `DESKTOP_ONLY_COMMANDS`）：Web 没有钥匙柜，
  //    加密空间在 Web 上会被 `lib/ciphertextSniff.ts` 明确拒掉 ⇒ 在 `web.ts` 里再实现一遍等于假装有钥匙。
  // `passphrase` 只在"钥匙袋还不存在"时用到（用它建袋子）；已有袋子 ⇒ 省略（用会话里的主密钥）。
  enable_space_encryption: {
    args: { args: { space_id: string; passphrase?: string } };
    result: number[];
  };
  disable_space_encryption: { args: { args: { space_id: string } }; result: null };
  // 隐私边界 A=3（2026-09-24）：空间分类的**手动出口**（正常路径由"本地新建 ⇒ 个人空间"自动落）。
  // ⚠️ 命令面**窄进**：只接受 "personal" / "team" / ""（空串＝取消分类），别的串**直接报错** ——
  //    界面把 team 拼错时不许被静默当成"取消分类"（那会让闸门在用户以为已归类时**松开**）。
  // ⚠️ 桌面专属（同下面那条读数面）：Web 侧没有钥匙柜，分类在 Web 上管不到任何东西。
  set_space_kind: { args: { args: { space_id: string; kind: string } }; result: null };
  // ②b 的读数面（2026-09-24）：**一次读全所有空间**的分类 ＋ 加密状态 ＋ 闸门裁决。
  // `kind` 是 "personal" / "team" / ""（未分类）—— 未分类的**照样列出来**（它们正是"闸门没管到"的那批）。
  // ⚠️ 桌面专属：Web 没有钥匙柜，`in_keyring` 恒假、`encrypted_on_disk` 无从嗅探 ⇒ 给了也是误导。
  space_security_overview: {
    args: undefined;
    result: Array<{
      space_id: string;
      kind: string;
      encrypted_on_disk: boolean;
      in_keyring: boolean;
      key_available: boolean;
      gate: { allow: boolean; unclassified: boolean; reason: string };
    }>;
  };
  // B 片 ①-a（2026-09-25）：换设备的**文本搬运**（复制/粘贴、存/读文件）—— **桌面专属**
  //（Web 上没有钥匙柜，也就没有"公开材料"可搬；理由写在 `check-web-commands` 的
  //  `DESKTOP_ONLY_COMMANDS` 里）。
  // 无参命令的惯例（照 `space_security_overview`）：`args: undefined` ＋ `invoke(cmd)` 不传入参对象。
  // ⚠️ 注释**不许**夹在 `{` 与 `args` 之间 —— `check-web-commands` 认条目用的是
  //    `name: {\s*args`，夹一行注释这条命令就对门禁**不可见**（2026-09-25 实测踩到）。
  pairing_export: {
    args: undefined;
    result: PairingExportOutcome;
  };
  // ⭐ T3（2026-10-01）：**设备直连配对** —— 与上面那两条不是同一件事（那两条搬钥匙袋）。
  device_pair_export: {
    args: {
      /** ⚠️ **顶层参数** ⇒ 必须 camelCase（Tauri 按这个名转）✓；`args` 结构体里的字段才用 snake_case ✓。 */
      spaceId: string;
      /**
       * ⭐ **R110（owner 2026-10-02 拍 A）**：**这段码是给哪一台的**（「附近的设备」里点选的那台 ✓）。
       * ⚠️ **可空**：不传 ⇒ 码可以**离线**传，代价是**要配两次**（A 是加法，⛔ 不是替换 ✗）。
       */
      peerDeviceId?: string | null;
      /**
       * ⭐⭐ **2026-10-12（1C）**：⭐ **点选那一台的公钥** ✗（来自「附近的设备」里它的公告 ✓，非秘密 ✓）。
       *
       * ⭐ 有它 ⇒ 生成这一刻就把「**允许它来拿我的**」落下 ✓（＝ R110 那个"一趟配对、两个方向都通"，
       * 落点从"共用口令的哈希"换成**它的钥匙** ✓）。
       * ⚠️ 对面**还没报身份**（老版本／不在附近）⇒ 后端**如实说**、这一趟退回"两台各配一次" ✓
       * （⛔ 不硬凑一个身份 ✗）。
       */
      peerPubkey?: string | null;
    };
    result: DevicePairExportOutcome;
  };
  // ⭐ U11/T5（2026-10-02）：**逐台解除**（只踢那一台 ⇒ 别的设备不受影响 ✓）
  device_unpair: {
    args: {
      /** ⚠️ **顶层参数** ⇒ camelCase ✓（`args` 结构体里的字段才 snake_case ✓）。 */
      workspaceId?: string | null;
      peerDeviceId: string;
    };
    result: DeviceUnpairOutcome;
  };
  device_pair_import: {
    args: {
      args: {
        space_id: string;
        text: string;
        /** ⚠️ **必填才有写入**：不传 ⇒ 只回 `check_code` 让人核对（零写入）；传了就必须逐位相同。 */
        confirmed_check_code?: string;
      };
    };
    result: DevicePairImportOutcome;
  };
  // ⭐ U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）：**邀请式配对** —— 桌面专属
  //（Web 没有发现层/窗口；理由同样登记在 `check-web-commands` 的 `DESKTOP_ONLY_COMMANDS`）。
  // ⚠️ 注释**不许**夹在 `{` 与 `args` 之间（`check-web-commands` 认条目用 `name: {\s*args`）。
  invite_export: {
    args: {
      spaceId: string;
      peerDeviceId?: string | null;
      peerPubkey?: string | null;
    };
    result: InviteExportOutcome;
  };
  invite_import: {
    args: {
      spaceId: string;
      text: string;
    };
    result: InviteImportOutcome;
  };
  invite_list: {
    args: undefined;
    result: InviteRow[];
  };
  invite_revoke: {
    args: {
      nonce: string;
    };
    result: boolean;
  };
  pairing_import: {
    args: {
      args: {
        text: string;
        /** 用户**在另一端念/抄下来的比对码**（可选）：传了就必须逐位相同，否则拒绝。 */
        confirmed_check_code?: string;
        overwrite?: boolean;
      };
    };
    result: PairingImportOutcome;
  };
  // ① 存量迁移（2026-09-24）：★ owner 第三轮拍板后**整条删掉**（两条命令与它们的契约一起）——
  // 它的对象是"应用级加密留下的旧钥匙"，而那套（含解锁/读老库的兜底）已按拍板删净。

  // 冲刺 §13.3 第 2 条（2026-09-23 第 49 轮）：**页级血统冲突**（记 / 读 / 裁决）。
  // ⚠️ 与块级那两条（`list_page_conflicts` / `resolve_page_conflict`）**不同族**：块级可逐块选一侧；
  //    页级是"两条**独立血统**撞上" —— Yjs 结构上合不了（S1 红线）⇒ 只有
  //    "留本机 / 用对端 / 两个都要（一页变两页）"三条路。字段名刻意叫 `doc_json`（不是存储列名）。
  // ⚠️ 判定"血统相不相关"**只有界面侧做得了**（要 Yjs）⇒ 记录由界面侧发起，这两侧只管存与裁决。
  record_lineage_conflict: {
    args: { args: { page_id: string; mine_fp: string; remote_fp: string; doc_json: string } };
    result: boolean;
  };
  list_lineage_conflicts: {
    args: { pageId: string };
    result: {
      id: string;
      page_id: string;
      mine_fp: string;
      remote_fp: string;
      remote_doc: string;
      detected_at: number;
      resolved_at: number | null;
      resolved_choice: string | null;
    } | null;
  };
  resolve_lineage_conflict: { args: { conflictId: string; choice: string }; result: null };
  // ⭐ U4-B S1（2026-11-19）：把"这一页写在哪条血统上"记进 KV（前端算 → 后端存 → 推的时候挂进载荷 `_lineage_fp`）。
  set_page_lineage_fp: { args: { pageId: string; fp: string }; result: null };
  // 桌面「近实时」流通道（2026-09-23 第 48 轮）：Rust 订 SSE 变更流，**只发"有变更"事件**
  //（`sync-stream-change`），拉取仍由前端 `syncWorkspace` 发起 ⇒ 自动过 C2 闸门/防重入/状态行。
  // ⚠️ 这三条**只有桌面**：浏览器自带 SSE（Web 侧是 `useSyncStream.ts` 自己那条流）⇒ 硬在 `web.ts`
  //    里再实现一遍等于把同一件事写两份。登记进 `check-web-commands` 的 **`DESKTOP_ONLY_COMMANDS`**
  //    （"Rust 有、Web 故意没有"；桌面专属 2 → 5）—— 别与反方向的 `WEB_ONLY_COMMANDS` 混淆。
  sync_stream_start: { args: { wsId: string }; result: SyncStreamStatus };
  sync_stream_stop: { args: undefined; result: SyncStreamStatus };
  sync_stream_status: { args: undefined; result: SyncStreamStatus };
  // 甲-1 接线第 3 件（2026-09-25）：局域网发现的**读数 ＋ 状态行**（施工单 §2 ④）。
  // ⚠️ **两侧都实现**（不登记成 web 专属）：Web 平台没有 UDP 发现层，但它**照旧有**"这一轮走哪个
  //    地址"这件事 —— 那边的实现如实回"配置地址那一档 ＋ 发现层不可用"（见 `platform/web.ts`
  //    那一支），而不是假装发现了谁。契约形状与 `src-tauri/src/sync.rs::LanStatus` 逐字段相同。
  lan_status: { args: { workspaceId?: string | null }; result: LanStatus };
  /**
   * ⭐ **2026-10-28（owner：「一步到位」·P1）**：**加密空间的逐条同步状态** ——
   * 说清"为什么没数据"（本机锁着 / 对端锁着 / 对端不在线 / 可以拉），并给出"解锁后会自动接入 N 个空间"。
   */
  space_sync_state: {
    args: undefined;
    result: {
      encrypted: {
        wsId: string;
        name: string;
        unlocked: boolean;
        room: string;
        pendingInbox: number;
        peersServing: string[];
        peersTotal: number;
        note: string;
      }[];
      pendingAdopt: number;
      peersTotal: number;
    };
  };
  /**
   * 丙-③-b ③：**对等交换（网格）跑一轮** —— 确认本机窗口 ＋ 从发现到的对端各拉一批。
   *
   * ⚠️ **两侧都实现**（不登记成 web 专属）：Web 平台**既没有发现层、也开不了本机端口**
   * （UDP 与监听都在 Rust 侧）⇒ 那边的实现**如实回**"这一档不可用"的报告
   * （`enabled:false` ＋ 一句为什么），而不是假装拉过谁。
   * 契约形状与 `src-tauri/src/mesh.rs::MeshRoundReport` 逐字段相同。
   */
  mesh_sync_now: { args: { workspaceId?: string | null }; result: MeshRoundReport };
  /**
   * ⭐ **P3-1a 第一刀**：**App 自动同步的一次调用入口** —— Rust 侧逐空间**串行**跑一轮并回汇总。
   *
   * ⚠️ **只服务自动同步**：面板手动/「立即同步」仍走上面的 `mesh_sync_now`（单空间，带进度）。
   * ⚠️ **两侧都实现**（不登记成 web 专属）：Web 上没有发现层/本机窗口 ⇒ 回**结构完整、全 0** 的汇总
   * （⛔ 不假装拉过；`spaces: []` 表示"这一档没有可跑的空间"）。
   */
  mesh_sync_all_now: { args: undefined; result: MeshSyncAllReport };
  /**
   * ⭐ **2026-10-23**：「对端有、本机没有」的个人空间候选表（**只读**）。
   * 界面把它列出来给用户勾，勾了才调下面的 `mesh_create_spaces`。
   */
  mesh_missing_spaces: { args: undefined; result: { name: string; from: string[]; tombstoned: boolean; spaceUid?: string | null }[] };
  /** ⭐ **2026-10-23**：按用户勾的名字建空间（幂等；只认候选表里有的名字）。 */
  mesh_create_spaces: { args: { names: string[] }; result: string[] };
  /**
   * ⭐ **P1.5 主件 · A1**（2026-10-13）：设备直连那一屏的**本机读数** ✗ ——
   * ⭐ **只读** ✓（⛔ 一个字节都不写 ✗、⛔ 一个包都不发 ✗）。
   *
   * ⚠️ 两条命令**都没有参数** ✗（读的是"本机"这回事 ✓）：
   * · `mesh_panel_scopes` ⇒ 每个空间"**对外宣称**在服务它吗" ✓
   *   （⭐ 与窗口**同一把尺**：`lan_state.rs:953 window_serve_space` ✓；`kind` 直读 `meta.workspaces.kind` ✓）；
   * · `mesh_panel_spaces` ⇒ `{offer, local}` ✓ —— ⚠️ ⭐ **`offer` 本片留空** ✗（**待 B 片** ✓：
   *   ⛔ 空数组只表示"还没接线" ✗，**不表示"没有"** ✗）；
   *   `local` ＝ 本机**现在存在**的空间 ✓（`deleted_at IS NULL` ✓）。
   *
   * ⚠️ **两侧都实现**（不登记成 web 专属）：Web 上没有发现层（UDP 在 Rust 侧 ✓）
   * ⇒ 那边的 `announced` 一律 `false` ✓（⛔ 不假装有窗口 ✗），而 `local` 照列它自己的空间 ✓。
   */
  mesh_panel_scopes: { args: undefined; result: MeshPanelScope[] };
  /** ⭐ **P-4 片③-a（2026-10-14）**：⭐ 逐台「对码」读数 ✗ —— 比对码 ＝ 本机公钥 ＋ 对面那把公钥
   *  ＋ 这一轮的 `trust_ask`（⭐ 由**后端**算 ✓，⛔ 前端不拼 ✗）。
   *  ⚠️ ⭐ `code: null` ＝ **读不到** ✓（缺本机身份／对面没报公钥／这一轮没在握手 ✓），
   *  原因在人话 `reason` 里 ✓ —— ⛔ 不许把 `null` 读成"对不上" ✗（那是两件事 ✓）。 */
  pairing_code_reading: {
    args: { peerDeviceId: string; peerPubkey: string };
    result: { code: string | null; reason: string };
  };
  mesh_panel_spaces: { args: undefined; result: MeshPanelSpaces };
  /** ⭐ 2026-11-10（owner 批 B）：同名但 `space_uid` 不同的**待确认**冲突（只含元数据、不含正文）。 */
  mesh_uid_conflicts: { args: undefined; result: MeshUidConflict[] };
  /** 确认「这一台对端的这个 uid」就是本机同名空间 ⇒ 融合闸放行（只写同步元数据）。 */
  mesh_uid_confirm: { args: { peerDevice: string; peerUid: string }; result: boolean };
  /**
   * ⭐ **A3（2026-11-21，owner 拍「只批量、不传播」）**：**一次确认多对**（批量勾选）。
   *
   * 口径（三条判据与后端纯函数同名，见 `src-tauri/src/mesh_uid_confirm.rs`）：
   * ① `batch-selected-only`：只写**勾选且候选表里真有**的键；
   * ② `no-propagation-on-batch`：**不做传播** —— 同 uid 的其它候选只要没被勾，一行都不写；
   * ③ `empty-selection-writes-nothing`：空选 ⇒ 不发请求、不开库、不写行。
   *
   * ⚠️ 确认动作仍然**只能由用户点击发起**（⛔ 无后台调用点）。
   */
  mesh_uid_confirm_batch: { args: { keys: MeshUidKey[] }; result: MeshUidBatchDone };
  /** ⭐ 2026-11-11（§13 A2）：只读「设备×空间水位」（对端只回序号，⛔ 无设备 id/正文）。 */
  /**
   * ⭐ 2026-11-20（owner 拍「让报警出现在界面上」）：当前空间的**永久缺失**清单（只读）。
   * ⚠️ 每段是**闭区间**（from..to），可能有多段；空数组 = 没有已知缺口（或还没有过拉取）。
   */
  list_sync_gaps: { args: undefined; result: Array<{ from: number; to: number }> };
  mesh_watermarks: { args: undefined; result: MeshWatermarks };
  /**
   * 丙-③-b-2b：**写网格设置**（监听地址 / 口令），并把窗口的开关跟着改。
   *
   * 两条口径（与 Rust 侧同一套）：
   * 1. **`null` ＝ 不动这一项；`""` ＝ 清除它** —— 所以"关掉网格"就是 `bind: ""`；
   * 2. 公网地址**在写的时候就被拒**，错误原样抛给调用方；
   *    关掉时**立刻松口**（窗口随之停掉，不留一个还在听的端口）。
   */
  mesh_set_config: {
    args: {
    workspaceId?: string | null;
    bind?: string | null;
    token?: string | null;
    // ⚠️ **2026-10-04 加**（owner：「加一个配对暗号输入框」）：⭐ 个人空间的**对暗号**值 ✗。
    //   ⭐ `null` ＝ 不动 ／ `""` ＝ 清除 ／ 有值 ＝ 覆盖 ✓（与 bind/token 同一口径 ✓）。
    //   ⚠️ 团队空间里 `space_id` 优先 ✓ ⇒ 这一项对它们没有影响 ✓。
    room?: string | null;
    };
    result: MeshConfigState;
  };
  /**
   * ⭐ **2026-10-27（owner 拍 M2）**：**用户进入「局域网同步」页时**才把局域网前置备好
   * （设备身份／自动组名／监听地址／档案行；只补不覆盖、幂等）。
   * ⚠️ ⛔ 不在启动时调 —— 桌面保持「用户不配就不广播」那条隐私口径 ✓。
   * 回的是**读数**（同 `mesh_set_config`）。
   */
  mesh_ensure_defaults: { args: { workspaceId?: string | null }; result: MeshConfigState };

  /**
   * ⭐ **P1 手动地址（2026-11-08）**：给**已发现对端**写一个手动 base（覆盖自动发现报的地址）。
   * ⚠️ 只覆盖"候选 base"：不改信任/配对/同步协议；非法 scheme/无端口 ⇒ Rust 当场报错（不静默落下）。
   * 回 `true` = 真的改了，`false` = 同值（幂等）。
   */
  mesh_set_manual_peer: { args: { deviceId: string; base: string }; result: boolean };
  /** ⭐ 清除一台设备的手动 base（幂等；本来没有 ⇒ `false`，不报错）。 */
  mesh_clear_manual_peer: { args: { deviceId: string }; result: boolean };
  /** ⭐ 读全部手动 base（`device_id → base`；只读、脱敏）。 */
  mesh_manual_peers: { args: undefined; result: Record<string, string> };

  // ---- MCP 接入的面板（M1 收口，2026-10-06 ✓）----
  // 面板只要三件事：读状态／开关／轮换令牌 ✓；**通道那半不在这里**（它归 `mcp_channel` ✓）。
  mcp_status: { args: undefined; result: McpStatus };
  mcp_set_enabled: { args: { enabled: boolean }; result: McpStatus };
  mcp_rotate_token: { args: undefined; result: McpStatus };
  // 更新安装前结束外部客户端拉起的 MCP 桥（返回结束的进程数；0 = 本来没在跑）。
  mcp_kill_bridge_processes: { args: undefined; result: number };
  mcp_set_allow_write: { args: { on: boolean }; result: McpStatus };
  // ⭐ 2026-10-08（R147）：授权写入（write:pages）—— 未授权时写能力会被明确拒 ✓
  mcp_set_write_grant: { args: { on: boolean }; result: McpStatus };
  // ⭐ R150：外部草稿的落库结果回执（写 mcp/apply.log ✓）
  mcp_log_apply_result: { args: { line: string }; result: void };
  mcp_draft_state: { args: { draftId: string; state: string; resultId?: string }; result: void };
  space_package_import: { args: { payload: unknown }; result: unknown };
  mcp_recent_drafts: { args: { limit?: number }; result: unknown[] };
  mcp_download_grant: { args: { attId: string; spaceId?: string }; result: unknown };
  // ⭐ 2026-12-04：「下载所选」打包 zip（桌面专属；Web 走 fflate 在前端打）
  export_attachments_zip: {
    args: { args: { wsId: string; entries: Array<{ hash: string; name: string }>; destPath: string } };
    result: unknown;
  };
  mcp_recent_audit: { args: { limit?: number; onlyWrites?: boolean }; result: unknown[] };
  mcp_hidden_spaces_get: { args: undefined; result: { spaceIds: string[] } };
  mcp_hidden_spaces_set: { args: { spaceIds: string[] }; result: { spaceIds: string[] } };
  // ⭐ B3（2026-10-29）：Rust→前端桥 —— 就绪信号 ＋ 结果回执（桌面专属：Web 没有本机 MCP 通道）
  mcp_frontend_tool_ready: { args: undefined; result: void };
  mcp_frontend_tool_respond: {
    args: { requestId: string; name: string; data: number[]; error?: string | null };
    result: void;
  };
  // ⭐ R152：面板的四档选择（不接／只读／可写待确认／可写免确认）
  mcp_set_level: { args: { level: string }; result: McpStatus };
  move_page: { args: { args: { id: string; new_parent_id: string | null; sort_order: number } }; result: void };
  set_page_icon: { args: { args: { id: string; icon: string } }; result: PageDetail };
  set_page_cover: { args: { args: { id: string; cover: string } }; result: PageDetail };
  set_page_cover_height: { args: { args: { id: string; height: number } }; result: PageDetail };
  set_page_cover_pos: { args: { args: { id: string; pos: number } }; result: PageDetail };

  // ---- Workspaces ----
  list_workspaces: { args: undefined; result: WorkspaceMeta[] };
  get_workspace_name: { args: undefined; result: string };
  get_active_workspace_id: { args: undefined; result: string };
  set_active_workspace_id: { args: { id: string }; result: void };
  rename_workspace: { args: { id: string; name: string }; result: void };
  set_workspace_settings: { args: { id: string; theme?: string | null; icon?: string | null; sortOrder?: number | null }; result: void };
  // ★ A1（owner 2026-09-25 拍板）：新建空间时**当场**选"个人 / 团队"。
  // `kind` 不传 ⇒ 按原来的默认（桌面侧 `personal`，行为逐字不变）；传了就必须是这两个字面量之一
  // （Rust 侧窄进校验：别的串**报错**，不静默当成"未分类"——那会让同步闸门松开）。
  create_workspace: {
    args: { name?: string | null; kind?: "personal" | "team" | null };
    result: WorkspaceMeta;
  };
  delete_workspace: { args: { id: string }; result: void };
  copy_page_to_workspace: { args: { pageId: string; targetWorkspaceId: string; newParentId?: string | null }; result: string };

  // ---- Plugins ----
  list_plugins: { args: undefined; result: PluginMeta[] };
  set_plugin_enabled: { args: { id: string; enabled: boolean }; result: void };
  run_plugin_command: {
    args: { pluginId: string; commandId: string; currentId?: string | null; argsJson?: string; runId?: number };
    result: PluginRunResult;
  };
  uninstall_plugin: { args: { id: string }; result: void };
  /** `sourcePath` 可以是插件目录，也可以是 `.zip` 插件包（M11.11a）。 */
  install_plugin: { args: { sourcePath: string }; result: PluginMeta };
  /** 拉取并校验一份插件索引（只读，不装任何东西）。 */
  fetch_plugin_index: { args: { url: string; pubkey?: string | null }; result: PluginIndexView };
  // 社区帖子抓取走**原生**：桌面端的 WebView 是 http://tauri.localhost，而社区域只面向同源，
  // 浏览器 fetch 会被 CORS 拦下、把 401/404 压成一句 "Failed to fetch"（Windows 侧实测）。
  // Web 版仍然用浏览器 fetch（那里没有 Rust），所以社区侧仍需 Access-Control-Allow-Origin。
  // 抓社区托管的**文档**（模板文件那类）：只做传输，形状校验在前端（模板长什么样是那边的知识）。
  fetch_community_json: { args: { url: string }; result: string };
  fetch_community_post: {
    args: { url: string };
    result: {
      id: string;
      title: string;
      bodyMarkdown: string;
      author: string;
      createdAt: string;
      updatedAt: string;
      tags: string[];
      url: string;
    };
  };
  // 一键发布到社区（客户端侧，`src-tauri/src/community_publish.rs`；契约见 shuyo-community `docs/api.md` §7）。
  // **不收用户密码**：设备码 → 用户在自己的浏览器里确认 → 换一把 180 天、可撤销、只能发帖的令牌；
  // 令牌只落在应用数据目录，**不出现在这里的任何类型里**（回给界面的只有"这是谁的授权"）。
  community_connection: {
    args: Record<string, never>;
    result: CommunityConnection | null;
  };
  community_connect_start: {
    args: Record<string, never>;
    result: CommunityDeviceStart;
  };
  /** 轮询一次（界面按 `intervalSeconds` 驱动；批准那一刻后端就把令牌存下来了）。 */
  community_connect_poll: {
    args: { deviceCode: string };
    result: { state: CommunityConnectState; username: string | null };
  };
  /** 断开 = 在社区侧**真撤销**那把令牌，再删本地凭据。 */
  community_disconnect: {
    args: Record<string, never>;
    result: { localCleared: boolean; remoteRevoked: boolean; note: string };
  };
  /**
   * 发布一篇笔记。幂等键由后端按 `(noteId, rev)` 算 —— 界面**不要**自己造 key：
   * 同一个 (笔记, 内容) 必须永远算出同一个键，否则"重试一次多一篇"。
   * `rev` 必须是 `community_content_rev` 回的**内容指纹**（后端会显式校验 32 位十六进制）。
   */
  community_publish_note: {
    args: {
      title: string;
      body: string;
      tags: string[];
      /**
       * 板块 slug（只能来自 `community_taxonomy` 给的列表）。
       * **没选就不传**（Rust 侧连字段都不发）：社区把认不出的 slug 静默当"未分类"，
       * 那种"选了板块却发到无板块"的静默正是这里要避免的。
       */
      board?: string;
      noteId: string;
      rev: string;
    };
    result: CommunityPublishResult;
  };
  /**
   * 把正文里的一张**本机附件**传到社区（内容寻址），回一个写进正文用的相对地址。
   *
   * 为什么只吃 `hash`、不吃路径：字节要从 `attachments::attachment_bytes` 拿（附件在盘上
   * 可能是加密的，`fs::read` 得到的是密文 ⇒ 会被社区的魔数白名单挡下，而报错会指向
   * "不支持的文件类型"这种完全错的方向）。`hash` 是这个应用里附件的唯一身份。
   *
   * 白名单只有 png/jpeg/gif/webp/pdf/zip（按魔数判）⇒ **视频传不上去**，
   * 调用点（发布清单）必须提前如实说，而不是等社区回一句"类型不支持"。
   */
  community_upload_attachment: {
    args: { hash: string };
    result: CommunityUploadedAttachment;
  };
  /**
   * 读一页的发布台账（**只读、纯本地**：不碰网络、不带令牌）。
   * 没发过就是 `null`；老库还没建那张表也当 `null`（界面显示"没发过"，而不是打不开）。
   */
  community_publish_state: {
    args: { pageId: string };
    result: CommunityPublishState | null;
  };
  /**
   * 算一份内容的**指纹**（32 位十六进制）：`(标题, 正文 Markdown, 标签)` → 指纹。
   *
   * 为什么这条命令在 Rust 里、前端**不自己算**：哈希一旦两侧各写一份，迟早漂成两种口径，
   * 而症状是静默的 —— 同内容算出两个指纹 ⇒ 幂等键不同 ⇒ **多发一篇**。所以这里只负责
   * 把参数递下去、把指纹原样递回来（Rust 是唯一实现，见 `community_publish.rs::content_rev`）。
   *
   * ⚠️ `body` 必须是**本地态**正文（图片引用还是 `attachment://…` 的那份，即清单里摆出来的那份）。
   * 发出去的那份正文会把图片地址换成 `/attachments/<hash>`；拿换过地址的那份算指纹，
   * 同一篇笔记会因为上传结果不同而算出两个指纹（Rust 侧有专门一条判据说明这件事）。
   *
   * 纯函数：不碰网络、不碰磁盘。
   */
  community_content_rev: {
    args: { title: string; body: string; tags: string[] };
    result: string;
  };
  /**
   * 社区侧的**板块 + 已有标签**（公开只读，不需要令牌）：打开发布清单时拿一次，
   * 用来给"板块"下拉提供选项、给"标签"输入框提供建议（用社区自己的词表，
   * 免得同一个词在社区里分裂成好几页）。
   *
   * `error` 非空 = 某一边没拿到（网络/形状）：界面据此说明"没有建议可选"，
   * 但**发布本身不受影响** —— 板块可以不选、标签可以自己打。
   */
  community_taxonomy: {
    args: Record<string, never>;
    result: CommunityTaxonomy;
  };
  /** 从索引安装一个插件（下载 → sha256 校验 → 解包 → 安装）。 */
  install_plugin_from_index: {
    args: {
      url: string;
      id: string;
      pubkey?: string | null;
      /** 用户已在确认框里同意"信任这把新发布者密钥"（发布者换了 key）。 */
      trustNewKey?: boolean | null;
    };
    result: PluginMeta;
  };
  /** 离线撤回列表（M11.11b 第一块）：索引说过的"这个版本不该再用"。 */
  plugin_revocations: { args: undefined; result: PluginRevocation[] };
  /** 用户对一条撤回表态：「我知道，仍然使用」。 */
  ignore_plugin_revocation: { args: { id: string }; result: PluginRevocation };
  /** 已固定下来的发布者公钥（界面显示指纹）。 */
  plugin_publisher_keys: { args: undefined; result: PublisherKeyInfo[] };
  /** 被撤回的发布者密钥（离线记忆）。 */
  plugin_revoked_keys: { args: undefined; result: RevokedPublisherKey[] };
  /** 用户对"某把发布者密钥被撤回"表态：我知道，仍然使用。 */
  ignore_revoked_publisher_key: { args: { fingerprint: string }; result: RevokedPublisherKey };
  /** 订阅的索引（多源）。 */
  plugin_index_subscriptions: { args: undefined; result: IndexSubscription[] };
  subscribe_plugin_index: {
    args: { url: string; pubkey?: string | null; label?: string | null };
    result: IndexSubscription;
  };
  unsubscribe_plugin_index: { args: { url: string }; result: void };
  /** 逐个检查订阅（失败只影响那一条，逐条记结果）。省略 url = 全部。 */
  check_plugin_index_subscriptions: {
    args: { url?: string | null };
    result: IndexSubscription[];
  };
  /** 一个插件的事实清单（只摆事实，不评分）。 */
  plugin_facts: { args: { id: string }; result: PluginFacts };
  open_plugin_dir: { args: undefined; result: string };
  plugin_logs: { args: { pluginId?: string | null; limit?: number | null }; result: PluginLogLine[] };
  clear_plugin_logs: { args: undefined; result: void };
  plugin_audit: { args: { pluginId?: string | null; limit?: number | null }; result: PluginAuditEntry[] };
  clear_plugin_audit: { args: undefined; result: void };
  validate_plugin: { args: { id: string }; result: PluginValidation };
  approve_plugin: { args: { id: string }; result: PluginApproval };
  /** 终止某次正在跑的插件命令（M11.13：取消 = 真的杀掉宿主子进程）。返回是否杀到了。 */
  cancel_plugin_run: { args: { runId: number }; result: boolean };
  plugin_dir_stamp: { args: undefined; result: string };
  emit_plugin_event: { args: { event: string; payloadJson?: string }; result: PluginEventOutcome[] };
  plugin_settings: { args: { pluginId: string }; result: PluginSetting[] };
  set_plugin_setting: { args: { pluginId: string; key: string; value: string }; result: void };

  // ---- Encryption (local at-rest) ----
  // ★ owner 第三轮拍板（2026-09-24）：`set_encryption` / `disable_encryption`（**应用级**：
  //   全局一把钥匙、一开全加密）已删 —— 加密现在**按空间**（`enable_space_encryption` /
  //   `disable_space_encryption`，见上面那一族）。留下的这三条是**会话级**的：
  //   锁定 / 解锁（口令对不对由解盒子回答）/ 状态读数（界面靠它决定要不要出解锁屏）。
  // `format` / `algorithm`：本会话写新数据用的密文版本与稳定算法名（§0-C 的算法标识）。
  // ★ 2026-09-20 起**默认构建恒为 2="sm4-cbc+hmac-sm3"**（国密已是默认特性，方案 §3.4）；
  // 只有 `--no-default-features` 的回滚通道才是 1="xchacha20-poly1305"。
  // `space_format` / `space_algorithm`：**当前活动空间**记录在案的密文版本与算法名（0/空串 = 未记录）。
  // §0-C：算法标识要落到空间状态上 —— 界面/诊断得能说出「这个空间的数据是哪一版」，
  // 而不是等到读到哪一条才发现读不了。
  encryption_status: {
    args: undefined;
    result: {
      enabled: boolean;
      locked: boolean;
      format: number;
      algorithm: string;
      space_format: number;
      space_algorithm: string;
    };
  };
  lock_encryption: { args: undefined; result: void };
  keyring_status: { args: undefined; result: { has_material: boolean; spaces: number; unlocked: boolean } };
  unlock_encryption: { args: { passphrase: string }; result: void };

  // ---- Templates ----
  list_templates: { args: { spaceId?: string | null }; result: TemplateMeta[] };
  save_as_template: {
    args: { args: { name: string; category?: string; icon?: string; cover?: string; summary?: string; content_json: string; content_text?: string; space_id?: string | null } };
    result: TemplateMeta;
  };
  delete_template: { args: { id: string }; result: void };

  // ---- PDF annotations ----
  save_pdf_annotations: { args: { args: { attachment_id: string; page_index: number; annotations: unknown[] } }; result: PdfAnnotationRecord };
  list_pdf_annotations: { args: { args: { attachment_id: string } }; result: PdfAnnotationRecord[] };
  list_all_pdf_annotations: { args: undefined; result: PdfAnnotationRecord[] };
  list_all_pdf_attachments: { args: undefined; result: AttachmentMeta[] };

  // ---- Search / Blocks / Graph ----
  search: { args: { args: { query: string; limit: number; all_spaces: boolean; embedding: unknown } }; result: SearchResult[] };
  search_blocks: { args: { query: string }; result: SearchBlock[] };
  /** 块级检索（**只读**）—— 桌面 `search.rs::search_chunks`、web 里的同名分支；
   *  ⚠️ **两个平台不是同一件事**：**BM25 / FTS 那半只在桌面**（`chunk_fts` 是 FTS5，而 Web 的 `sql.js`
   *  **没有编 FTS5** ⇒ 见 `src-tauri/src/db.rs` 的 `CHUNK_FTS_DDL` 注释，实测原文 `Error: no such module: fts5`）——
   *  Web 侧走 **LIKE 分支**（能搜到，但**没有 BM25 排序**）⇒ ⇒ 同一个查询在两个平台**结果排序可以不同**，
   *  对外说"支持块级检索"时**必须带上这个限定** ✗（别让人以为两边一样 ✓）。
   *  接口与判据见信箱 `2026-09-17-retrieval-query-normalization.reply-1`。
   *  只读 `chunks` / `chunk_embeddings`（不写、不改 DDL）。 */
  search_chunks: {
    args: { args: { query: string; limit?: number; embedding?: unknown } };
    result: ChunkHit[];
  };
  /** 读某个附件的**派生文本**（只读 `attachment_text`，**不含原文字节**）。
   *  ⚠️ 分页是必须的：一篇 PDF 可能上千段，一次性返回会撑爆模型上下文；
   *  且必须回报 `total`，否则调用方无法知道"自己只看到了一部分"。
   *  `null` = 附件不存在；`segments: []` + `total: 0` = 存在但还没抽过（**不是**失败）。 */
  read_attachment_text: {
    args: { args: { id: string; offset?: number; limit?: number } };
    result: {
      segments: { extractor: string; kind: string; text: string; loc: string }[];
      total: number;
      truncated: boolean;
      /** 每个抽取器上次报的覆盖度（Rust `AttachmentTextPage.coverage`；空 = 未知，⛔ 不等于完整）。 */
      coverage: { extractor: string; coverage: string }[];
    } | null;
  };
  /** 派生文本层的**桌面运输通道**（⚠️ **桌面专属**：Web 平台 TS 直接跑 sql.js，故 web.ts 故意不实现，
   *  已登记在 `scripts/check-web-commands.mjs` 的 `DESKTOP_ONLY_COMMANDS`）。
   *  一批写 = **一个事务**（要么全落要么一行不留）；读按 store 的读语义返回行。
   *  纪律「**只搬不决定**」见 `src/lib/platform/derivedTransport.ts` 与 Rust `derived_transport.rs`。 */
  derived_apply: {
    args: { ops: unknown[] };
    result: { ops: number; rows: number };
  };
  derived_query: {
    args: { query: unknown };
    result: unknown;
  };
  get_page_blocks: { args: { pageId: string }; result: PageBlock[] };
  get_backlinks: { args: { id: string }; result: PageMeta[] };
  resolve_block: { args: { blockId: string }; result: BlockInfo };
  list_block_backlinks: { args: { pageId: string }; result: BlockBacklink[] };
  get_graph: { args: undefined; result: GraphData };
  // S3 第三片：**块级活动明细**（只读 ✓）—— 桌面 `activity::activity_feed` ／ Web 侧 `activityBlocks.ts` 同口径 ✓
  activity_feed: { args: { days?: number; limit?: number }; result: ActivityEvent[] };

  // ---- Attachments ----
  save_image: { args: { args: { page_id: string | null; name: string | null; mime: string; data: number[] } }; result: AttachmentMeta };
  attachment_path: { args: { hash: string }; result: string };
  /**
   * ⭐ **2026-10-28（owner：「打开 html 变成 BIN 文件」）**：把这一件**以原始文件名/扩展名**
   * 落一份临时副本，返回该路径（界面再交给系统默认应用打开）——
   * 盘上那份是内容寻址的 `<hash>.bin`，直接打开会被系统当成二进制 ✗。
   */
  prepare_attachment_open: { args: { hash: string; name: string }; result: string };
  get_attachment: { args: { id: string }; result: AttachmentMeta };
  /** 原始字节以 ArrayBuffer 回传（Rust 侧用 tauri::ipc::Response），不走 JSON 数字数组。 */
  read_attachment_bytes: { args: { hash: string; spaceId?: string }; result: ArrayBuffer };
  /**
   * ⭐ 2026-10-11（owner 拍「甲：一端点就通，图④为准」）：⭐ **一键信任** ✗ ——
   * 点「信任这台设备」⇒ 用本空间**已有的网格令牌**把对面登记好 ＋ 广播一条「我想信任你」⇒ **通** ✓。
   *
   * ⚠️ **只有桌面**（发现层是 Rust 的 UDP；Web 没有这一层 ⇒ 前端根本不该调它）。
   * ⚠️ ⭐ **空间令牌不上线** ✗：那条广播里**只**有「我想信任你」这一格 ✓。
   * ⚠️ 甲 的代价（去掉了逐位对码与两端各点 ⇒ 同网段里能喊出设备名的人 ＋ 用户点了一下，就可能建立信任）
   *    写在 `docs/plans/2026-10-11-one-click-trust-decision.md` §2 ✓；兜底只剩「身份摆出来 ＋ 逐台可撤回」✓。
   * ⚠️ 四档结果都要**如实**处置（⛔ 不许把 `no_token`／`not_configured` 当成成功 ✗）：
   *    `trusted` ／ `no_token`（这个空间还没设口令）／ `not_configured`（还没有可配对的同步档案）／ `bad_peer`。
   *
   * ⭐⭐ **2026-10-12（设备身份第 3 步改口径 ✓，取代「甲」的一半）** ✗：
   * ⭐ owner 逐字「『信任这台设备』是『**允许它来拿我的**』」✓ ＋「单方信任 ⇒ 同步是单向的」✓
   * ⇒ ⭐ 这一下的产物**不再是"共用口令的哈希"** ✗，⭐ 而是 ⭐ **把对方的公钥记进自己那份名单** ✗
   *   （`peerPubkey` ⇒ 门此后**验签** ✓）。
   *
   * ⭐⭐ **2026-10-26（owner 拍 A：两边各点一次确认，R208）** ✗：⭐ 撤销 2026-10-17 的「一方配对成功就双向通」✗
   * ⇒ ⭐ 点这一下只开**本机允许它来拿**这一个方向 ✓；对面也要点一次「接入」并确认，**双向**才通 ✓
   *   （`sync::note_pending_trust_asks` 现在**只读不写** ✓）。
   * ⚠️ 结果档随之变：`trusted` ／ `no_identity`（对面没报公钥 ⇒ 如实说、⛔ 不硬凑）／
   *   `not_configured` ／ `bad_peer`；⭐ `no_token` **退役**（⛔ 没口令也照样能信任 ✓）。
   */
  mesh_trust_begin: {
    args: { spaceId: string; peerDeviceId: string; peerPubkey: string };
    result: { outcome: string; message: string };
  };
  /**
   * ⭐⭐ **2026-10-17**：⭐ **只开一轮比对** ✗ —— ⭐ 生成这一轮的 `trust_ask` ✓，⛔ 不登记信任 ✓。
   *
   * ⚠️ 为什么需要它：比对码 ＝ `f(本机公钥, 对面公钥, trust_ask)` ✓，而 `trust_ask` 原来只在
   *   `mesh_trust_begin`（登记 ＋ 广播）里生成 ⇒ ⭐ 码要在"登记之前"看到，料却只在登记那一格里 ✗
   *   ⇒ 死锁（owner 真机："点接入了，也没有（码）" ✓）。⭐ 这一条把"开一轮"和"登记"拆开 ✓：
   *   点「接入」调它 ⇒ 码可读 ✓；点「码对得上，确认」才调 `mesh_trust_begin` ⇒ 登记 ✓。
   *
   * ⛔ 它**不写库**、⛔ 不碰信任名单 ✓（只推进进程内的握手那格 ✓）。
   */
  mesh_trust_prepare: {
    args: { peerDeviceId: string };
    result: MeshTrustPrepare;
  };
  /**
   * ⭐ 2026-10-11（任务 B）：⭐ **信任走到哪一步** ✗ —— 只读读数（`TrustHandshake::state()` 一直在推进 ✓，
   * 而前端原先**没有读它的口子** ✗ ⇒ "点了到底通没通"在界面上说不出来 ✓）。
   *
   * ⚠️ **没有参数** ✗：这是 ⭐ **本机**的握手状态 ✓（进程级的那一格 ✓），⛔ 不是"某个空间认了谁" ✗。
   * ⚠️ 结果里 ⛔ **不含任何内部标识** ✗（只说走到哪一步 ＋ 人话 ＋ 有几条在等采纳 ✓）。
   * ⚠️ **只有桌面**（与 `mesh_trust_begin` 同一条理由：发现层是 Rust 的 UDP；Web 没有这一层）。
   */
  mesh_trust_state: {
    args: undefined;
    result: MeshTrustStateView;
  };
  fetch_bookmark_metadata: {
    args: { url: string };
    result: { url: string; title: string; description: string; site_name: string; image_hash: string; image_mime: string };
  };
  copy_attachment: { args: { hash: string; destPath: string }; result: void };
  import_attachment_files: { args: { pageId: string | null; paths: string[] }; result: AttachmentMeta[] };
  // ⭐ 2026-11-09：Windows 桌面壳的 OS 拖拽被关掉（保自绘标题栏可拖）⇒ 拖拽走 HTML5 `File` 字节
  //（前端 File API 没有本地路径）；语义与 import_attachment_files 相同，只是输入换成字节。
  import_attachment_bytes: {
    args: { pageId: string | null; name: string; mime: string; data: number[] };
    result: AttachmentMeta;
  };
  // pageId 为 null = 空间根下的「未整理」文件（page_id IS NULL）。
  list_page_attachments: { args: { pageId: string | null; spaceId?: string }; result: AttachmentMeta[] };
  // ⭐ 2026-10-12（owner 拍：**幂等但如实返回"删了 0 条"**）：返回**实际删掉的条数**
  //（`1` = 真删到，`0` = 本来就没这一行 ⇒ ⛔ **不报错**）；界面据此自己决定提示什么 ✓。
  remove_attachment: { args: { id: string; spaceId?: string }; result: number };
  remove_attachments: { args: { ids: string[] }; result: number };
  move_attachment: { args: { id: string; newPageId: string; spaceId?: string }; result: void };
  rename_attachment: { args: { id: string; name: string; spaceId?: string }; result: void };
  detach_attachment: { args: { id: string; spaceId?: string }; result: void };
  restore_attachment: { args: { targetPageId: string; sourceId: string }; result: AttachmentMeta };

  // ---- Sync ----
  get_sync_config: { args: undefined; result: SyncConfig };
  set_sync_config: { args: { args: { server_url: string; token?: string; space_id?: string } }; result: void };
  sync_now: { args: undefined; result: WorkspaceSyncResult[] };
  list_sync_profiles: { args: undefined; result: SyncProfile[] };
  set_sync_profile: { args: { wsId: string; serverUrl: string; token?: string; spaceId?: string; email?: string }; result: void };
  /** P6.1「每空间开关」：只切换附件**字节**同步。
   *  ⚠️ **刻意独立成命令**、不复用 `set_sync_profile`——后者对未传字段是"清空"语义，
   *  拿它翻转开关会把该空间的 `token` / `space_id` 清掉。 */
  set_sync_attachments: { args: { wsId: string; enabled: boolean }; result: void };
  /** P6.3「按需取字节」：用户主动下载**单件**附件（失败即 throw）。
   *  ⚠️ 与同步下载**同一个实现**；且**不受 C1 预算闸门约束**——显式操作照做。
   *  ★★ 丙-④（2026-09-26）：**字节有两个来源**（绑了服务端 ⇒ 先问服务端；再按发现到的
   *  对端依次试），所以回的是**读数**而不是一个数字：`note` 由 Rust 拼好（界面原样显示，
   *  别自己按 `source` 再写一句 —— 那样就有两处口径）。 */
  /** ⭐ P3-4 第四步（task-71）：取消某件附件的下载（只置进程级标记；保留 .part 供续传）。 */
  cancel_attachment_download: { args: { hash: string }; result: boolean };
  download_attachment: {
    args: { wsId: string; hash: string };
    result: {
      /** 落盘的明文字节数。 */
      size: number;
      /** `server` ＝ 从同步服务器取的；`peer` ＝ 从网段里某一台对端取的。 */
      source: "server" | "peer";
      /** 从哪一台对端取的（`source === "server"` ⇒ `null`）。 */
      peer: string | null;
      /** 一句人话，界面原样显示。 */
      note: string;
    };
  };
  sync_workspace: { args: { wsId: string }; result: WorkspaceSyncResult };
  /** ⭐ P3-1a 第二刀：App 自动同步**一轮**（服务端档案逐个串行 ＋ 所有 profiles 网格逐个串行）。 */
  sync_core_round: { args: undefined; result: SyncCoreRoundReport };
  /** ⭐ P3-1a 第四刀：只读状态（enabled/running/lastRound；脱敏；不新增写操作）。 */
  sync_core_status: { args: undefined; result: SyncCoreStatus };
  /** ⭐ P3-1a 第五刀：runtime 开关（桌面 App 按闸门启停 Core；返回最新状态）。 */
  sync_core_set_enabled: { args: { enabled: boolean }; result: SyncCoreStatus };
  /** ⭐ P3-1b：只读查询 daemon IPC `/status`（失败降级为 reachable=false，不抛 UI）。 */
  sync_core_ipc_status: { args: undefined; result: SyncCoreIpcStatus };
  /** C1 预算刹车（2026-09-15）：设备级设置，存 `meta.sync_state` 的 KV。 */
  get_sync_budget: { args: undefined; result: SyncBudget };
  /** ⚠️ 回显的是**夹取后**的值（磁盘余量下限不可关：传 0 会回 256）⇒ 界面要用返回值纠正自己。 */
  set_sync_budget: { args: { budget: SyncBudget }; result: SyncBudget };
  /** C2 网络闸门（2026-09-15）：`"wifi"`/`"cellular"`/`"ethernet"`/`"other"`/`"none"`/
   *  `"unknown"`（Android 上问不到）/ `"n/a"`（非 Android，**闸门不适用**）。
   *  ⚠️ 前端必须把 `"unknown"` 当"不确定 ⇒ 不自动拉取"，把 `"n/a"` 当"不适用 ⇒ 不拦"——
   *  两者混同就会把桌面的自动同步也一起关掉。 */
  network_type: { args: undefined; result: string };













  list_sync_history: { args: { limit?: number }; result: { ws_id: string; ws_name: string; at: number; pushed: number; pulled: number; ok: boolean; message: string; items: { entity: string; entity_id: string; op: string; dir: string; title: string }[] }[] };
  clear_sync_history: { args: undefined; result: void };





















  // ---- Properties / Database ----
  list_attr_defs: { args: undefined; result: AttrDef[] };
  create_attr: { args: { args: { name: string; attr_type: string; options?: string[] } }; result: AttrDef };
  update_attr: { args: { args: { id: string; options: string[] } }; result: AttrDef };
  delete_attr: { args: { id: string }; result: void };
  reorder_attrs: { args: { ids: string[] }; result: void };
  set_page_prop: { args: { args: { page_id: string; attr_id: string; value: string } }; result: void };
  remove_page_prop: { args: { pageId: string; attrId: string; spaceId?: string }; result: void };
  get_page_props: { args: { pageId: string }; result: PageProp[] };
  get_db_columns: { args: { dbPageId: string }; result: AttrDef[] };
  add_db_column: { args: { args: { db_page_id: string; attr_id: string } }; result: AttrDef[] };
  remove_db_column: { args: { args: { db_page_id: string; attr_id: string } }; result: AttrDef[] };
  reorder_db_columns: { args: { args: { db_page_id: string; ordered_attr_ids: string[] } }; result: AttrDef[] };
  query_database: { args: { dbPageId: string }; result: DatabaseQuery };
  list_db_views: { args: { dbPageId: string }; result: DbViewMeta[] };
  save_db_view: { args: { args: { db_page_id: string; name: string; view_type: string; config: string } }; result: DbViewMeta };
  delete_db_view: { args: { id: string }; result: void };
  set_db_rule: { args: { dbPageId: string; rule: string }; result: void };
  get_db_rule: { args: { dbPageId: string }; result: string };
  resolve_refs: { args: { values: string[] }; result: Record<string, string> };

  // ---- Tags ----
  list_tags: { args: undefined; result: Tag[] };
  create_tag: { args: { name: string }; result: Tag };
  rename_tag: { args: { tagId: string; name: string }; result: Tag };
  set_tag_color: { args: { tagId: string; color?: string | null }; result: void };
  delete_tag: { args: { tagId: string }; result: void };
  page_tags: { args: { pageId: string }; result: Tag[] };
  add_tag: { args: { pageId: string; name: string; spaceId?: string }; result: Tag };
  remove_tag: { args: { pageId: string; tagId: string; spaceId?: string }; result: void };
  pages_by_tag: { args: { tagId: string }; result: PageMeta[] };

  // ---- Board ----
  board_data: { args: undefined; result: BoardColumn[] };
  board_by_attr: { args: { attrId: string }; result: BoardGroup[] };
  move_card: { args: { pageId: string; tagId: string }; result: void };
  reorder_card: { args: { pageId: string; tagId: string; beforePageId?: string | null }; result: void };
  reorder_tag: { args: { tagId: string; beforeTagId?: string | null; after?: boolean }; result: void };

  // ---- Storage / Versions / Backup / File ----
  storage_stats: { args: undefined; result: StorageStats };
  // ⭐ 2026-10-11：**只读**附件引用体检 —— ⭐ 报表，⛔ 不删不改 ✓。
  //    ⚠️ 它与"删东西的闸"（`cleanup_orphan_attachments`）**故意不同**：⭐ 读不到的空间**也要报出来** ✓，
  //    ⛔ 不会因为某个空间锁着就整体失败 ✓（⭐ 因为它的用途就是"⭐ 看清 ✗"，不是"⭐ 动手 ✗"✓）。
  audit_attachment_refs: {
    args: undefined;
    // ⚠️ 字段名**必须是下划线**（⭐ 与 Rust 那边逐字对上 ✓ —— 本仓其它命令也是这个口径，
    //    例如 `encrypted_on_disk` ✓；⛔ 别在 TS 这边改成驼峰 ✗，那条对不上不会报错、只会全是 undefined ✗）
    result: {
      spaces: {
        name: string;
        encrypted: boolean;
        in_use: boolean;
        readable: boolean;
        referenced: number;
        note: string;
      }[];
      legacy_files: number;
      legacy_referenced: number;
      legacy_orphan: number;
      /** ⭐ 要害：加密空间引用到的「老布局明文」（若为空 ⇒ ⭐ 这条口子没被踩 ✓） */
      encrypted_refs_legacy: string[];
      plain_refs_legacy: number;
      /** ⚠️ 读不到的空间 —— 它们的引用**未知**，⛔ 不许读成「没有」 ✓ */
      unreadable: string[];
      /** ⭐⭐ 真正要动手的那一份：加密空间引用、**而且它自己目录里还没有副本** ⇒ ⭐ 它在读老明文 ✗ */
      encrypted_refs_no_private_copy: string[];
      /** 加密空间引用、但自己已经有副本的处数 ✓（那些只是"老那份还在"，不是在读它 ✓） */
      encrypted_refs_with_private_copy: number;
    };
  };
  // ⭐ 2026-10-11（owner 拍「甲」）：给"引用老明文却没自己副本"的加密空间补一份加密副本 ✓。
  //    ⚠️ 它**会写盘**（⭐ 只往各空间自己的目录里写 ✓），⛔ 不删老布局那份 ✓（别的空间还在用 ✓）。
  adopt_legacy_refs_for_encrypted_spaces: {
    args: undefined;
    // ⚠️ 同样**必须下划线**（⭐ 与 Rust 逐字对上 ✓）
    result: {
      adopted: number;
      already: number;
      bytes: number;
      items: string[];
      skipped: string[];
    };
  };
  clear_trash: { args: undefined; result: number };
  cleanup_orphan_attachments: { args: undefined; result: number };
  // ⭐ 2026-10-25：整理附件布局（老 → 按空间）；`unreadable_spaces` 非空 ⇒ 只复制、不删
  attachments_migrate_legacy: {
    args: undefined;
    result: {
      scanned: number;
      copied: number;
      deleted: number;
      kept: number;
      /** ⭐ 顺带回收掉的**空目录**数（删文件不删目录 ⇒ 只增不减；2026-10-25 补） */
      pruned: number;
      unreadable_spaces: string[];
      notes: string[];
    };
  };
  cleanup_orphan_derived: { args: undefined; result: number };
  cleanup_old_versions: { args: { maxKeep?: number }; result: number };
  cleanup_temp_files: { args: undefined; result: number };
  purge_deleted_workspaces: { args: undefined; result: { freed: number; workspaces: number } };
  list_versions: { args: { pageId: string }; result: PageVersion[] };
  restore_version: { args: { versionId: string; spaceId?: string }; result: PageDetail };
  clear_page_versions: { args: { pageId: string }; result: number };
  // 08-a②（2026-10-10）：本机名的读写。`null` ＝ **没设过**（界面显示"用主机名"✓，⛔ 不编假名 ✗）；
  // `set_device_name` 传空白 ⇒ **清掉设置** ✓，返回**回落到的主机名/默认名** ✓。
  get_device_name: { args: undefined; result: string | null };
  set_device_name: { args: { name: string }; result: string };
  // `skipped` = 没进备份的空间（E1 加密空间未解锁/快照失败），界面必须显示，
  // 否则用户会把"少数据的备份"当成完整备份。
  export_backup: { args: { destPath: string }; result: { path: string; size: number; skipped: string[] } };
  /**
   * ⭐ task-20 ①：自动备份的**只读读数**（目录 ＋ 份数 ＋ 共多大 ＋ 上次成功时刻 ＋ 保留窗口）。
   * ⚠️ `unreadable` 与 `count: 0` **不是一回事**：目录不存在（还没备份过）⇒ `unreadable: null` ＋ `count: 0`
   * ＝**真的 0 份**；`read_dir` 失败 ⇒ `unreadable: "原因"` ⇒ 界面**如实说"读不到"**（⛔ 不许显示 0 ✗）。
   */
  auto_backup_status: {
    args: undefined;
    result: {
      dir: string;
      count: number;
      bytes: number;
      lastSuccessUnix: number | null;
      snapshots: Array<{ name: string; unix: number; size: number }>;
      /** 保留窗口（⭐ 后端照 `auto_backup::KEEP_*` 给 ⇒ 界面⛔ 不写第二遍 ✗） */
      keepDays: number;
      keepWeeks: number;
      keepMonths: number;
      unreadable: string | null;
    };
  };
  /**
   * ⭐ 2026-12-02（运营 A 项「本地数据体检」）：**只读**清点本地数据 —— 应用数据目录、各空间库文件与大小。
   *
   * 口径：只量文件大小（⛔ 不打开库、不写盘）；拿不到目录 ⇒ `unreadable` 说原因（⛔ 不假装 0 字节）。
   */
  data_inventory: {
    args: undefined;
    result: {
      appDataDir: string;
      spacesDir: string;
      backupsDir: string;
      dbs: Array<{ spaceId: string; path: string; bytes: number }>;
      totalBytes: number;
      unreadable: string | null;
    };
  };
  /**
   * ⭐ task-20 ②：**立刻备份一次** —— 走既有的 `run_auto_backup_once` ✓（⛔ 不重写备份逻辑 ✗）。
   * `ran: false` ⇒ 没跑（例如加密空间不支持在线备份／数据库 5 秒内没就绪）⇒ `note` 里是原因，**照实显示** ✓。
   */
  auto_backup_run_now: {
    args: undefined;
    result: { ran: boolean; kept: number; removed: number; note: string };
  };
  /** 阶段 1 · 冲突留痕：这一页**未裁决**的冲突（字段名与 Rust 侧 `PageConflict` 的 snake_case 一致）。 */
  list_page_conflicts: {
    args: { pageId: string };
    result: Array<{
      id: string;
      page_id: string;
      block_id: string;
      reason: string;
      local_json: string;
      remote_json: string;
      detected_at: number;
      resolved_at: number | null;
      resolved_choice: string | null;
    }>;
  };
  /** 阶段 1 · 裁决一处冲突（`local` 或 `remote`；其余值两侧都报错，不默认选边）。 */
  resolve_page_conflict: { args: { conflictId: string; choice: string }; result: null };
  /**
   * ★ 2026-11-29（U4 缺口）· **界面侧判出的块级冲突落表**（CRDT 快捷路径用）。
   *
   * 为什么要有它：块级冲突原先只有内容级应用路径会记；CRDT 会话合并（Yjs）是"后写胜" ⇒ 静默覆盖。
   * 字段与 `list_page_conflicts` 的读出形态对齐（`local_json` / `remote_json` 是对端与本地那两版的块 JSON）。
   */
  record_page_conflicts: {
    args: {
      pageId: string;
      conflicts: Array<{
        block_id: string;
        reason: string;
        local_json?: string | null;
        remote_json?: string | null;
      }>;
    };
    result: number;
  };
  /** 阶段 1 · 正文文本的本地修复（合并/裁决产物补算；**只动正文**，不动内容与 dirty）。 */
  refresh_page_text: { args: { pageId: string; text: string }; result: boolean };
  /**
   * 阶段 1 · B1：**待重建正文的队列**（补算器用）。`total` = 待重建总数（界面说"还有 N 页"），
   * `pages[].doc_json` = 那一页的文档 JSON（**故意不叫存储列名**：界面侧不必碰内容层那两列）。
   */
  list_stale_text_pages: {
    args: { limit?: number | null };
    result: { total: number; pages: Array<{ page_id: string; title: string; doc_json: string }> };
  };
  /**
   * ★ B 方案（2026-09-22）· **待取回的远端版本**：页级"保留本地"时那条远端变更会被游标吃掉
   * （取证 `docs/plans/2026-09-22-merge-push-and-cursor-forensics.md` §3.2 的 L），现在它存在本地
   * `pending_remote_pages` 里 ⇒ 这个命令把清单给界面，用户随后裁决（`resolve_pending_remote`）。
   * 纯读；字段名与 Rust 侧 `PendingRemoteQueue` 的 snake_case 对齐。
   */
  list_pending_remote_pages: {
    args: { limit?: number | null };
    result: {
      total: number;
      pages: Array<{
        page_id: string;
        title: string;
        seq: number;
        remote_updated_at: number;
        stashed_at: number;
      }>;
    };
  };
  /**
   * ★ B 方案 · **裁决一处"待取回的远端版本"**：`merge`（合并这一页：先逐块合并）/
   * `take_remote`（整页采用远端，并**真的**放弃本地还没推上去的改动）/ `keep_local`（保留本地，什么都不动）。
   * 其余值两侧都报错（不默认选边 —— 与 `resolve_page_conflict` 同一纪律）。
   */
  resolve_pending_remote: {
    args: { pageId: string; choice: string };
    result: {
      page_id: string;
      choice: string;
      merged: boolean;
      unresolved: number;
      adopted_seq: number;
      discarded_local_changes: number;
      local_changes_pending: number;
    };
  };
  import_backup: { args: { srcPath: string }; result: { imported: number; renamed: number } };
  /**
   * ⭐ **2026-10-28（owner：「本机备份 全空间打包，要能原样恢复」）**：
   * **替换式恢复** —— 备份先解到 staging，**重启后**在打开任何库之前整份替换
   * （当前数据另存到 `restore-prev-…/`，不删）。
   * 与 `import_backup`（合并、重名改 id）是**两条不同的动作** ✓。
   */
  restore_backup_replace: { args: { srcPath: string }; result: { staged: boolean; note: string } };
  // ⭐ R138（2026-10-08，owner 选 A）：导出快照会**裁掉同步日志的历史**
  // ⇒ 多两格如实报告裁了多少（⛔ 不许静默：用户得知道包里少了什么 ✓）。
  export_workspace: {
    args: { destPath: string };
    result: { path: string; size: number; pages: number; attachments: number; trimmed_changes: number; trimmed_change_bytes: number };
  };
  export_wiki: { args: { destPath: string; files: { name: string; content: string }[] }; result: { path: string; size: number; pages: number; files: number } };
  wiki_export_pages: { args: undefined; result: WikiPageInput[] };
  import_workspace: { args: { srcPath: string; name?: string | null }; result: WorkspaceMeta };
  write_text_file: { args: { path: string; content: string }; result: void };
  write_binary_file: { args: { path: string; data: number[] }; result: void };
  read_binary_file: { args: { path: string }; result: number[] };
  read_text_file: { args: { path: string }; result: string };
  open_page_window: { args: { pageId: string }; result: void };
  /** 系统标题栏染色（仅 Windows 生效；caption/text 为 #RRGGBB 或 null）。 */
  set_titlebar_theme: { args: { dark: boolean; caption: string | null; text: string | null }; result: void };
  /** 弹出系统窗口菜单（自绘标题栏右键用；坐标由 Rust 取物理光标位置）。 */
  show_window_menu: { args: undefined; result: void };
  /** Mica 材质开关（Win11 22H2+；与标题栏染色互斥）。 */
  set_mica_effect: { args: { on: boolean }; result: void };
  request_persistent_storage: { args: undefined; result: { persisted: boolean; persistedBefore: boolean; quota: number; usage: number; supported: boolean } };

  // ---- AI proxy ----
  ai_complete: {
    args: { args: { provider: string; base_url: string; model: string; api_key?: string; messages: Array<{ role: string; content: string }>; temperature?: number; max_tokens?: number } };
    result: { content: string; native_tool_calls?: Array<{ name: string; arguments: string }> };
  };
  ai_probe: { args: { args: { provider: string; base_url: string; model: string; api_key?: string } }; result: { ok: boolean; message: string; models?: string[] } };
  ai_complete_stream: {
    args: {
      args: { provider: string; base_url: string; model: string; api_key?: string; messages: Array<{ role: string; content: string }>; tools?: unknown[]; temperature?: number; max_tokens?: number };
      runId: string;
    };
    result: void;
  };

  // ---- Platform-internal commands (not routed via api.ts, but still part of
  // the backend contract; declared so CommandMap covers every Rust command) ----
  write_attachment_bytes: { args: { hash: string; data: number[]; mime: string; name: string }; result: AttachmentMeta };
  // 旧二进制 Office → OOXML 的平台转换（桌面只有：spawn LibreOffice headless；Web 的 stub 会如实 reject）。
  // `to` 由抽取器决定（OOXML 的目标 MIME），失败一律 reject ⇒ 抽取器映射成 provider_error。
  convert_legacy_office: { args: { data: number[]; to: string }; result: number[] };
  list_attachment_hashes: { args: undefined; result: string[] };
  // ⭐ D1b（2026-10-15）：`rect` **可选** —— 给了就只渲染那一块（页面 pt、左上角原点，
  //    `[x, y, w, h]`），返回的 `width/height` 就是那一块的像素尺寸。
  //    ⚠️ 缺省 ⇒ 整页（与 D1b 之前逐字节同一条路）；MuPDF 引擎会给一句"退回整页"的错
  //    （见 Rust 的 `MUPDF_NO_RECT`）⇒ D2 的契约是"命令拒绝就退回整页"，⛔ 不是拿整页当一块贴。
  render_pdf_page: { args: { args: { attachment_id: string; page_index: number; scale: number; rect?: [number, number, number, number] } }; result: unknown };

  // ---- 本地英汉词典（ECDICT）· 应用内划词查词第一期（2026-10-09） ----
  // ⚠️ 只**只读**两条。查不到时返回的是"如实未收录"的三种状态之一
  //    （见 `DictionaryLookupOutcome`），⛔ 不是空串、⛔ 不是编造的释义 ——
  //    这是评估文档 §3-③/§3-④ 的口径：中文术语（"方法论"/"核聚变"）本地词典**一定**查不到，
  //    界面必须**明说**"未收录／走 AI"。
  // ⚠️ 词典数据（65.9MB）**不入库**，取法见 `scripts/fetch-ecdict.mjs`；
  //    数据没就位时 `dictionary_status.available` 为 false ⇒ 界面说"未安装"，不假装查过。
  dictionary_lookup: { args: { word: string }; result: DictionaryLookupOutcome };
  dictionary_status: { args: undefined; result: DictionaryStatus };
  // ⭐ 词库首次下载（owner 2026-10-10 拍「Rust 侧下载」）：`url: null` ⇒ 用镜像仓那条默认地址。
  // ⚠️ 这一条命令的 `lib.rs` 登记行由 **Lead 统一加**（与 office-import 那条同一处 ⇒ 避免撞车）；
  //    在那之前 `check-web-commands` 会**如实红**（"CommandMap 有、Rust 没注册"）—— 那不是缺陷，是顺序。
  dictionary_install_pack: { args: { url: string | null }; result: DictionaryPackInstallReport };

  // ---- 跨网中继那两格（图⑤「中继」／图⑧「中继许可证」，2026-10-10）----
  // ⭐ owner 口径：**数字必须来自后端读数** ✗ ⇒ 连"那句人话"都由 Rust 出
  //    （`src-tauri/src/relay_client.rs` 的 `RelayConnectionView` / `RelayLicenseView`）✓，
  //    界面**只**摆上去（唯一映射在 `src/lib/relay/statusView.ts` ✓）。
  // ⚠️ 两条命令**两侧都实现**（不登记成桌面专属）：Web 侧如实回 `available:false` ＋ 一句为什么 ✓
  //    （与 `mesh_sync_now` 同一处置 —— ⛔ 不假装连上了 ✗，⛔ 也不显示 0 天 ✗）。
  relay_status: { args: undefined; result: RelayStatus };
  relay_probe: { args: undefined; result: RelayStatus };
  export_webview_pdf: { args: { path: string }; result: void };

  // ---- 个人版「跨网同步订阅」：设备身份 ＋ 发卡站受控请求（2026-10-18）----
  // ⚠️ 私钥**只在 Rust**：`license_sign` 签的是**调用方给的字节**（四条字节由
  //    `src/lib/license/signedBytes.ts` 拼，⛔ 后端不自己拼 ✗ —— 那份契约只许有一份实现）。
  // ⚠️ `license_http_request` 只打**登记过的那台**发卡站（后端做同源复核）⇒ Web 侧没有这一层。
  license_device: { args: undefined; result: { dev: string; pubkey: string } };
  license_sign: { args: { payload: string }; result: string };
  license_set_issuer: { args: { base: string }; result: void };
  license_issuer_ready: { args: undefined; result: { ready: boolean; base?: string; why?: string } };
  license_http_request: {
    args: { method: string; path: string; headers: [string, string][]; body: string | null };
    result: { status: number; body: string };
  };
  /** 把续期拿回来的租约交给中继（后端**先验签**再写进中继配置的 `token` 那一格）。 */
  license_apply_lease: {
    args: { lease: string };
    result: { applied: boolean; leaseExp: number; relayUrl: string | null };
  };
}
