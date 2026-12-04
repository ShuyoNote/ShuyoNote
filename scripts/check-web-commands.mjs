// 命令覆盖率检查（三个方向）：
//   1. Rust 有 → web.ts 必须实现；
//   2. Rust 有 → CommandMap 必须声明；
//   3. **CommandMap 有的 → 桌面 Rust 必须注册**（或明确登记为「web 专属」）。
// 前两个方向是"换平台时别漏"，第三个方向是"别让前端调用一个桌面根本不存在的命令"——
// 2026-09 就是它漏掉了 `approve_plugin`：前端有契约、有 API、有按钮（插件被暂停后的
// 「重新确认」），Rust 侧却忘了进 `generate_handler!`，于是桌面点下去只会看到
// "command approve_plugin not found"（而 web 平台的 stub 让它看起来一切正常）。
// 用法：node scripts/check-web-commands.mjs  （有缺失即非零退出）
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// `--root <dir>`：**夹具/自测用**（2026-09-28 加，约定同 check-store-subscriptions）。
// 这条判据的承重证明本来就是「在**假根**上只建一处、看它红」（见账本 D2 证据）——
// 有了 `--root` 就不必再**拷一份脚本**进假根（那种拷贝型夹具还得保证副本逐字节相同）。
const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const rootArg = argv.indexOf("--root");
const root = resolve(rootArg >= 0 && argv[rootArg + 1] ? argv[rootArg + 1] : resolve(HERE, ".."));
if (rootArg >= 0) console.log(`（夹具根：${root}）`);
const read = (p) => {
  try {
    return readFileSync(resolve(root, p), "utf8");
  } catch {
    return "";
  }
};

// 1. Rust 端：generate_handler! 里的 `module::command,` → command 名。
const libRs = read("src-tauri/src/lib.rs");
const rustCommands = new Set();
for (const m of libRs.matchAll(/([a-z_]+)::([a-z_0-9]+)\s*,/g)) {
  rustCommands.add(m[2]);
}

// 2. web.ts 端：`cmd === "name"`（含 `||` 组合）→ command 名。
const webTs = read("src/lib/platform/web.ts");
const webCommands = new Set();
for (const m of webTs.matchAll(/cmd\s*===\s*"([a-z_0-9]+)"/g)) {
  webCommands.add(m[1]);
}

