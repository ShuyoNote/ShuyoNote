import { platform } from "./platform";
import { emitImportFinished, emitSyncCompleted } from "./pluginEvents";
import type { WikiPageInput } from "./wikiExport";
import { readEmbedConfig } from "./semanticEmbed";
import { blobStore } from "./platform/blobStore";
import { crdtLog } from "./crdt/mergeLog";
import type { CommandMap, LanStatus, MeshConfigState, MeshPanelScope, MeshPanelSpaces, MeshUidConflict, MeshWatermarks, MeshRoundReport, MeshSyncAllReport, RelayStatus, SyncBudget, SyncCoreRoundReport, SyncCoreStatus, SyncCoreIpcStatus, SyncStreamStatus } from "./platform/commands";
// Route every backend command through the platform executor so a future non-Tauri
// shell can swap the bridge without touching the ~60 call sites below.
// The command name, args shape and result are validated at compile time against
// `CommandMap`: a misspelled command, wrong args shape or wrong result type fails
// `tsc` on both the Tauri and Web shells (they implement the same executors).
const invoke = <K extends keyof CommandMap>(
  cmd: K,
  args?: CommandMap[K]["args"],
): Promise<CommandMap[K]["result"]> =>
  platform.executor.invoke(cmd, args as Record<string, unknown>);

// 这三个是**平台契约**类型，权威定义在 `platform/commands.ts`（`CommandMap` 里
// `list_sync_profiles` / `sync_workspace` 的 result 就是它们）。这里**只转发，不再
// 手抄一份**。
//
// 教训（P6.1）：此处原本是第二份手抄声明，P6.1 往契约里加 `sync_attachments` /
// `attachments_paused` 时只看了一处，于是 `SyncPanel` 通过 `import type { SyncProfile }
// from "../lib/api"` 拿到的类型少了新字段、`tsc` 报 TS2339——而这还是**报错**的那种；
// 同一个原因造成的静默不一致（比如 `conflicts` 曾经只在一边有）连报错都没有。
export type { SyncConfig, SyncProfile, SyncBudget, WorkspaceSyncResult, SyncCoreRoundReport, SyncCoreStatus, SyncCoreRoundEvent, SyncCoreIpcStatus, LanStatus } from "./platform/commands";
/** ⭐ 2026-10-28：加密空间逐条同步状态（"为什么没数据"的读数）—— 契约在 `commands.ts` 一处。 */
export type SpaceSyncState = CommandMap["space_sync_state"]["result"];
export type { MeshRoundReport, MeshPeerPullReport, MeshConfigState } from "./platform/commands";
export type { NearbyPeer } from "./platform/commands";
export type { DevicePairExportOutcome, DevicePairImportOutcome, DeviceUnpairOutcome } from "./platform/commands";
/** ⭐ U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）：邀请式配对三种读数 —— 契约在 `commands.ts` 一处。 */
export type { InviteExportOutcome, InviteImportOutcome, InviteRow } from "./platform/commands";

/** 空间分类（与 Rust `space_crypto::SpaceKind` 对齐）。
 *  ⚠️ **2026-10-04**：⭐ 没有「未分类」这一档了 ✗（owner：未分类按个人空间处理）——
 *  存量库里 `kind` 是空串的空间，Rust 侧**读出来就是个人空间** ✓ ⇒ 前端也**不再有 `""`** ✓。 */
export type SpaceKind = "personal" | "team";

/** ★ 一个空间的**完整隐私读数**（与 Rust `space_crypto::SpaceSecurityView` 一一对应）。 */
export interface SpaceSecurityView {
  space_id: string;
  /** ⚠️ **2026-10-04**：⭐ 不再是"未分类 ⇒ 闸门没生效"✗ —— 存量空串按**个人空间**处理 ✓。 */
  kind: SpaceKind;
  /** 库文件本身是不是密的（嗅文件头）。 */
  encrypted_on_disk: boolean;
  /** 钥匙袋里有没有它的盒子。 */
  in_keyring: boolean;
  /** 现在拿得到钥匙吗（袋里有它 ＋ 会话已解锁）。 */
  key_available: boolean;
  /** 闸门裁决：`allow` 能绑同步吗；`unclassified` 放行了但**没管到**；`reason` 拦的原因。 */
  gate: { allow: boolean; unclassified: boolean; reason: string };
}

/** 聚合邮箱的 IMAP 账号配置（与后端 email::EmailAccountArgs 对应）。 */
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

/** 邮件正文（纯文本 + 未消毒 HTML），与后端 email::EmailMessageParts 对应。 */
export interface EmailMessageParts {
  text: string;
  html: string;
}

/** 收件箱一条邮件的元信息（与后端 email::EmailMeta 对应）。 */
export interface EmailMeta {
  uid: number;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  seen: boolean;
  flagged: boolean;
  folder: string;
  /** 来源账号标识（host|username），聚合命令填充。 */
  account?: string;
}

/** 多账号聚合收件流（对应后端 email::EmailAggregate）。 */
export interface EmailAggregate {
  emails: EmailMeta[];
  unread: number;
  accounts: string[];
  /** ⭐ 2026-10-21：这份聚合体是什么时候拉的（毫秒；0/缺省 ＝ 不知道）。界面显示「上次收取」。 */
  fetched_at?: number;
}

/**
 * Per-workspace sync target (S8): each local workspace (ws_id) binds to its own
 * remote (server_url + token + space_id), so one person can sync different spaces
 * to different servers/accounts (multi-server × multi-space).
 *
 * 类型定义见文件顶部的转发声明（`platform/commands.ts` 是唯一权威）。
 */
export interface SyncReport {
  pushed: number;
  pulled: number;
  last_pushed_seq: number;
  last_pulled_seq: number;
}