// 3. CommandMap 契约层（src/lib/platform/commands.ts）：键 → command 名。
const cmTs = read("src/lib/platform/commands.ts");
const contractCommands = new Set();
for (const m of cmTs.matchAll(/^\s{2}([a-z_0-9]+):\s*\{\s*args/gm)) {
  contractCommands.add(m[1]);
}

// 对称的一张表：**桌面专属**命令（Rust 有、web 侧**故意不实现**）。
//
// 为什么需要它：方向 1 的默认规则是"Rust 有 ⇒ web.ts 必须实现"，这对绝大多数命令是对的
// （换平台时别漏）。但有一类命令的**语义就是桌面专属** —— Web 平台有 sql.js，TS 能直接跑 SQL，
// 根本不需要绕命令面；硬给它写一个 web 实现，只会把同一段逻辑**抄第二遍**（两边长期对齐的坑）。
// 2026-09-19 AMD 加：派生文本层的运输通道。
const DESKTOP_ONLY_COMMANDS = new Map([
  [
    "derived_apply",
    "派生文本层（attachment_text/chunks）的**桌面运输通道**：桌面库是 SQLCipher、连接在 Rust 手里，TS 没有别的写入途径；Web 平台 TS 直接跑 sql.js，不需要这条命令（写第二份实现 = 同一段 SQL 抄两遍）。调用点按平台选实现，见 src/lib/platform/derivedStores.ts",
  ],
  ["derived_query", "同上（读那一半）：Web 侧直接用自家 store 读 sql.js"],
  // 桌面「近实时」流通道（2026-09-23 第 48 轮）：**只有桌面**需要这三条 —— Web 平台浏览器自带 SSE，
  // `src/hooks/useSyncStream.ts` 里那条 fetch 读流就是它的客户端 ⇒ 硬在 `web.ts` 里再实现一遍等于把
  // 同一件事写两份（同一语义两处漂移正是本表要防的）。调用点按平台收口：`useSyncStream` 的桌面分支
  // （`isDesktopPlatform()`）＋ `lib/nearRealtime.ts::applyNearRealtime`（内部先判平台）。
  // ⚠️ 别和反方向的 `WEB_ONLY_COMMANDS` 搞混（本表下面那张）：那张是"契约有、Rust 没有"，
  //    这张是"Rust 有、Web 故意没有" —— `claim_page_lineage` 当年属于前者，这三条属于后者。
  ["sync_stream_start", "桌面专属：Rust 订 SSE 变更流（Web 侧浏览器自带 SSE，`useSyncStream.ts` 自己那条）"],
  ["sync_stream_stop", "同上（桌面专属：断开且不再重连）"],
  ["sync_stream_status", "同上（桌面专属：流通道读数，排错用）"],
  // ⭐ 2026-10-11（owner 拍「甲：一端点就通，图④为准」）：⭐ **桌面专属** ✗ ——
  //    ⭐ 它靠发现层（Rust 的 UDP）才看得见"⭐ 附近的设备 ✗"✓；⭐ Web 没有这一层 ✓
  //    ⇒ ⭐ 在 `web.ts` 里"实现"它 ＝ ⭐ 假装浏览器能自己发现同网段的设备 ✗（⭐ 那正是做不到的事 ✓）。
  ["mesh_trust_begin", "桌面专属：一键信任（用本空间已有的网格令牌登记对面；发现层是 Rust 的 UDP，Web 没有这一层）"],
  // ⭐ 2026-10-17：⭐ 只开一轮比对（生成 `trust_ask`）✗ —— ⛔ **不登记信任** ✓；
  //    ⭐ 与 `mesh_trust_begin` 同一条理由：发现层是 Rust 的 UDP，Web 没有这一层 ✓
  //    ⇒ ⭐ 在 `web.ts` 里"实现"它 ＝ ⭐ 假装浏览器能自己发起同网段握手 ✗（那正是做不到的事 ✓）。
  ["mesh_trust_prepare", "桌面专属：只开一轮比对（生成 trust_ask 供对码；⛔ 不登记信任；发现层是 Rust 的 UDP，Web 没有这一层）"],
  // ⭐ 2026-10-11（任务 B）：⭐ 信任状态的**只读**读数 ✗ —— 同上**桌面专属** ✓：
  //    ⭐ 它读的是**本机**那一格握手状态（`lan_state` 里的进程级状态 ✓，只在桌面/移动端跑 ✓）
  //    ⇒ ⭐ Web 壳**没有这一层** ✗，在那里给它造一个"浏览器里也有握手"的假象才是错的 ✗
  //    （与本表里 `get_device_name` 那几条同一条理由 ✓）。⚠️ 调用点**按平台收口** ✓：
  //    `SyncPanel` 的 `refreshTrustState` 先判桌面 ✓ —— 非桌面如实回"读不到"✓（⛔ 不编 `idle` ✗）。
  ["mesh_trust_state", "桌面专属：信任走到哪一步（本机握手状态的只读读数；发现层是 Rust 的 UDP，Web 没有这一层）"],
    // MCP 接入的 GUI 开关（M1 收口，2026-10-06）：**桌面专属** —— Web 版没有本机进程可被外部 agent 连，
    // 也开不了回环监听（通道与令牌都在 Rust 侧 `mcp_channel` ✓）；在 `web.ts` 里"实现"它等于
    // **假装浏览器有一条本机通道** ✗（与本表里"Web 无钥匙柜"那几条同一条理由 ✓）。
    ["mcp_status", "桌面专属：MCP 接入的状态读数（Web 无本机通道）"],
    ["mcp_set_enabled", "同上：开关那条本机通道（默认关；Web 上无处可开）"],
    ["mcp_rotate_token", "同上：轮换会话令牌（Web 上没有令牌文件）"],
    ["mcp_set_allow_write", "桌面专属：免确认写开关（Web 上没有本机通道，更没有可写的东西）"],
  // ⭐ 2026-10-08（R147）：授权写入（write:pages）—— 同理：Web 上没有本机通道、也没有可授权的令牌面 ✓
  ["mcp_set_write_grant", "桌面专属：授权写入（write:pages）（Web 上没有本机通道，也没有可授权的令牌面）"],
  // ⭐ 2026-10-10（08-a②）：本机名的读写 —— **设备名是"局域网发现/配对"那一层的概念** ✓
  //   （读写的是 `meta.sync_state` 里那个键 ✓，`lan_state` 整层只在桌面/移动端跑 ✓）。
  //   ⇒ Web 壳**没有发现层** ✗，在这里给它造一个"浏览器里也有设备身份"的假象才是错的 ✗
  //   （与本表里"Web 无本机通道"那几条同一条理由 ✓）。
  ["get_device_name", "桌面专属：本机名（局域网发现层的概念；Web 壳没有发现层）"],
  ["set_device_name", "同上：设置本机名（Web 壳没有发现层）"],
  ["mcp_log_apply_result", "桌面专属：外部草稿落库结果回执（Web 上没有本机 mcp 目录可写）"],
  // ⭐ 2026-10-11（windows）：附件引用体检 —— **语义就是桌面专属** ✓
  //   它读的是**按空间分的那一堆库**（⭐ 加密空间还得靠**会话里的那把钥匙** ✓）；
  //   Web 壳没有钥匙柜、也没有"按空间分的加密库"这一层 ⇒ ⭐ 在 `web.ts` 里"实现"它
  //   只能返回一份**假报表** ✗（⭐ 与本表里「Web 无钥匙柜」那几条同一条理由 ✓）。
  //   ⚠️ **调用点**：⭐ 这是**诊断**命令 ✓ —— 由 agent 在 CDP 里直接调 ✓
  //   （`window.__TAURI_INTERNALS__.invoke("audit_attachment_refs")` ✓）；⛔ 界面上暂时没有按钮 ✗。
  //   ⚠️ 它与「删东西的闸」`cleanup_orphan_attachments` **故意不同**：⭐ 读不到的空间**也要报出来** ✓，
  //   ⛔ 不会因为某个空间锁着就整体失败 ✓（⭐ 因为它的用途是"看清"，不是"动手" ✓）。
  ["audit_attachment_refs", "桌面专属：附件引用体检（逐个空间读引用；加密空间要会话钥匙 —— Web 没有钥匙柜，也没有按空间分的加密库 ⇒ 给了只能造假报表）"],
  // ⭐ 2026-10-11（windows，owner 拍「甲」）：给加密空间补老明文的**加密副本** —— 同理**桌面专属** ✓
  //   它要拿"某个空间"的钥匙（只在会话钥匙袋里 ✓），还要往**该空间自己的附件目录**里写 ✓；
  //   Web 壳没有钥匙柜、也没有按空间分的加密附件树 ⇒ ⭐ 在 `web.ts` 里"实现"它只能是**假的** ✗。
  //   ⚠️ 与上面那条的区别：⭐ 上面那条**只读** ✓，⭐ 这条**会写** ✓（⭐ 只往各空间自己目录写，⛔ 不删老那份 ✓）。
  ["adopt_legacy_refs_for_encrypted_spaces", "桌面专属：给加密空间补老明文的加密副本（要该空间的会话钥匙，且往它的附件目录写；Web 没有钥匙柜也没有分空间的加密附件树）"],
  ["mcp_set_level", "桌面专属：MCP 面板的四档选择（Web 上没有本机通道可开）"],
  // ⭐ B3（2026-10-29）：Rust→前端桥的两条（就绪信号 ＋ 结果回执）。导出/覆盖率报告要用前端那份
  // **唯一实现**；Web 上既没有本机 MCP 通道、也没有"Rust 叫前端算"这条桥 ⇒ 没有实现对象。
  ["mcp_frontend_tool_ready", "桌面专属：前端桥就绪信号（Web 没有本机 MCP 通道，这条桥不会被调用）"],
  // ⭐ UX-①（2026-10-30）：apply 侧回写草稿状态。Web 没有本机 MCP 写面也没草稿状态表 ⇒ 桌面专属。
  ["mcp_draft_state", "桌面专属：回写 MCP 草稿状态（Web 没有本机 MCP 信道/草稿状态表）"],
  // ⭐ P1（2026-10-30）：面板的只读读数（Web 没有本机 MCP 信道/状态表）。
  ["mcp_recent_drafts", "桌面专属：最近草稿（Web 没有本机 MCP 草稿状态表）"],
  ["mcp_recent_audit", "桌面专属：最近审计（Web 没有本机 MCP 审计环）"],
  // ⭐ AI 不可见空间清单（本机 meta.db；Web 没有本机 MCP 信道）
  ["mcp_hidden_spaces_get", "桌面专属：AI 不可见空间清单（Web 没有本机 MCP 信道/meta.db 偏好）"],
  ["mcp_hidden_spaces_set", "桌面专属：AI 不可见空间清单（Web 没有本机 MCP 信道/meta.db 偏好）"],
  // ⭐ B：下载超限确认的「允许一次」额度（进程内存，仅桌面）
  ["mcp_download_grant", "桌面专属：下载超限确认额度（Web 没有本机 MCP 信道/进程内额度表）"],
  // ⭐ 2026-12-04：「下载所选」打包 zip —— 桌面写文件系统；Web 端用 fflate 在浏览器里打，不调这个命令
  ["export_attachments_zip", "桌面专属：把选中附件打成 zip 落到本地（Web 走 fflate 前端打包）"],
  // ⭐ M2c：空间包导入落库走 SQLite 事务（Web 无本地空间库/门禁不涉）
  ["space_package_import", "桌面专属：空间包导入写本地 SQLite（Web 无本地空间库）"],
  // ⭐ M2e：导入空间包时读本机文件字节（Web 无本地文件系统）
  ["read_binary_file", "桌面专属：读本机文件原始字节（Web 无本地文件系统）"],
  // ⭐ B2-补遗-1：把附件从页面摘除（page_id=NULL）。Web 上附件表走 sql.js、没有"未整理附件"这一层，
  //   且这条命令只服务本机 MCP 写面 ⇒ 桌面专属。
  ["detach_attachment", "桌面专属：把附件从页面摘除（Web 没有本机 MCP 写面；未整理附件这一层只在桌面附件树里）"],
  ["mcp_frontend_tool_respond", "桌面专属：前端桥结果回执（同上；Web 侧没有等待前端结果的 Rust 调用方）"],
  // 隐私边界第 1 步（2026-09-23）：**按空间**启用/禁用加密 —— **桌面专属**。
  // 理由：Web 平台没有钥匙柜（E2EE 在浏览器里是空操作，见 `docs/web-sync-boundary.md`），
  // 而加密空间在 Web 上由 `src/lib/ciphertextSniff.ts` **明确拒掉**（提示去桌面端）⇒
  // 在 `web.ts` 里再实现一遍"启用/禁用加密"等于**假装浏览器有钥匙**（比不实现危险得多）。
  ["enable_space_encryption", "桌面专属：按空间加密那一个空间（Web 无钥匙柜；加密空间在 Web 上被明确拒收）"],
  ["disable_space_encryption", "同上（另一半）：按空间禁用（只把它自己的库换回明文）"],
  // 隐私边界 A=3 ＋ ②b 的读数面（2026-09-24）：**桌面专属**。
  // 分类（`set_space_kind`）在 Web 上管不到任何东西（Web 没有钥匙柜 ⇒ 没有"按空间加密"这回事，
  // 闸门的输入没有下游）；读数（`space_security_overview`）在 Web 上更是**误导**：
  // `in_keyring` 恒假、`encrypted_on_disk` 无从嗅探（sql.js 手里没有文件头）。
  // ⚠️ 这不是"Web 也做到了"，而是**记下缺口**：闸门今天在 Web 上不生效（交接文档 §5）。
  ["set_space_kind", "桌面专属：空间分类标记（Web 无钥匙柜 ⇒ 分类在那里没有下游）"],
  ["space_security_overview", "桌面专属：隐私读数（Web 无钥匙柜 ⇒ 读数会是误导）"],
  // ③ 0b（2026-09-24 → 2026-09-29 ★ **整条删掉**）：公开材料的**推 / 取**（`push_space_keyring` /
  // `pull_space_keyring` ＋ Rust `sync.rs` 的 `http_put_keyring` / `http_get_keyring`）。
  // 为什么删：owner 重申「**同步服务器不提供个人版**」⇒「个人空间 ＋ 加密 ＋ 绑服务器」这个组合不存在了，
  // 而这条通道正是**为那个组合服务的收尾设施**（依据：`docs/plans/2026-09-29-server-sync-redundancy-inventory.md`
  // 的 A-3 / A-4）。命令两侧都没了 ⇒ 这里也不再登记；"换设备"仍有**不经服务器**那条
  // （`pairing_export` / `pairing_import`，下面照旧登记为桌面专属）。
  // B 片 ①-a（2026-09-25）：换设备的**文本搬运**（复制/粘贴、存/读文件）—— **桌面专属**，同族理由。
  // 另有一条更硬的：这两条的承重部分是**比对码核对**（`pairing::verify_confirm_code`：传了就必须
  // 逐位相同，否则拒绝），而比对码存在的意义**就是防"掉包"**；Web 上没有钥匙柜、没有公开材料，
  // 给它写个 web 实现等于"让浏览器假装能换设备"，比不实现危险得多（与 `enable_space_encryption` 同型）。
  ["pairing_export", "桌面专属：把本机钥匙袋的公开材料包成一段配对载荷（Web 无钥匙柜）"],
  ["pairing_import", "桌面专属：采纳另一端给来的配对载荷（Web 无钥匙柜；比对码核对在桌面侧才有意义）"],
  // ⭐ T3（2026-10-01）：**设备直连配对**两条 —— **桌面专属**，理由比上面那两条**更硬**：
  //   ① Web 侧**没有发现层**（UDP 广播＋窗口都是 Rust 的 ✓）⇒ "接到哪台设备"在浏览器里没有对象；
  //   ② ⚠️ 这两条的载荷**含窗口口令**（与上面那两条"只有公开材料"**不同** ✗）⇒
  //      在浏览器里存/传一串窗口口令 = **凭空多一个秘密落点** ✓（比不实现危险得多 ✓）。
  ["device_pair_export", "桌面专属：把「接到我这台」的接线（地址＋窗口口令）包成一段配对载荷（Web 无发现层；载荷含口令）"],
  ["device_unpair", "桌面专属：**逐台解除**（删掉那一台在本机名单里的那一行 ＋ 把它的卡从正在跑的窗口里摘掉）。Web 无本机窗口、也不配对 ⇒ 无对象 ✓"],
  ["device_pair_import", "桌面专属：采纳另一端给来的设备直连载荷（Web 无发现层/窗口；比对码核对在桌面侧才有意义）"],
  // ⭐ U1（2026-11-12，owner 拍 D1=A/D2=A/D3=A）：**邀请式配对**四条 —— 桌面专属。
  //   理由与上面设备直连那两条同源：Web 没有发现层/窗口；邀请里含窗口口令 ⇒
  //   在浏览器里存/传它 = 凭空多一个秘密落点（⛔ 不实现比"假装能"安全）。
  //   另：⚠️ D2=A（默认免人工核对）是**显式口径变更**，见契约
  //   `docs/plans/2026-11-12-u1-invite-pairing-contract.md` §7 —— 邀请路径的"核对"由
  //   128 bit 一次性凭证 + 10 分钟 + 可撤销承担；⛔ 不是悄悄放开比对码那条老路。
  ["invite_export", "桌面专属：生成邀请（复用设备直连载荷 ＋ 有效期/一次性/签名；Web 无发现层，载荷含窗口口令）"],
  ["invite_import", "桌面专属：用邀请接入（复用设备直连的采纳写路径；Web 无本机窗口）"],
  ["invite_list", "桌面专属：列出本机发出的邀请台账（meta.db；Web 没有本机配对台账）"],
  ["invite_revoke", "桌面专属：撤销一段没用掉的邀请（Web 没有本机台账/窗口）"],
  // ⭐ 2026-11-06（A+B）：更新安装前清场 —— 结束外部 AI 客户端拉起的 `shuyonote-mcp.exe`。
  //   它占用的是**安装目录里的本机可执行文件**，浏览器里没有这个对象，也没有"更新安装器"这件事
  //   ⇒ Web 侧无对象（Web 版根本没有这个桥）。
  ["mcp_kill_bridge_processes", "桌面专属：更新安装前结束外部客户端拉起的 MCP 桥（Web 没有本机安装目录/桥进程）"],
  // ① 存量迁移（2026-09-24）：★ owner 第三轮拍板后**整条删掉** —— `migrate_legacy_space_encryption`
  // 与 `rotate_legacy_space_to_random_key`（含命令、契约、界面按钮、判据）一起没了：它们的对象是
  // "应用级加密留下的旧钥匙"，而那套（含解锁/读老库的兜底）已按拍板删净。⇒ 这里也不再登记。
]);

const missingWeb = [...rustCommands]
  .filter((c) => !webCommands.has(c) && !DESKTOP_ONLY_COMMANDS.has(c))
  .sort();
const missingContract = [...rustCommands].filter((c) => !contractCommands.has(c)).sort();

// 4. 反向：CommandMap 声明了、但桌面 Rust 没注册的命令。
//    这些在桌面点下去必然抛「command … not found」，而 web 平台往往有 stub ——
//    于是只有桌面用户会撞上，而且只有点到那条命令时才会。所以要么补 Rust 命令，
//    要么把它登记成**web 专属**（列在这里 = 明确承认"桌面没有这条命令"，
//    调用点必须自己按平台收口，例如 `when: () => !isDesktopPlatform()`）。
const WEB_ONLY_COMMANDS = new Map([
  ["request_persistent_storage", "浏览器的 Storage API，桌面端没有对应概念（UI 按 supported 决定显不显示）"],
  ["export_wiki", "静态 HTML wiki 导出目前只在 web 平台实现（桌面端命令面板按平台隐藏它）"],
  // 冲刺 S9（2026-09-23，第 41 轮撤登记）：`claim_page_lineage` **两侧都接了** ——
  // 桌面侧 `sync::claim_page_lineage`（reqwest 发同一端点 `{server}/lineage-claim`）、
  // Web 侧 `platform/web.ts` 那一支；两侧同一张状态码表（**403 ⇒ `unavailable`**，第 42 轮改：
  // 403 是"你不是这个空间的成员"，`denied` 只由 200 ＋ `granted:false` 表达）。
  // ⇒ 它**不再**是 web 专属，撤销登记正是"两侧同行为"这件事的判据。
]);
const missingRust = [...contractCommands]
  .filter((c) => !rustCommands.has(c) && !WEB_ONLY_COMMANDS.has(c))
  .sort();

// 4. 参数键大小写：Tauri 2 只接受 camelCase 参数键（运行时映射到 Rust 的
//    snake_case 形参）。传 `server_url` 会在**运行时**报「missing required key
//    serverUrl」——TS 查不出来，因为 CommandMap 与调用点可以「一起错」。
//    这里对 CommandMap 的**顶层**参数键做静态校验。
//    例外：`args: { args: {...} }` 是「整个结构体作为一个参数」的形式，顶层键仍是
//    `args`，内层字段由 serde 反序列化，snake_case 是对的，故只看第一层。
//    注意：不能用「非分号」正则去截 args 值——参数之间本来就用 `;` 分隔；这里按
//    花括号配平取值，再逐字符统计深度找顶层键。
function balancedBlock(text, start) {
  if (text[start] !== "{") return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

const badArgKeys = [];
for (const line of cmTs.split("\n")) {
  const head = /^\s{2}([a-z_0-9]+):\s*\{\s*args:\s*/.exec(line);
  if (!head) continue;
  const block = balancedBlock(line, head[0].length);
  if (!block) continue; // args: undefined / 非对象形参
  let depth = 0;
  for (let i = 0; i < block.length; i++) {
    const ch = block[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (depth === 1) {
      const key = /^([A-Za-z_][A-Za-z_0-9]*)\??\s*:/.exec(block.slice(i));
      if (key) {
        if (key[1].includes("_")) badArgKeys.push(`${head[1]} → ${key[1]}`);
        i += key[0].length - 1;
      }
    }
  }
}

let failed = false;
if (badArgKeys.length) {
  failed = true;
  console.error(`CommandMap 有 ${badArgKeys.length} 个 snake_case 顶层参数键（Tauri 2 只认 camelCase，会在运行时报 missing required key）：`);
  for (const c of badArgKeys) console.error("  - " + c);
}
if (missingWeb.length) {
  failed = true;
  console.error(`Web 平台缺失 ${missingWeb.length} 个桌面命令（前端调用会抛「未实现命令」）：`);
  for (const c of missingWeb) console.error("  - " + c);
}
if (missingContract.length) {
  failed = true;
  console.error(`CommandMap 契约层缺少 ${missingContract.length} 个桌面命令（新命令须同步到 commands.ts，否则 api.ts 调用无编译期校验）：`);
  for (const c of missingContract) console.error("  - " + c);
}
if (missingRust.length) {
  failed = true;
  console.error(`CommandMap 有 ${missingRust.length} 个命令桌面 Rust 没注册（桌面调用会抛 command not found）：`);
  for (const c of missingRust) console.error("  - " + c);
  console.error("  若它本来就是 web 专属，请登记进本脚本的 WEB_ONLY_COMMANDS 并说明理由。");
}
if (failed) process.exit(1);
console.log(
  `命令覆盖完整：Rust ${rustCommands.size} 个命令，web.ts 全部实现（web 共 ${webCommands.size} 个），` +
    `CommandMap 契约全覆盖（${contractCommands.size} 个，其中 web 专属 ${WEB_ONLY_COMMANDS.size} 个），参数键均为 camelCase。`,
);