export const api = {
  listPages: () => invoke("list_pages"),
  listWorkspacePages: (workspaceId: string) => invoke("list_workspace_pages", { workspaceId }),
  getWorkspaceName: () => invoke("get_workspace_name"),
  renameWorkspace: (id: string, name: string) =>
    invoke("rename_workspace", { id, name }),
  setWorkspaceSettings: (id: string, theme?: string | null, icon?: string | null, sortOrder?: number | null) =>
    invoke("set_workspace_settings", { id, theme, icon, sortOrder }),
  listWorkspaces: () => invoke("list_workspaces"),
  /** ★ A1：`kind` ＝ 用户在"新建空间"那一刻选的分类（没给 ⇒ 后端按 `personal`）。 */
  createWorkspace: (name?: string | null, kind?: "personal" | "team" | null) =>
    invoke("create_workspace", { name, kind: kind ?? null }),
  getActiveWorkspaceId: () => invoke("get_active_workspace_id"),
  // ---- MCP 接入（M1 收口，2026-10-06 ✓）：设置面板那三条 ----
  mcpStatus: () => invoke("mcp_status"),
  mcpSetEnabled: (enabled: boolean) => invoke("mcp_set_enabled", { enabled }),
  mcpRotateToken: () => invoke("mcp_rotate_token"),
  mcpSetAllowWrite: (on: boolean) => invoke("mcp_set_allow_write", { on }),
  // ⭐ 2026-10-08（R147）：授权写入（write:pages）—— 未授权时写能力会被明确拒 ✓
  mcpSetWriteGrant: (on: boolean) => invoke("mcp_set_write_grant", { on }),
  // ⭐ 2026-10-08（R152）：面板那**一档**（off/read/read_all/write_confirm/write_auto）—— 取代原先三个开关 ✓
  mcpSetLevel: (level: string) => invoke("mcp_set_level", { level }),
  // ⭐ 2026-10-08（R150）：把前端那条路的落库结果写进 mcp/apply.log（可诊断 ✓）
  mcpLogApplyResult: (line: string) => invoke("mcp_log_apply_result", { line }),
  // ⭐ UX-①（2026-10-30）：apply 侧回写草稿状态（applied / rejected）——桌面专属
  mcpDraftState: (draftId: string, state: string, resultId?: string) =>
    invoke("mcp_draft_state", { draftId, state, resultId }),
  // ⭐ P1：设置面板的只读读数
  // ⭐ B：下载超限的「允许一次」额度
  mcpDownloadGrant: (attId: string, spaceId?: string) =>
    invoke("mcp_download_grant", { attId, spaceId }),
  importSpacePackage: (payload: unknown) => invoke("space_package_import", { payload }),
  mcpRecentDrafts: (limit?: number) => invoke("mcp_recent_drafts", { limit }),
  mcpRecentAudit: (limit?: number, onlyWrites?: boolean) =>
    invoke("mcp_recent_audit", { limit, onlyWrites }),
  // ⭐ AI 不可见空间清单
  mcpHiddenSpacesGet: () => invoke("mcp_hidden_spaces_get"),
  mcpHiddenSpacesSet: (spaceIds: string[]) => invoke("mcp_hidden_spaces_set", { spaceIds }),
  // ⭐ B3（2026-10-29）：Rust→前端桥的两条（桌面专属 —— Web 没有本机 MCP 通道，也没有这条桥）
  mcpFrontendToolReady: () => invoke("mcp_frontend_tool_ready"),
  mcpFrontendToolRespond: (args: { requestId: string; name: string; data: number[]; error?: string | null }) =>
    invoke("mcp_frontend_tool_respond", args),

  setActiveWorkspaceId: (id: string) => invoke("set_active_workspace_id", { id }),
  deleteWorkspace: (id: string) => invoke("delete_workspace", { id }),
  copyPageToWorkspace: (pageId: string, targetWorkspaceId: string, newParentId?: string | null) =>
    invoke("copy_page_to_workspace", { pageId, targetWorkspaceId, newParentId }),
  listPlugins: () => invoke("list_plugins"),
  /**
   * ⭐ 「能力」按需下载的**落盘**（2026-10-02）。
   * ⚠️ 页面里那次 sha256 校验是**给用户看的**；真正决定能不能落盘的是 **Rust 侧自己再算一遍**
   * （白名单 ＋ 体积上限 ＋ sha256 三条，任一不过 ⇒ 拒收 ✓）。Web 版会抛"仅桌面版支持" ✓。
   */
  saveAbilityPack: (packId: string, base64: string) =>
    invoke("save_ability_pack", { packId, base64 }),
  /**
   * ⭐ task-14（2026-11-01）：能力的**启停读数**（三条：office-import / ecdict-en-zh / vlm-ocr）。
   *
   * ⚠️ 这是**后端状态**（`<app_data>/abilities-state.json`），不是界面自己的开关：
   * 词库查词、Office 导入那几条入口读的都是同一份 ⇒ 禁用是真的生效，不是只改了个颜色。
   * 读不到（Web 壳没有能力包落盘）⇒ 前端 `src/lib/abilities/state.ts` 按"全启用"处理。
   */
  abilityStates: () => invoke("ability_states"),
  /** ⭐ task-14：启用/停用某个能力 —— 返回**落盘之后**的读数（界面直接拿它刷新，不自己猜）。 */
  abilitySetEnabled: (packId: string, enabled: boolean) =>
    invoke("ability_set_enabled", { packId, enabled }),
  /**
   * ⭐ task-14：卸载某个能力包 —— **只删** `<app_data>/packs/<packId>`（不碰笔记/附件），
   * 幂等（`removed: false` = 本来就没有，不是错误）。builtin / local-endpoint 会被后端拒。
   */
  abilityUninstall: (packId: string) => invoke("ability_uninstall", { packId }),
  /**
   * ⭐ **P0 格式引擎**（Kreuzberg v4.10.x，MIT ✓）：补 `eml／msg／zip／7z／gz／rtf／odt／epub／
   * 学术格式` 那一类（本仓既有 TS 链对它们**无读数** ✗）。
   * ⚠️ 只**取文本** —— 派生表（`attachment_text` / `chunks`）的唯一写入者仍然是
   * `src/lib/extract/` 那条链 ✓（门禁 `check-derived-writers` 守的就是这一条 ✓）。
   * ⚠️ 特性集**不含** `chunking` ✓（与 `boa_engine` 的 icu 依赖互斥 ✗ 实测）⇒ 分块仍在
   * `src/lib/extract/chunk.ts` 做 ✓。
   */
  extractWithKreuzberg: (base64: string, mime: string, filename: string) =>
    invoke("extract_with_kreuzberg", { base64, mime, filename }),
  setPluginEnabled: (id: string, enabled: boolean) => invoke("set_plugin_enabled", { id, enabled }),
  /** `runId` 让前端能在等待期间**真的终止**这次运行（见 store/plugins 的 cancelRun）。 */
  runPluginCommand: (
    pluginId: string,
    commandId: string,
    currentId?: string | null,
    argsJson?: string,
    runId?: number,
  ) => invoke("run_plugin_command", { pluginId, commandId, currentId, argsJson, runId }),
  uninstallPlugin: (id: string) => invoke("uninstall_plugin", { id }),
  /** `sourcePath` 可以是插件目录，也可以是 `.zip` 插件包（M11.11a）。 */
  installPlugin: (sourcePath: string) => invoke("install_plugin", { sourcePath }),
  /** M11.11a：拉取一份插件索引（只读；给了公钥就必须验签通过）。 */
  fetchPluginIndex: (url: string, pubkey?: string | null) =>
    invoke("fetch_plugin_index", { url, pubkey: pubkey ?? null }),
  /** M11.11a：从索引安装一个插件。 */
  installPluginFromIndex: (
    url: string,
    id: string,
    pubkey?: string | null,
    trustNewKey?: boolean,
  ) =>
    invoke("install_plugin_from_index", {
      url,
      id,
      pubkey: pubkey ?? null,
      trustNewKey: trustNewKey ?? null,
    }),
  /** 离线撤回列表。 */
  pluginRevocations: () => invoke("plugin_revocations"),
  /** 用户对一条撤回表态：「我知道，仍然使用」。 */
  ignorePluginRevocation: (id: string) => invoke("ignore_plugin_revocation", { id }),
  /** 已固定下来的发布者公钥。 */
  pluginPublisherKeys: () => invoke("plugin_publisher_keys"),
  /** 被撤回的发布者密钥。 */
  pluginRevokedKeys: () => invoke("plugin_revoked_keys"),
  /** 用户对"某把发布者密钥被撤回"表态。 */
  ignoreRevokedPublisherKey: (fingerprint: string) =>
    invoke("ignore_revoked_publisher_key", { fingerprint }),
  /** 订阅的索引（多源：自托 / 社区 / 企业内网）。 */
  pluginIndexSubscriptions: () => invoke("plugin_index_subscriptions"),
  subscribePluginIndex: (url: string, pubkey?: string | null, label?: string | null) =>
    invoke("subscribe_plugin_index", { url, pubkey: pubkey ?? null, label: label ?? null }),
  unsubscribePluginIndex: (url: string) => invoke("unsubscribe_plugin_index", { url }),
  /** 逐个检查订阅（失败只影响那一条）。 */
  checkPluginIndexSubscriptions: (url?: string | null) =>
    invoke("check_plugin_index_subscriptions", { url: url ?? null }),
  /** 一个插件的事实清单（只摆事实，不评分）。 */
  pluginFacts: (id: string) => invoke("plugin_facts", { id }),
  openPluginDir: () => invoke("open_plugin_dir"),
  pluginLogs: (pluginId?: string | null, limit?: number | null) =>
    invoke("plugin_logs", { pluginId: pluginId ?? null, limit: limit ?? null }),
  clearPluginLogs: () => invoke("clear_plugin_logs"),
  pluginAudit: (pluginId?: string | null, limit?: number | null) =>
    invoke("plugin_audit", { pluginId: pluginId ?? null, limit: limit ?? null }),
  clearPluginAudit: () => invoke("clear_plugin_audit"),
  // 作者工具链：校验一个已安装插件（与加载器同源，一次列出所有问题）。
  validatePlugin: (id: string) => invoke("validate_plugin", { id }),
  // 重新确认插件声明（新增权限/事件之后唯一的放行方式）。
  approvePlugin: (id: string) => invoke("approve_plugin", { id }),
  /** 终止某次正在跑的插件命令（结果会被丢弃：副作用都在返回值里）。 */
  cancelPluginRun: (runId: number) => invoke("cancel_plugin_run", { runId }),
  // 插件设置：声明来自 manifest，值只有宿主界面能写（插件侧 settings.get 只读）。
  pluginSettings: (pluginId: string) => invoke("plugin_settings", { pluginId }),
  setPluginSetting: (pluginId: string, key: string, value: string) =>
    invoke("set_plugin_setting", { pluginId, key, value }),
  // 事件派发：把宿主事件交给声明订阅了它的启用插件（写能力仍走草稿确认）。
  emitPluginEvent: (event: string, payloadJson?: string) => invoke("emit_plugin_event", { event, payloadJson }),
  // 插件目录指纹：热重载用（面板打开期间低频轮询，变了就重新扫描）。
  pluginDirStamp: () => invoke("plugin_dir_stamp"),
  // ★ owner 第三轮拍板（2026-09-24）：**应用级加密那两条命令已删**（`set_encryption` /
  // `disable_encryption`，连同"全局一把钥匙"那整套口径与界面）。留下的是**会话级**三条：
  encryptionStatus: () => invoke("encryption_status"),
  lockEncryption: () => invoke("lock_encryption"),
  keyringStatus: () => invoke("keyring_status"),
  unlockEncryption: (passphrase: string) => invoke("unlock_encryption", { passphrase }),
  getPage: (id: string, spaceId?: string) => invoke("get_page", { id, spaceId }),
  listTemplates: (spaceId?: string | null) => invoke("list_templates", { spaceId }),
  saveAsTemplate: (args: { name: string; category?: string; icon?: string; cover?: string; summary?: string; content_json: string; content_text?: string; kind?: string; database_json?: string; space_id?: string | null }) =>
    invoke("save_as_template", { args }),
  deleteTemplate: (id: string) => invoke("delete_template", { id }),
  createPage: (args: { parent_id: string | null; title?: string; content_json?: string; content_text?: string; space_id?: string }) =>
    invoke("create_page", { args }),
  createFolder: (args: { parent_id: string | null; title?: string; space_id?: string }) =>
    invoke("create_folder", { args }),
  createDatabase: (args: { parent_id: string | null; title?: string }) =>
    invoke("create_database", { args }),
  // 聚合邮箱（桌面专属）
  emailSaveAsNote: (raw: string) => invoke("email_save_as_note", { args: { raw } }),
  emailFetchInbox: (account: EmailAccount, folders: string[], limit = 0, offset = 0, dateFrom?: string, dateTo?: string) =>
    invoke("email_fetch_inbox", { args: { account, folders, limit, offset, date_from: dateFrom, date_to: dateTo } }),
  emailFetchAll: (
    folders: string[],
    limit = 0,
    offset = 0,
    dateFrom?: string,
    dateTo?: string,
    accounts?: string[],
    /** ⭐ 2026-10-21：`true` ⇒ 绕过定时任务预取的第一页（用户点「刷新」时用）。 */
    force?: boolean,
  ) =>
    invoke("email_fetch_all", { args: { folders, limit, offset, date_from: dateFrom, date_to: dateTo, accounts, force } }),
  emailFetchAllMonths: (folders: string[], accounts?: string[]) =>
    invoke("email_fetch_all_months", { args: { folders, accounts } }),
  emailSaveUid: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_save_uid", { args: { account, uid, folder } }),
  emailGetBody: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_get_body", { args: { account, uid, folder } }),
  emailGetMessage: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_get_message", { args: { account, uid, folder } }),
  emailGetAttachments: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_get_attachments", { args: { account, uid, folder } }),
  emailSaveAccount: (account: EmailAccount) =>
    invoke("email_save_account", { account }),
  emailGetAccount: () => invoke("email_get_account", undefined),
  emailListAccounts: () => invoke("email_list_accounts", undefined),
  emailRemoveAccount: (account: EmailAccount) =>
    invoke("email_remove_account", { account }),
  emailUnseenCount: (account: EmailAccount) =>
    invoke("email_unseen_count", { args: account }),
  emailListFolders: (account: EmailAccount) =>
    invoke("email_list_folders", { args: account }),
  emailListMonths: (account: EmailAccount, folders: string[]) =>
    invoke("email_list_months", { args: { account, folders } }),
  emailSetFlag: (account: EmailAccount, uid: number, folder: string, flag: boolean) =>
    invoke("email_set_flag", { args: { account, uid, folder }, flag }),
  emailMarkRead: (account: EmailAccount, uid: number, folder: string, read: boolean) =>
    invoke("email_mark_read", { args: { account, uid, folder }, read }),
  emailMarkManyRead: (account: EmailAccount, uids: number[], folder: string, read: boolean) =>
    invoke("email_mark_many_read", { args: { account, uids, folder }, read }),
  emailMoveToTrash: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_move_to_trash", { args: { account, uid, folder } }),
  emailMoveManyToTrash: (account: EmailAccount, uids: number[], folder: string) =>
    invoke("email_move_many_to_trash", { args: { account, uids, folder } }),
  emailSend: (account: EmailAccount, to: string, subject: string, body: string) =>
    invoke("email_send", { args: { account, to, subject, body } }),
  emailTestConnection: (account: EmailAccount) =>
    invoke("email_test_connection", { account }),
  emailGetHtml: (account: EmailAccount, uid: number, folder: string) =>
    invoke("email_get_html", { args: { account, uid, folder } }),
  savePage: (args: {
    id: string;
    title?: string;
    content_json?: string;
    content_text?: string;
    space_id?: string;
    /** A1：非编辑器调用方显式要求“正文已换 ⇒ 清掉旧 CRDT 状态”（默认 false）。 */
    invalidate_crdt?: boolean;
  }) => invoke("save_page", { args }),
  /**
   * 冲刺 S3b-2c：读这一页的 **CRDT 状态**（没有 ⇒ `null`）。
   *
   * 载荷在 wire 上是 `number[]`（二进制跨 IPC 只能这么走）；这里就换成 `Uint8Array`，
   * 让界面侧只看到字节。桌面实现归切片 S7。
   */
  readPageState: (id: string) =>
    invoke("read_page_state", { args: { page_id: id } }).then((v) => (v ? new Uint8Array(v) : null)),
  /** 冲刺 S3b-2c：写这一页的 CRDT 状态（同一页只留最新一份）。 */
  savePageState: (id: string, state: Uint8Array) =>
    invoke("save_page_state", { args: { page_id: id, state: Array.from(state) } }),
  /**
   * ⭐ **U4-B S1（2026-11-19）**：记下"这一页写在哪条血统上"（client id 集合，排序、逗号分隔）。
   *
   * 为什么由前端算：`page_crdt` 在库里是**不透明二进制**，Rust 侧没有 CRDT 解码器。
   * 存进 KV 后，推那一侧会把它挂到载荷 `_lineage_fp`（空 ⇒ 载荷逐字节不变）。
   * ⚠️ 失败**不许**把"保存"整件事拖红（它只服务"冲突时能不能判"）⇒ 调用方 catch 后 warn。
   */
  setPageLineageFp: (pageId: string, fp: string) =>
    invoke("set_page_lineage_fp", { pageId, fp }),
  /**
   * 冲刺 S9：**CRDT 血统 claim** —— 问同步服务"这一页的首条血统归谁"。
   *
   * ⚠️ `workspace_id` 是**本地**工作空间 id（页所属那一个）——**不是**远端 `space_id`。
   * 平台层会按它找到该工作空间绑定的档案，再用档案里的**远端** `space_id` 发请求；没绑定 ⇒
   * `unavailable`（连请求都不发）。两者是两套 id，第一版传错过，见 `crdt/claimScope.ts` 文件头。
   *
   * 语义（服务端判据与客户端 `bootstrap.ts` 对齐）：`granted=true` ⇒ 本机建；`false` ⇒ 别人先建过
   * （本机**不要**建）；**问不到**（没配置／没选空间／网络／401／**403**／5xx）⇒ 结果标记 `unavailable`，
   * 由调用方归一成"离线临时建"那一支（照旧能写）。
   * ⚠️ 注释里别写"星号紧跟斜杠"那种连写（它会**提前关掉块注释** —— 本行第一版写 403 时就那么炸过一次）。
   */
  claimPageLineage: (args: { workspace_id: string; page_id: string }) => invoke("claim_page_lineage", { args }),
  /**
   * CRDT 阶段 2 · **加密快照上传**（2026-10-23；服务端那一半自 2026-10-02 起就在，提交 `e7245bc`）。
   *
   * 快照源＝这个空间的**库文件字节**（走 `backup_db_to`，含 WAL 里还没落盘的行），
   * 而"服务端解不开"靠的是它**在磁盘上本来就是密文** ⇒ 只对**已加密**的空间成立；
   * 明文空间**当场拒**（错误里写明理由），⛔ 不传一份"谁拿到谁能读"的字节上去。
   * `snapshotSeq` ＝ 上传时的 `last_pushed_seq`（服务端要求单调不减，缺 ⇒ 400）。
   * ⚠️ 时机由调用方定：**自动阈值策略未做**（取决于配额/限流语义，那两项还没定）。
   */
  uploadSnapshot: (args: { space_id?: string } = {}) => invoke("sync_upload_snapshot", { args }),
  /**
   * 冲刺 §11.4 收口（2026-09-23 第 42 轮）：这一页**待并的远端状态**。
   *
   * 桌面 Rust **没有** Yjs（要不要引进 `yrs` 是 S5 阶段 2 的决策）⇒ 它只把同步收到的字节**收下来**，
   * 由这里交给界面侧在**打开页面**时合并（那份唯一实现）；Web 平台在 `applyChange` 里**当场**合并
   * ⇒ 这个清单在 Web 上**恒为空**（两侧行为不同是平台事实，不是漏实现）。
   */
  readPendingPageStates: (id: string) =>
    invoke("read_pending_page_states", { args: { page_id: id } }).then((rows) =>
      (rows ?? []).map((r) => ({ seq: Number(r.seq), state: new Uint8Array(r.state) })),
    ),
  /** 合并完就清（返回**清了几条**：`0` 是"本来就没有"，不是错误）。 */
  clearPendingPageStates: (id: string) => invoke("clear_pending_page_states", { args: { page_id: id } }),
  /**
   * 冲刺 §13.3 第 1 条（2026-09-23 第 49 轮）：**把状态投影写回落盘列**（＋派生）。
   *
   * 什么时候用：CRDT 状态被**采用/合并**之后，`pages` 那一列（反链、插件、AI、导出读的**投影**）会落后
   * ⇒ 由**状态**重新序列化一份写回（这份 JSON 由界面侧算 —— 桌面 Rust **没有** Yjs）。
   * ⚠️ 参数名刻意叫 `docJson`（**不是存储列名**，与 `StaleTextPage.doc_json` 同一处置）：
   *    「收一份 JSON 文本」的参数不该顶着那一列的名字（收口门禁按 token 计数，会当场红）。
   * ⚠️ **不是保存**：不动 `dirty`、不盖章、不快照（那三件是保存路径的事）。
   * 返回**是否真的写了**（`false` ＝ 无事可做：没变／数据库页／页面不存在）。
   */
  writePageProjection: (id: string, docJson: string) =>
    invoke("write_page_projection", { args: { page_id: id, doc_json: docJson } }),
  /**
   * ★ 隐私边界第 1 步（2026-09-23）：**按空间**启用加密 —— 只换这一个空间的库。
   * **桌面专属**（Web 无钥匙柜）。**这是唯一的加密入口**：应用级那套（全局一把钥匙，
   * `setEncryption` / `disableEncryption`）已按 owner 第三轮拍板删净。
   * `passphrase` 只在"钥匙袋还不存在"时用到；已有袋子 ⇒ 省略（用会话里的主密钥）。
   * 返回那把空间钥匙（界面一般不用，判据/排错用）。
   */
  enableSpaceEncryption: (spaceId: string, passphrase?: string) =>
    invoke("enable_space_encryption", { args: { space_id: spaceId, passphrase } }).then(
      (v) => new Uint8Array(v as number[]),
    ),
  /** ★ 同上（另一半）：**按空间禁用** —— 只把它自己的库换回明文、扔掉它的盒子。桌面专属。 */
  disableSpaceEncryption: (spaceId: string) =>
    invoke("disable_space_encryption", { args: { space_id: spaceId } }),
  /**
   * ★ 隐私边界 A=3（2026-09-24）：把某个空间标成个人/团队（`""` ＝ **取消分类**）。**桌面专属**。
   *
   * 正常路径**不用点它**（本地新建 ⇒ 自动 `personal`）；它存在是为了**存量空间**与团队流程之外
   * 建的空间 —— "没分类"＝闸门放行＝闸门对它们**没生效**，想让它生效就得有个地方能标。
   * ⚠️ 认不出的 `kind`（例如拼错的 `"teams"`）**会抛**，不会被静默当成"取消分类"。
   */
  setSpaceKind: (spaceId: string, kind: SpaceKind) =>
    invoke("set_space_kind", { args: { space_id: spaceId, kind } }),
  /**
   * ★ ②b 的读数面（2026-09-24）：**一次读全所有空间**的分类 ＋ 加密状态 ＋ 闸门裁决。
   *
   * ⚠️ 未分类的空间**照样在列表里**（`kind === ""`）：它们正是闸门**没管到**的那批，
   * 界面要如实显示成"未分类"，**不许**默认成个人空间（那会把缺口显示成"已覆盖"）。
   */
  spaceSecurityOverview: (): Promise<SpaceSecurityView[]> =>
    invoke("space_security_overview").then((rows) =>
      rows.map((r) => ({
        space_id: r.space_id,
        // 认不出来的值 ⇒ `""`（与 Rust 读侧同口径：**不猜**）
        kind: (r.kind === "personal" || r.kind === "team" ? r.kind : "") as SpaceKind,
        encrypted_on_disk: r.encrypted_on_disk,
        in_keyring: r.in_keyring,
        key_available: r.key_available,
        gate: r.gate,
      })),
    ),
  /**
   * B 片 ①-a：**不经服务器**的换设备 —— 产出侧。把本机钥匙袋的**公开材料**包成一段文本
   * （可以复制/粘贴，也可以存成文件再传），并算出**比对码**。
   *
   * ⚠️ 这段文本**不是秘密**（公开材料本来就可以公开：盐 ＋ KDF 参数 ＋ 被口令包裹的盒子）；
   * 它今天本来就躺在服务端上。**真正要防的是「掉包」** —— 所以另一端必须核对 check_code。
   * ⚠️ 这条路**不做 6 位短码**：那需要 PAKE（要往客户端加一个密码学实现），
   * 见 docs/plans/2026-09-25-b-slice-pake-selection.md。
   */
  pairingExport: () => invoke("pairing_export"),
  /**
   * B 片 ①-a：换设备的**采纳侧** —— 把另一端给的配对码装进本机。
   *
   * ⚠️ confirmed_check_code **传了就必须逐位相同**（空格/短横忽略），否则**拒绝且本机一个字节都不改**。
   * 这是这条路**唯一**能挡住「换码」的机制：不传就等于「我自己看了眼说没问题」。
   * ⚠️ 本机已有公开材料且 overwrite=false ⇒ 回 already_local，**并把「会失去哪些空间」摆出来**
   * （覆盖后那台设备再也开不开它自己的库）。确认要覆盖时必须显式传 overwrite: true。
   */
  pairingImport: (args: { text: string; confirmed_check_code?: string; overwrite?: boolean }) =>
    invoke("pairing_import", { args }),
  /**
   * ⭐ T3（2026-10-01）：**设备直连**产出侧 —— 把「接到我这台」的接线（地址 ＋ 窗口口令）包成一段。
   *
   * ⚠️ **与 `pairingExport` 最要紧的差别**：那个载荷是**公开材料**（"不是秘密"），
   * 而这个**含窗口口令** ⇒ ⛔ 不是可以随便转发的 ✗（拿到它能连上这个窗口）。
   * ⚠️ 这一档没开（没填地址或没设口令）⇒ 回 `not_configured`，**不生成载荷**。
   * ⭐ **R110（owner 2026-10-02 拍 A）**：`peerDeviceId`（可空）＝ **这段码是给哪一台的** ——
   *   界面从「附近的设备」里**点选**那一台（传它们的 `device_id` ✓）。
   *   · 传了 ⇒ 本机在**生成这一刻就把它登记好** ⇒ 对面采纳**一次**，**两个方向都通** ✓；
   *   · 不传 ⇒ 走原来那条路（码可以**离线**传，代价是**要配两次** ✓）—— A 是加法，⛔ 不是替换 ✗。
   */
  // ⭐ 2026-10-12（1C 第 ②-b 片）：多一格 `peerPubkey` ✗ —— ⭐ 生成这一刻就把
  //   「**允许它来拿我的**」落下 ✓（⭐ 点选那台在「附近的设备」里有公钥 ✓；
  //   ⚠️ 拿不到 ⇒ 后端如实说、这一趟退回"两台各配一次" ✓）。
  devicePairExport: (spaceId: string, peerDeviceId?: string, peerPubkey?: string) =>
    invoke("device_pair_export", { spaceId, peerDeviceId, peerPubkey }),
  /**
   * ⭐ **U11/T5**：**逐台解除** —— 只把那**一台**踢出去（它拉不动你 ✓），
   * 别的设备不受影响 ✓，⛔ 也**不用**给所有设备换口令（那正是 U11 要消灭的旧办法 ✓）。
   */
  deviceUnpair: (workspaceId: string | null, peerDeviceId: string) =>
    invoke("device_unpair", { workspaceId, peerDeviceId }),
  /**
   * ⭐ **2026-10-11（任务 B）**：⭐ **信任走到哪一步** ✗ —— 只读 ✓（内核那条状态一直在推进，
   * 而前端原先**没有读它的口子** ✗）⇒ 界面因此能如实说"通了没有"✓（⛔ 不靠 toast 猜 ✗）。
   * ⚠️ **桌面专属**（发现层是 Rust 的 UDP；Web 上它没有对象 ⇒ 调用方会如实说"读不到"✓）。
   */
  meshTrustState: () => invoke("mesh_trust_state"),
  /**
   * ⭐ T3：**设备直连**采纳侧 —— 三态：不传码 ⇒ `need_confirm`（**零写入**，只回算出来的码给人核对）；
   * 传了对不上 ⇒ `rejected`（零写入）；逐位相同 ⇒ `ok`，这时**才**写接线。
   * ⚠️ **没有"等对方同意"这一步**（`INV-PER-pairing-needs-no-acceptance`）。
   */
  devicePairImport: (args: { space_id: string; text: string; confirmed_check_code?: string }) =>
    invoke("device_pair_import", { args }),
  /**
   * ⭐ **U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）**：**生成邀请** ——
   * 复用设备直连载荷，再加 `exp`（10 分钟）/ `nonce`（128 bit）/ `sig`；同时写 `meta.mesh_invites` 台账。
   * ⚠️ 邀请**不带**搬钥匙材料（加密空间的主口令仍要在新设备输一次）。
   */
  inviteExport: (spaceId: string, peerDeviceId?: string, peerPubkey?: string) =>
    invoke("invite_export", { spaceId, peerDeviceId, peerPubkey }),
  /**
   * ⭐ U1：**用邀请接入** —— 判定顺序：台账（用过/撤销）→ 有效期/一次性/指定设备/签名 →
   * 复用抄码的写路径 → 台账标"已用"。`rejected` ⇒ **本机一个字节都没写**。
   */
  inviteImport: (spaceId: string, text: string) => invoke("invite_import", { spaceId, text }),
  /** ⭐ U1：最近发出的邀请（给「没用掉的邀请」列表；撤销用 `nonce`）。 */
  inviteList: () => invoke("invite_list"),
  /** ⭐ U1：撤销一段**还没用掉**的邀请；已用/已撤销 ⇒ `false`（⛔ 不改任何字节）。 */
  inviteRevoke: (nonce: string) => invoke("invite_revoke", { nonce }),
  setPageCover: (id: string, cover: string) => invoke("set_page_cover", { args: { id, cover } }),
  setPageIcon: (id: string, icon: string) => invoke("set_page_icon", { args: { id, icon } }),
  setPageCoverHeight: (id: string, height: number) => invoke("set_page_cover_height", { args: { id, height } }),
  setPageCoverPos: (id: string, pos: number) => invoke("set_page_cover_pos", { args: { id, pos } }),
  savePdfAnnotations: (attachmentId: string, pageIndex: number, annotations: unknown[]) =>
    invoke("save_pdf_annotations", { args: { attachment_id: attachmentId, page_index: pageIndex, annotations } }),
  listPdfAnnotations: (attachmentId: string) =>
    invoke("list_pdf_annotations", { args: { attachment_id: attachmentId } }),
  listAllPdfAnnotations: () => invoke("list_all_pdf_annotations"),
  listAllPdfAttachments: () => invoke("list_all_pdf_attachments"),
  deletePage: (id: string, spaceId?: string) => invoke("delete_page", { id, spaceId }),
  movePage: (args: { id: string; new_parent_id: string | null; sort_order: number; space_id?: string }) =>
    invoke("move_page", { args }),
  search: (query: string, limit = 50, allSpaces = false) =>
    invoke("search", { args: { query, limit, all_spaces: allSpaces, embedding: readEmbedConfig() } }),
  getSyncConfig: () => invoke("get_sync_config"),
  setSyncConfig: (args: { server_url: string; token?: string; space_id?: string }) =>
    invoke("set_sync_config", { args }),
  // 同步是**宿主**行为，插件想知道"同步结束了"只能靠事件。所以两条同步入口都在这里
  // 播报一次（`sync.completed`）——放在调用点上会漏：全仓有 5 处调 syncWorkspace
  // （自动同步、启动绑定、设置页、同步面板、SSE 流），逐个加迟早会漂。
  syncNow: async () => {
    const results = await invoke("sync_now");
    emitSyncCompleted(results ?? []);
    return results;
  },
  // S8: per-workspace sync profiles (one local workspace → one remote target).
  listSyncProfiles: () => invoke("list_sync_profiles"),
  setSyncProfile: (wsId: string, args: { server_url: string; token?: string; space_id?: string; email?: string }) =>
    invoke("set_sync_profile", { wsId, serverUrl: args.server_url, token: args.token, spaceId: args.space_id, email: args.email }),
  /** P6.1「每空间开关」：只切换附件**字节**同步。
   *  ⚠️ 刻意独立成命令：`setSyncProfile` 对未传字段是"清空"语义，用它翻转开关会清掉凭证。 */
  setSyncAttachments: (wsId: string, enabled: boolean) => invoke("set_sync_attachments", { wsId, enabled }),
  /** P6.3「按需取字节」：用户主动下载单件附件（返回落盘字节数）。
   *  复用同步那条下载实现，且**不受 C1 预算闸门约束**——显式操作照做。 */
  downloadAttachment: (wsId: string, hash: string) => invoke("download_attachment", { wsId, hash }),
  /**
   * ⭐ **P3-4 第四步（task-71）**：取消某件附件的下载 —— 只置进程级标记；下载循环命中后
   * 停止并**保留 .part**（下次重试续传）。取消不是失败（返回"标记是否已置"）。
   */
  cancelAttachmentDownload: (hash: string) =>
    invoke("cancel_attachment_download", { hash }) as Promise<boolean>,
  /** C1 预算刹车（2026-09-15）：磁盘余量下限 / 单文件阈值 / 本轮总量上限 / 仅 Wi-Fi。
   *  ⚠️ `setSyncBudget` 回显的是**夹取后**的值（磁盘余量下限不可关）⇒ 界面应当用返回值刷新自己。 */
  getSyncBudget: () => invoke("get_sync_budget"),
  setSyncBudget: (budget: SyncBudget) => invoke("set_sync_budget", { budget }),
  /** C2 网络闸门：Android 上真查，其它平台 `"n/a"`（闸门不适用）。
   *  ⚠️ `"unknown"` = 不确定 ⇒ 调用方**不要**自动拉取；`"n/a"` = 不适用 ⇒ **不要**拦。 */
  networkType: () => invoke("network_type"),
  /**
   * ⭐ **P3-1a 第二刀（task-54）**：App 自动同步**一轮**（服务端档案逐个串行 ＋ 所有 profiles 网格逐个串行）。
   * ⚠️ 定时器/网络闸门/退避仍由前端 `runAutoSyncRound` 负责；这条命令只做编排。
   */
  syncCoreRound: () =>
    invoke("sync_core_round") as Promise<SyncCoreRoundReport>,
  /**
   * ⭐ **P3-1a 第四刀（task-57）**：Rust sync_core **只读状态**（默认 `enabled/running=false`；
   * `lastRound` 只有计数、已脱敏）。⛔ 本命令没有任何写操作/开关。
   */
  syncCoreStatus: () => invoke("sync_core_status") as Promise<SyncCoreStatus>,
  /**
   * ⭐ **P3-1a 第五刀（task-58）**：runtime 开关（桌面 App 按网络闸门/同步方式启停 Core）。
   * ⚠️ 命令本身只改内存里的开关、不写库；失败（老内核/Web）⇒ 调用方回落前端定时器。
   */
  syncCoreSetEnabled: (enabled: boolean) =>
    invoke("sync_core_set_enabled", { enabled }) as Promise<SyncCoreStatus>,
  /**
   * ⭐ **P3-1b（task-63）**：只读查询 daemon 的回环 IPC `/status`。daemon 不在/超时/文件坏
   * ⇒ `{reachable:false, reason}`（Rust 侧已降级，⛔ 不抛 UI、⛔ 不触发 round）。
   */
  syncCoreIpcStatus: () => invoke("sync_core_ipc_status") as Promise<SyncCoreIpcStatus>,
  syncWorkspace: async (wsId: string) => {
    const r = await invoke("sync_workspace", { wsId });
    emitSyncCompleted(r ? [r] : []);
    return r;
  },
  /**
   * 桌面「近实时」流通道（2026-09-23 第 48 轮）：让 Rust 订这一页工作空间的 SSE 变更流。
   *
   * ⚠️ **只有桌面**（Web 平台浏览器自带 SSE，见 `hooks/useSyncStream.ts` 那条路）——
   * `sync_stream_*` 在 `check-web-commands` 里登记为 web 专属。
   * ⚠️ 没绑定/绑不全 ⇒ 返回 `running=false, reason="no-binding"`（**正常情况，不抛**）。
   */
  syncStreamStart: (wsId: string) => invoke("sync_stream_start", { wsId }) as Promise<SyncStreamStatus>,
  /** 断开且不再重连（关开关/切工作空间/退出登录时调）。幂等。 */
  syncStreamStop: () => invoke("sync_stream_stop") as Promise<SyncStreamStatus>,
  /** 读数（排错用）：`running` / `last_event_at` / `reconnects` / `last_error` / `reason`。 */
  syncStreamStatus: () => invoke("sync_stream_status") as Promise<SyncStreamStatus>,
  /**
   * 甲-1 接线第 3 件：**局域网发现的读数 ＋ 状态行**（施工单 §2 ④）。
   *
   * ⚠️ `line` 是 Rust 侧 `lan::status_line` 的**原文**，界面**直接显示**（不要自己再拼一次档位）。
   * ⚠️ 没传 `workspaceId` ⇒ 用第一条绑定（界面上是"当前空间"那条）。
   */
  lanStatus: (workspaceId?: string | null) =>
    invoke("lan_status", { workspaceId: workspaceId ?? null }) as Promise<LanStatus>,
  /**
   * ⭐ **2026-10-28（owner：「一步到位」·P1）**：**加密空间的逐条同步状态** ——
   * 说清"为什么没数据"（本机锁着／对端锁着／对端不在线／可以拉）。
   */
  spaceSyncState: () => invoke("space_sync_state") as Promise<SpaceSyncState>,
  /**
   * 丙-③-b ③：**对等交换（网格）跑一轮**。
   *
   * 读数是**给人看的**（开了没开、拉了几台、哪一台没拉动），**不含内容**；
   * 没配网格 ⇒ 回 `enabled:false` ＋ 一句为什么，**一个字节都不动**。
   */
  meshSyncNow: (workspaceId?: string | null) =>
    invoke("mesh_sync_now", { workspaceId: workspaceId ?? null }) as Promise<MeshRoundReport>,
  /**
   * ⭐ **P3-1a 第一刀**：**App 自动同步的"一次调用"** —— Rust 侧逐空间串行跑所有空间并回汇总。
   * ⚠️ 面板手动/「立即同步」仍走上一行 `meshSyncNow(ws_id)`（单空间）；这是两条不同的路。
   */
  meshSyncAllNow: () => invoke("mesh_sync_all_now") as Promise<MeshSyncAllReport>,
  /**
   * ⭐ **2026-10-23**：「对端有、本机没有」的个人空间候选表（**只读**）。
   * 界面把它列成勾选清单，勾了才调 `mesh_create_spaces` —— ⛔ 不许在这里顺手建。
   */
  meshMissingSpaces: () =>
    invoke("mesh_missing_spaces") as Promise<{ name: string; from: string[]; fromNames: string[]; tombstoned: boolean; spaceUid?: string | null }[]>,
  /** ⭐ **2026-10-23**：按用户勾的名字建空间（幂等；只认候选表里有的名字）。 */
  meshCreateSpaces: (names: string[]) => invoke("mesh_create_spaces", { names }) as Promise<string[]>,
  /**
   * ⭐ **P1.5 主件 · A1**（2026-10-13）：设备直连那一屏的**本机读数** ✗ —— ⭐ 只读 ✓。
   *
   * ⚠️ 两条都**没有参数** ✗（读的是"本机"这回事 ✓）。⭐ `announced` 与窗口**同一把尺**
   * （`lan_state.rs:953` ✓）；`kind` 直读 `meta.workspaces.kind` ✓；`local` 只列**现在存在**的空间 ✓。
   */
  meshPanelScopes: () => invoke("mesh_panel_scopes") as Promise<MeshPanelScope[]>,
  /** ⚠️ `offer` **本片留空**（**待 B 片** ✓）⇒ ⛔ 别把空数组读成"没有" ✗。 */
  meshPanelSpaces: () => invoke("mesh_panel_spaces") as Promise<MeshPanelSpaces>,
  /** ⭐ 2026-11-10（owner 批 B）：同名但 space_uid 不同的待确认冲突（只含元数据）。 */
  meshUidConflicts: () => invoke("mesh_uid_conflicts") as Promise<MeshUidConflict[]>,
  /** 确认「这一台对端的这个 uid」＝本机同名空间（之后融合闸放行；只写同步元数据）。 */
  meshUidConfirm: (a: { peerDevice: string; peerUid: string }) =>
    invoke("mesh_uid_confirm", a) as Promise<boolean>,
  /**
   * ⭐ **A3（2026-11-21，owner 拍「只批量、不传播」）**：**一次确认多对**（批量勾选）。
   *
   * ① 只把**勾选的**键送上去（前端 `selectedPairs` 保证）；② ⛔ **不做传播** ——
   * 同 uid 的其它候选只要没被勾就一行都不写（后端纯函数 `plan_batch_confirm` 同一判据）；
   * ③ 空选 ⇒ 调用点**不发请求**。
   */
  meshUidConfirmBatch: (a: { keys: Array<{ peerDevice: string; peerUid: string }> }) =>
    invoke("mesh_uid_confirm_batch", a) as Promise<{ written: number }>,
  /** ⭐ 2026-11-11（§13 A2）：只读「设备×空间水位」（对端只回序号，⛔ 无设备 id）。 */
  meshWatermarks: () => invoke("mesh_watermarks") as Promise<MeshWatermarks>,
  /** ⭐ 2026-11-20（owner 拍「让报警出现在界面上」）：当前空间的**永久缺失**清单（只读）。 */
  listSyncGaps: () => invoke("list_sync_gaps") as Promise<Array<{ from: number; to: number }>>,
  /** ⭐ **P-4 片③-a（2026-10-14）**：⭐ 逐台「对码」读数 ✓（⭐ 比对码由**后端**算 ✓ ——
   *  `code: null` ＝ **读不到** ✓，人话原因在 `reason` 里 ✓）。 */
  pairingCodeReading: (a: { peerDeviceId: string; peerPubkey: string }) =>
    invoke("pairing_code_reading", a) as Promise<{ code: string | null; reason: string }>,
  /**
   * 丙-③-b-2b：**写网格设置**（监听地址 / 口令）。
   *
   * ⚠️ **`null` ＝ 不动这一项；`""` ＝ 清除它** —— 关掉网格就是 `meshSetConfig(ws, "")`。
   * 回的是**读数**（含"别人拉不拉得到"那句人话），**不含口令本身**。
   */
  meshSetConfig: (
  workspaceId?: string | null,
  bind?: string | null,
  token?: string | null,
  // ⚠️ **2026-10-04 加**：⭐ 配对暗号（个人空间用 ✓，团队空间 `space_id` 优先 ⇒ 无影响 ✓）。
  room?: string | null,
  ) =>
    invoke("mesh_set_config", {
      workspaceId: workspaceId ?? null,
      bind: bind ?? null,
      token: token ?? null,
      room: room ?? null,
    }) as Promise<MeshConfigState>,
  /**
   * ⭐ **2026-10-27（owner 拍 M2）**：**用户进入「局域网同步」页时**备好局域网前置
   * （设备身份／自动组名／监听地址／档案行；只补不覆盖、幂等）。
   * ⚠️ ⛔ 不在启动时调 —— 桌面保持「用户不配就不广播」。
   */
  meshEnsureDefaults: (workspaceId?: string | null) =>
    invoke("mesh_ensure_defaults", { workspaceId: workspaceId ?? null }) as Promise<MeshConfigState>,
  /**
   * ⭐ **P1 手动地址（2026-11-08）**：给已发现对端写手动 base（覆盖自动发现地址）。
   * ⚠️ 只覆盖"候选 base"；公告仍决定"它是否在服务当前空间"（⛔ 不凭空加设备）。
   */
  meshSetManualPeer: (deviceId: string, base: string) =>
    invoke("mesh_set_manual_peer", { deviceId, base }) as Promise<boolean>,
  /** ⭐ 清除手动 base（幂等；恢复公告地址）。 */
  meshClearManualPeer: (deviceId: string) =>
    invoke("mesh_clear_manual_peer", { deviceId }) as Promise<boolean>,
  /** ⭐ 读全部手动 base（只读、脱敏）。 */
  meshManualPeers: () => invoke("mesh_manual_peers") as Promise<Record<string, string>>,
  // 注意：Tauri 2 的参数键必须是 camelCase（运行时再映射到 Rust 的 snake_case 形参）。
  // 传 `server_url` 会被判为「缺少必填键 serverUrl」——这是运行时错误，TS 查不出来，
  // 所以 CommandMap 里也按 camelCase 声明，并由 check-web-commands 兜底校验。
  listSyncHistory: (limit?: number) => invoke("list_sync_history", { limit }),
  clearSyncHistory: () => invoke("clear_sync_history"),
  // P0 org management (research group) — desktop only (Web driver throws).
  saveImage: async (args: {
    page_id: string | null;
    name: string | null;
    mime: string;
    data: number[];
  }) => {
    const meta = await invoke("save_image", { args });
    // Desktop `save_image` persists bytes to disk but NOT to the frontend IndexedDB
    // blobStore, while InlineDrawing / the fullscreen modal read them back by hash
    // (blobStore.get). Mirror the bytes into blobStore so the drawing/image reload
    // isn't empty on desktop; on web save_image already does this, so it's idempotent.
    // Best-effort: a blobStore hiccup must never fail the underlying save.
    try {
      await blobStore.put(meta.hash, new Uint8Array(args.data));
    } catch {
      /* mirror is best-effort */
    }
    return meta;
  },
  attachmentPath: (hash: string) => invoke("attachment_path", { hash }),
  /** ⭐ 2026-10-28：按原始文件名/扩展名落一份临时副本（给系统默认应用打开用）。 */
  prepareAttachmentOpen: (hash: string, name: string) =>
    invoke("prepare_attachment_open", { hash, name }),
  /** 让 Windows 系统标题栏跟随应用主题（非 Windows / Web 为空实现）。 */
  setTitlebarTheme: (dark: boolean, caption?: string, text?: string) =>
    invoke("set_titlebar_theme", { dark, caption: caption ?? null, text: text ?? null }),
  /** 弹出系统窗口菜单（自绘标题栏右键用）；位置由 Rust 取物理光标坐标。 */
  showWindowMenu: () => invoke("show_window_menu"),
  /** 开关 Mica 材质（Win11 22H2+，旧系统静默降级；与标题栏染色互斥）。 */
  setMicaEffect: (on: boolean) => invoke("set_mica_effect", { on }),
  getAttachment: (id: string) => invoke("get_attachment", { id }),
  // Read an attachment's PLAINTEXT bytes by hash (decrypts at-rest-encrypted
  // bytes, unlike read_text_file which reads the raw on-disk path).
  readAttachmentBytes: (hash: string, spaceId?: string) => invoke("read_attachment_bytes", { hash, spaceId }),
  fetchBookmarkMetadata: (url: string) =>
    invoke("fetch_bookmark_metadata", { url }),
  copyAttachment: (hash: string, destPath: string) =>
    invoke("copy_attachment", { hash, destPath }),
  /**
   * ⭐ 2026-12-04（文件管理「下载所选」）：把多个附件打成一个 zip。
   * 缺字节的**逐条**回来（`missing`），前端据此出提示 —— ⛔ 不静默跳过。
   */
  exportAttachmentsZip: (args: {
    wsId: string;
    entries: Array<{ hash: string; name: string }>;
    destPath: string;
  }) => invoke("export_attachments_zip", { wsId: args.wsId, entries: args.entries, destPath: args.destPath }),
  /** P6.2：**盘上真实有的**附件 hash（走附件目录，不是数据库）。
   *  用来把"数据库里有行、盘上没字节"如实标成「未下载」。 */
  listAttachmentHashes: () => invoke("list_attachment_hashes"),
  // 附件导入同样是宿主行为：导完之后播报一次（`import.finished`，带份数与页）。
  // 只有宿主界面会走这条路径（能力注册表里没有"插件导入附件"这项），所以不存在
  // "插件命令跑到一半又触发别的插件"的嵌套——将来若加了这种能力，这里要重新想。
  importAttachmentFiles: async (pageId: string | null, paths: string[]) => {
    const metas = await invoke("import_attachment_files", { pageId, paths });
    emitImportFinished(metas ?? [], pageId);
    return metas;
  },
  /**
   * ⭐ 2026-11-09（Windows 拖拽兜底）：用**字节**导入一个附件。
   * 桌面壳在 Windows 上把 Tauri 的 OS 拖拽关掉了（否则自绘标题栏拖不动窗口）⇒ 拖拽只能走
   * HTML5 `File`（没有本地路径）⇒ 读到字节后走这条；语义与 `importAttachmentFiles` 相同
   * （当前空间、内容寻址、写变更记录）。
   */
  importAttachmentBytes: async (
    pageId: string | null,
    name: string,
    mime: string,
    data: number[],
  ) => {
    const meta = await invoke("import_attachment_bytes", { pageId, name, mime, data });
    emitImportFinished(meta ? [meta] : [], pageId);
    return meta;
  },
  /** pageId 传 null 列出空间根下的「未整理」文件（page_id IS NULL）。 */
  listPageAttachments: (pageId: string | null, spaceId?: string) =>
    invoke("list_page_attachments", { pageId, spaceId }),
  /**
   * ⭐ 2026-10-29：把**已经知道 hash** 的字节写进附件库（内容寻址 ＋ 去重，桌面/Web 同一份语义）。
   * 用在 `.shuyodoc` 导入：包的 `assets/<sha256>.<ext>` 文件名里已带 sha，不必再算一遍
   * （也⛔ 不走 `save_image` —— 那张 mime 表只认图片/PDF 那几类，别的会落成 `.bin`）。
   * 命令本身早就在（`write_attachment_bytes`，同步下载附件那条路在用），这里只是补个前端入口。
   */
  writeAttachmentBytes: (args: { hash: string; mime: string; name: string; data: number[] }) =>
    invoke("write_attachment_bytes", { ...args }),
  removeAttachment: (id: string, spaceId?: string) =>
    invoke("remove_attachment", { id, spaceId }),
  removeAttachments: (ids: string[]) => invoke("remove_attachments", { ids }),
  storageStats: () => invoke("storage_stats"),
  clearTrash: () => invoke("clear_trash"),
  cleanupOrphanAttachments: () => invoke("cleanup_orphan_attachments"),
  /**
   * ⭐ 2026-10-25：**整理附件布局**（老布局 → 按空间）。
   * ⚠️ 加密空间的那些**必须先解锁**才处理（锁着读不到它的库 ⇒ 闸门只让复制、不让删）。
   */
  attachmentsMigrateLegacy: () => invoke("attachments_migrate_legacy"),
  /** ⭐ 清孤儿派生行（`att_id` 已不在 `attachments` 里）—— 只清可重建的派生缓存 ✓。 */
  cleanupOrphanDerived: () => invoke("cleanup_orphan_derived"),
  cleanupOldVersions: (maxKeep?: number) => invoke("cleanup_old_versions", { maxKeep }),
  cleanupTempFiles: () => invoke("cleanup_temp_files"),
  purgeDeletedWorkspaces: () => invoke("purge_deleted_workspaces"),
  moveAttachment: (id: string, newPageId: string, spaceId?: string) =>
    invoke("move_attachment", { id, newPageId, spaceId }),
  // ⭐ B2-补遗-1：从页面摘除附件（page_id=NULL，保留文件）
  detachAttachment: (id: string, spaceId?: string) =>
    invoke("detach_attachment", { id, spaceId }),
  renameAttachment: (id: string, name: string, spaceId?: string) =>
    invoke("rename_attachment", { id, name, spaceId }),
  restoreAttachment: (targetPageId: string, sourceId: string) =>
    invoke("restore_attachment", { targetPageId, sourceId }),
  getBacklinks: (id: string) => invoke("get_backlinks", { id }),
  resolveBlock: (blockId: string) =>
    invoke("resolve_block", { blockId }),
  getPageBlocks: (pageId: string) =>
    invoke("get_page_blocks", { pageId }),
  searchBlocks: (query: string) =>
    invoke("search_blocks", { query }),
  /**
   * 块级检索（只读）：命中带 pageId/attId/loc，用于回链到原文位置。
   *
   * ⚠️ **刻意不给 `limit` 默认值**：默认值只留一处（Rust `search.rs::CHUNK_LIMIT_DEFAULT`，
   * 与注册表 `files.search.limit` 的 default 相同）。原先这里有 `= 10` 而 Rust 命令面是 20
   * ⇒ "作者看到 10、绕开本 wrapper 直接调命令拿到 20"，且**没有任何判据守着这两处相等**
   * （AMD 复核时抓到的）。省略时传 `undefined`，Rust 侧 `Option<usize>` 取它自己的默认值。
   */
  searchChunks: (query: string, limit: number) =>
    invoke("search_chunks", { args: { query, limit } }),
  /** 读附件的派生文本（只读、分页；**不含原文字节**）。`null` = 附件不存在。 */
  readAttachmentText: (id: string, offset = 0, limit = 200) =>
    invoke("read_attachment_text", { args: { id, offset, limit } }),
  listBlockBacklinks: (pageId: string) =>
    invoke("list_block_backlinks", { pageId }),
  getGraph: () => invoke("get_graph"),
  // S3 第三片：只读活动明细（页面级 ＋ 块级 ✓）—— 桌面与 Web 同口径 ✓
  activityFeed: (days?: number, limit?: number) => invoke("activity_feed", { days, limit }),
  listAttrDefs: () => invoke("list_attr_defs"),
  createAttr: (args: { name: string; attr_type: string; options?: string[] }) =>
    invoke("create_attr", { args }),
  updateAttr: (args: { id: string; options: string[] }) =>
    invoke("update_attr", { args }),
  deleteAttr: (id: string) => invoke("delete_attr", { id }),
  reorderAttrs: (ids: string[]) => invoke("reorder_attrs", { ids }),
  setPageProp: (args: { page_id: string; attr_id: string; value: string; space_id?: string }) =>
    invoke("set_page_prop", { args }),
  removePageProp: (pageId: string, attrId: string, spaceId?: string) =>
    invoke("remove_page_prop", { pageId, attrId, spaceId }),
  getPageProps: (pageId: string) =>
    invoke("get_page_props", { pageId }),
  getDbColumns: (dbPageId: string) =>
    invoke("get_db_columns", { dbPageId }),
  addDbColumn: (dbPageId: string, attrId: string) =>
    invoke("add_db_column", { args: { db_page_id: dbPageId, attr_id: attrId } }),
  removeDbColumn: (dbPageId: string, attrId: string) =>
    invoke("remove_db_column", { args: { db_page_id: dbPageId, attr_id: attrId } }),
  reorderDbColumns: (dbPageId: string, orderedAttrIds: string[]) =>
    invoke("reorder_db_columns", { args: { db_page_id: dbPageId, ordered_attr_ids: orderedAttrIds } }),
  queryDatabase: (dbPageId: string) =>
    invoke("query_database", { dbPageId }),
  listTags: () => invoke("list_tags"),
  createTag: (name: string) => invoke("create_tag", { name }),
  renameTag: (tagId: string, name: string) => invoke("rename_tag", { tagId, name }),
  setTagColor: (tagId: string, color?: string | null) => invoke("set_tag_color", { tagId, color: color ?? null }),
  deleteTag: (tagId: string) => invoke("delete_tag", { tagId }),
  pageTags: (pageId: string) => invoke("page_tags", { pageId }),
  addTag: (pageId: string, name: string, spaceId?: string) => invoke("add_tag", { pageId, name, spaceId }),
  removeTag: (pageId: string, tagId: string, spaceId?: string) => invoke("remove_tag", { pageId, tagId, spaceId }),
  pagesByTag: (tagId: string) => invoke("pages_by_tag", { tagId }),
  boardData: () => invoke("board_data"),
  boardByAttr: (attrId: string) =>
    invoke("board_by_attr", { attrId }),
  moveCard: (pageId: string, tagId: string) => invoke("move_card", { pageId, tagId }),
  reorderCard: (pageId: string, tagId: string, beforePageId?: string | null) => invoke("reorder_card", { pageId, tagId, beforePageId: beforePageId ?? null }),
  reorderTag: (tagId: string, beforeTagId?: string | null, after = false) => invoke("reorder_tag", { tagId, beforeTagId: beforeTagId ?? null, after }),
  listDbViews: (dbPageId: string) => invoke("list_db_views", { dbPageId }),
  saveDbView: (args: { db_page_id: string; name: string; view_type: string; config: string }) =>
    invoke("save_db_view", { args }),
  deleteDbView: (id: string) => invoke("delete_db_view", { id }),
  setDbRule: (dbPageId: string, rule: string) => invoke("set_db_rule", { dbPageId, rule }),
  getDbRule: (dbPageId: string) => invoke("get_db_rule", { dbPageId }),
  resolveRefs: (values: string[]) => invoke("resolve_refs", { values }),
  listDeleted: () => invoke("list_deleted"),
  restorePage: (id: string, spaceId?: string) =>
    invoke("restore_page", { id, spaceId }),
  purgePage: (id: string) => invoke("purge_page", { id }),
  listVersions: (pageId: string) => invoke("list_versions", { pageId }),
  restoreVersion: (versionId: string, spaceId?: string) =>
    invoke("restore_version", { versionId, spaceId }),
  clearPageVersions: (pageId: string) => invoke("clear_page_versions", { pageId }),
  // 08-a②（2026-10-10）：本机名（08 去码化配对里"信任前显示设备名 ＋ 短标识"的那一半 ✓）。
  // ⭐ 2026-10-29：`get_device_name` 现在回的是**生效名**（用户设的 ⇒ 否则系统名 ⇒ 否则「未命名设备」），
  //   所以「设置 → 账户」的设备名输入框可以直接预填；形状仍是 `string | null`（老构建可能回 null）。
  getDeviceName: () => invoke("get_device_name", undefined),
  setDeviceName: (name: string) => invoke("set_device_name", { name }),
  // ---- 阶段 1 · 冲突留痕与裁决（提示 UI 用这两个入口）----
  listPageConflicts: (pageId: string) => invoke("list_page_conflicts", { pageId }),
  resolvePageConflict: async (conflictId: string, choice: "local" | "remote") => {
    // ⭐ 2026-11-30：这条链一旦失败，界面只会说"冲突不存在或已裁决"（看不出传的是哪个 id）。
    //   落一行到 apply.log：界面传的 id / 结果 / 错误，配合库里那一行就能一眼对上。
    crdtLog(`[resolve] try id=${conflictId} choice=${choice}`);
    try {
      const r = await invoke("resolve_page_conflict", { conflictId, choice });
      crdtLog(`[resolve] ok id=${conflictId}`);
      return r;
    } catch (e) {
      crdtLog(`[resolve] FAIL id=${conflictId} err=${String(e)}`);
      throw e;
    }
  },
  /**
   * ★ 2026-11-29（U4 缺口）：**界面侧判出的块级冲突落表**。
   *
   * 块级冲突原先只有内容级应用路径会记；CRDT 会话合并（Yjs）是"后写胜" ⇒ 两台同时改同一段
   * 会被**静默覆盖**（真机 U4-FINAL 实测）。这条命令让唯一有 Yjs 的那一侧把冲突交给同一张表，
   * 于是现有裁决 UI（`listPageConflicts` / `resolvePageConflict`）原样可用。
   */
  recordPageConflicts: (
    pageId: string,
    conflicts: Array<{
      block_id: string;
      reason: string;
      local_json?: string | null;
      remote_json?: string | null;
    }>,
  ) => invoke("record_page_conflicts", { pageId, conflicts }),
  /**
   * ★ 冲刺 §13.3 第 2 条（2026-09-23 第 49 轮）：**页级血统冲突**（记 / 读 / 裁）。
   *
   * 与块级那两条**不同族**：块级可逐块选一侧；这里撞上的是**两条独立血统** ——
   * Yjs 结构上合不了（S1 红线）⇒ 只有"留本机 / 用对端 / 两个都要（一页变两页）"。
   * ⚠️ "这两条血统相不相关"**只有界面侧判得了**（要 Yjs）⇒ 记录由界面侧发起。
   * `docJson` ＝ **对端那一版的整页投影**（快照；待并状态会被清掉，不留它就无从救援）。
   */
  recordLineageConflict: (args: {
    pageId: string;
    mineFp: string;
    remoteFp: string;
    docJson: string;
  }) =>
    invoke("record_lineage_conflict", {
      args: {
        page_id: args.pageId,
        mine_fp: args.mineFp,
        remote_fp: args.remoteFp,
        doc_json: args.docJson,
      },
    }),
  /** 这一页**未决**的页级血统冲突（`null` ＝ 没有，是常态不是错误）。 */
  listLineageConflicts: (pageId: string) => invoke("list_lineage_conflicts", { pageId }),
  /** 裁决：`"local"`（保留本机）/ `"saved-as-new"`（已另存为新页）。其余值报错（不默认选边）。 */
  resolveLineageConflict: (conflictId: string, choice: "local" | "saved-as-new" | "remote") =>
    invoke("resolve_lineage_conflict", { conflictId, choice }),
  /** 阶段 1 · 正文文本的本地修复（打开页面时按编辑器语义算一遍，不同才写回）。 */
  refreshPageText: (pageId: string, text: string) => invoke("refresh_page_text", { pageId, text }),
  /**
   * 阶段 1 · B1：**待重建正文的队列**（补算器按它把合并/裁决过的页面补上）。
   * `limit` 只是"这一批取几页"；`total` 才是"还有多少页"。
   */
  listStaleTextPages: (limit?: number) => invoke("list_stale_text_pages", { limit }),
  /**
   * ★ B 方案（2026-09-22）· **待取回的远端版本**：页级"保留本地"时那条远端变更会被游标吃掉，
   * 现在它被存在本地（`pending_remote_pages`）⇒ 这个清单让界面能说清"哪一页、哪一版"。
   */
  listPendingRemotePages: (limit?: number) => invoke("list_pending_remote_pages", { limit }),
  /** ★ B 方案 · 裁决一处：`merge`（合并这一页）/ `take_remote`（整页采用远端）/ `keep_local`（保留本地）。 */
  resolvePendingRemote: (pageId: string, choice: "merge" | "take_remote" | "keep_local") =>
    invoke("resolve_pending_remote", { pageId, choice }),
  // ⭐ 2026-12-02（本地数据体检）：只读清点本地库文件（路径/大小）＋ 自动备份读数
  //   （返回类型由 `CommandMap` 给，⛔ 不在这里重复声明第二份契约）
  dataInventory: () => invoke("data_inventory"),
  autoBackupStatus: () => invoke("auto_backup_status"),  exportBackup: (destPath: string) =>
    invoke("export_backup", { destPath }),
  importBackup: (srcPath: string) =>
    invoke("import_backup", { srcPath }),
  /** ⭐ 2026-10-28：**替换式原样恢复**（解到 staging，下次启动生效；旧数据另存一份）。 */
  restoreBackupReplace: (srcPath: string) =>
    invoke("restore_backup_replace", { srcPath }),
  exportWorkspace: (destPath: string) =>
    invoke("export_workspace", { destPath }),
  exportWiki: (destPath: string, files: { name: string; content: string }[]) =>
    invoke("export_wiki", { destPath, files }),
    wikiExportPages: () => invoke("wiki_export_pages") as Promise<WikiPageInput[]>,
  importWorkspace: (srcPath: string, name?: string | null) =>
    invoke("import_workspace", { srcPath, name }),
  writeTextFile: (path: string, content: string) =>
    invoke("write_text_file", { path, content }),
  writeBinaryFile: (path: string, data: number[]) => invoke("write_binary_file", { path, data }),
  /** Windows：把当前阅读器页面直接打印成 PDF（不弹系统打印对话框）。 */
  exportWebviewPdf: (path: string) => invoke("export_webview_pdf", { path }),
  readBinaryFile: (path: string) =>
    (invoke("read_binary_file", { path }) as Promise<number[]>).then((a) => Uint8Array.from(a)),
  readTextFile: (path: string) => invoke("read_text_file", { path }),
  openPageWindow: (pageId: string) => invoke("open_page_window", { pageId }),
  requestPersistentStorage: () =>
    invoke("request_persistent_storage"),
  // ---- 交付通道 shuyonote:// 的 OS 层（桌面） ----
  //
  // 前端**启动时 drain 一次**：主窗口是 `visible(false)` 先隐藏、页面 load 完才 show，
  // 所以"应用没开时被系统唤起"那条事件在前端注册监听之前就发过了——只听事件会稳丢冷启动。
  // 队列空 ⇒ 返回 `[]` ⇒ 调用方什么都不做（普通启动零副作用）。
  // 拿到的是**原样 URL 字符串**，交给 src/lib/deepLink.ts 判语义。
  deepLinkTake: () => invoke("deep_link_take"),
  // ---- AI proxy (desktop Rust forwards the LLM request, bypassing CORS) ----
  aiComplete: (args: {
    provider: string;
    base_url: string;
    model: string;
    api_key?: string;
    messages: Array<{ role: string; content: string }>;
    temperature?: number;
    max_tokens?: number;
  }) =>
    invoke(
      "ai_complete",
      { args },
    ),
  aiProbe: (args: { provider: string; base_url: string; model: string; api_key?: string }) =>
    invoke("ai_probe", { args }),
  aiCompleteStream: (args: {
    provider: string;
    base_url: string;
    model: string;
    api_key?: string;
    messages: Array<{ role: string; content: string }>;
    tools?: unknown[];
    temperature?: number;
    max_tokens?: number;
  }, runId: string) => invoke("ai_complete_stream", { args, runId }),
  // ---- 跨网中继那两格（图⑤「中继」／图⑧「中继许可证」，2026-10-10）----
  /**
   * ⭐ 中继那两格的读数（**不联网**）：配置 ＋ 许可窗口 ＋「还没检查」的连接那一格。
   *
   * ⚠️ 那句人话与天数**都由后端出**（`src-tauri/src/relay_client.rs`）⇒ 界面只摆上去 ✓；
   * 读不到时后端给的是「还没配置中继（读不到有效期）」那句，⛔ **不是** 0 天 ✗。
   */
  relayStatus: () => invoke("relay_status") as Promise<RelayStatus>,
  /**
   * ⭐ **发起一次连接 ＋ 握手**（同步面板里「重新检查」走这条）⇒ 回同一份读数：
   * 连上就是「已连上中继」✓；被中继拒 ⇒ 那句话里带**中继给的原因** ✓；连不上 ⇒ 如实说连不上 ✓。
   *
   * ⚠️ 它**不碰**本地数据/功能（到期只收回跨网 ✓）。
   */
  relayProbe: () => invoke("relay_probe") as Promise<RelayStatus>,

  // ---- 个人版「跨网同步订阅」（2026-10-18）----
  // ⚠️ 私钥**只在 Rust**：`licenseSign` 签的是**调用方给的字节**（四条字节由
  //    `src/lib/license/signedBytes.ts` 拼，⛔ 后端不自己拼 ✗）。
  // ⚠️ `licenseHttpRequest` 只许打**登记过的那台**发卡站（后端同源复核）⇒ Web 壳如实拒绝。
  licenseDevice: () => invoke("license_device") as Promise<{ dev: string; pubkey: string }>,
  licenseSign: (payload: string) => invoke("license_sign", { payload }) as Promise<string>,
  licenseSetIssuer: (base: string) => invoke("license_set_issuer", { base }) as Promise<void>,
  licenseIssuerReady: () =>
    invoke("license_issuer_ready") as Promise<{ ready: boolean; base?: string; why?: string }>,
  /** 把续期拿回来的租约交给中继（后端**先验签**再写进中继配置的 `token` 那一格）。 */
  licenseApplyLease: (lease: string) =>
    invoke("license_apply_lease", { lease }) as Promise<{ applied: boolean; leaseExp: number; relayUrl: string | null }>,
  licenseHttpRequest: (args: {
    method: string;
    path: string;
    headers: [string, string][];
    body: string | null;
  }) => invoke("license_http_request", args) as Promise<{ status: number; body: string }>,
};


