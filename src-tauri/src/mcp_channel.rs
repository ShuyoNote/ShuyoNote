//! `mcp_channel.rs` —— MCP **宿主面那半**「本机通道」：**方向 ②（桥 → App，App 当服务端）** ✓
//!
//! 判据：`scripts/check-mcp-host-channel.mjs`（五条：默认关／只绑回环／token 从文件读／
//! `Origin`·`Host` **恰好回环**／必须走唯一入口 ✓）。裁定与执行顺序见
//! `_workspace/notes/2026-10-01-task5-host-face-plan-windows.md` §8 ✓。
//!
//! ## 这套东西的形状（都是**契约**，不是随手定的 ✓）
//! * **默认关** ✓：`MCP_CHANNEL_ENABLED = false` ＋ 只在 `SHUYONOTE_MCP_SWITCH=on` 时才起监听 ✓。
//!   "默认开着、只是别人不知道"不算默认关 ✗。
//! * **只绑回环** ✓：`127.0.0.1:0`（临时端口 ✓）—— 同网段任何设备都连不上 ✓。
//! * **per-session token 从文件读** ✓：`SHUYONOTE_MCP_TOKEN_FILE` 指向一个 0600 文件 ✓，
//!   第 1 行＝本次会话令牌 ✓；第 2 行（可选）＝逗号分隔的**被授予权限** ✓（不写 ⇒ 空 ⇒ 能力调用会被
//!   唯一鉴权点按 `permission_denied` 拒 ✓ —— 默认取最窄，不是最宽 ✓）。
//! * **`Origin`／`Host` 必须恰好回环** ✓ —— **不许前缀匹配** ✗：本仓真栽过
//!   「CORS 前缀匹配放过 `http://127.0.0.1.evil.com`」（`docs/SECURITY.md` 低危项逐字 ✓）。
//! * **端口公布**：生效后把实际端口写进 `SHUYONOTE_MCP_PORT_FILE`（缺省＝令牌文件同目录的
//!   `mcp-channel.port` ✓）—— 桥（客户端那侧）照它连 ✓；写成文件而不是 stdout/stderr ✓，
//!   因为 App 与桥之间**没有** stdio 关系 ✓。
//! * **唯一入口** ✓：收到请求只调 `mcp_host::handle_external_call` ✓；
//!   本模块**不判权限、不开库、不写审计** ✓（那些都只有一处 ✓）。
//!
//! ## 本模块**不做**什么（照实 ✓）
//! * 不是通用 HTTP 服务器 ✗：只认 `POST /call` ＋ `Content-Length` ＋ 关连接 ✓（够本机一跳用 ✓）。
//! * 不做 TLS ✗（只绑回环 ⇒ 出不了本机 ✓）。
//! * 不动 TLS/会话层之外的任何状态 ✓（每次调用都当**新的一次外部调用** ✓，会话号由令牌派生 ✓）。

use std::io::{BufRead, BufReader, Read, Write};
use std::net::{Ipv4Addr, SocketAddr, TcpListener, TcpStream};
use std::time::Duration;

/// ⚠️ **默认关** ✓ —— 判据 `check-mcp-host-channel` 的第①条就钉这个声明与它的初值 ✓。
pub const MCP_CHANNEL_ENABLED: bool = false;

const SWITCH_ENV: &str = "SHUYONOTE_MCP_SWITCH";
const TOKEN_FILE_ENV: &str = "SHUYONOTE_MCP_TOKEN_FILE";
const PORT_FILE_ENV: &str = "SHUYONOTE_MCP_PORT_FILE";
/// ⭐ 2026-10-18：显式指定桥路径（`SHUYONOTE_MCP_BRIDGE=<index.mjs 绝对路径>`）——
/// 面板自动填 `args` 时优先用它；给了但文件不存在 ⇒ **忽略**（⛔ 不把坏路径填给用户 ✗）。
const BRIDGE_ENV: &str = "SHUYONOTE_MCP_BRIDGE";
/// 只绑回环 ✓（判据第②条同时禁止 `0.0.0.0` 与 `Ipv4Addr::UNSPECIFIED` ✓）。
const LOOPBACK: &str = "127.0.0.1";
const MAX_REQUEST_BYTES: usize = 64 * 1024;
const READ_TIMEOUT: Duration = Duration::from_secs(10);

/// 本次会话的通道配置（**只在开关打开且令牌可读时**才存在 ✓）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChannelConfig {
    /// 会话令牌（**不进审计** ✓ —— 审计里用的是由它派生的会话号 ✓）
    pub token: String,
    /// 这次会话**被授予**的权限 ✓（空 ⇒ 默认最窄 ✓）
    pub granted: Vec<String>,
    /// 端口公布文件 ✓
    pub port_file: String,
    /// 由令牌派生的会话号（进审计 `source = external:<它>` ✓，**不含令牌本身** ✓）
    pub session_id: String,
}

/// 由令牌派生一个**短会话号** ✓（FNV-1a ⇒ 稳定、不可逆、够短 ✓）。
///
/// 为什么不直接用令牌当会话号 ✗：审计环是给**人看**的（"谁读过我的库" ✓），
/// 把令牌原文写进去等于把secret 落进审计 ✓ —— 那正是本仓禁止的形状 ✓。
pub fn session_id_of(token: &str) -> String {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for b in token.as_bytes() {
        h ^= *b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("mcp-{:08x}", (h & 0xffff_ffff) as u32)
}

/// 解析令牌文件：第 1 行＝令牌 ✓；第 2 行（可选）＝逗号分隔的权限 ✓。
pub fn parse_token_file(text: &str) -> Option<(String, Vec<String>)> {
    let mut lines = text.lines();
    let token = lines.next().unwrap_or("").trim().to_string();
    if token.is_empty() {
        return None;
    }
    let granted = lines
        .next()
        .unwrap_or("")
        .split(',')
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .collect();
    Some((token, granted))
}

/// `Origin` 必须**恰好**是回环 http 源 ✓ —— `http://127.0.0.1[:port]` ／ `http://localhost[:port]` ✓。
///
/// ⚠️ 刻意**不用**前缀匹配 ✗：`http://127.0.0.1.evil.com` 前缀一样、却**不是**回环 ✓（本仓真栽过 ✓）。
pub fn origin_ok(origin: Option<&str>) -> bool {
    let Some(o) = origin else { return true }; // 原生客户端（桥）可能不发 `Origin` ✓（但 `Host` 仍要核 ✓）
    if o.is_empty() {
        return true;
    }
    let Some(rest) = o.strip_prefix("http://") else {
        return false;
    };
    loopback_host_port_ok(rest)
}

/// `Host` 必须是回环（防 DNS rebinding ✓）：`127.0.0.1[:port]` ／ `localhost[:port]` ✓。
pub fn host_ok(host: Option<&str>) -> bool {
    match host {
        Some(h) if !h.is_empty() => loopback_host_port_ok(h),
        _ => false, // Host 缺失 ⇒ 拒 ✓（这是与 Origin 不同的地方：Origin 可缺、Host 不可缺 ✓）
    }
}

/// `host[:port]` 恰好是回环吗 ✓（**逐字符**比主机名，绝不用前缀 ✓）。
fn loopback_host_port_ok(hostport: &str) -> bool {
    let (host, port) = match hostport.rsplit_once(':') {
        Some((h, p)) => (h, Some(p)),
        None => (hostport, None),
    };
    let host_exact = host == LOOPBACK || host == "localhost";
    if !host_exact {
        return false;
    }
    match port {
        None => true,
        Some(p) => !p.is_empty() && p.chars().all(|c| c.is_ascii_digit()),
    }
}

/// `Authorization: Bearer <token>` 恰好等于本次会话令牌吗 ✓（定长比较 ⇒ 不做提前返回 ✓）。
pub fn bearer_ok(auth: Option<&str>, token: &str) -> bool {
    let Some(a) = auth else { return false };
    let Some(got) = a.strip_prefix("Bearer ") else {
        return false;
    };
    let (a, b) = (got.as_bytes(), token.as_bytes());
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for i in 0..a.len() {
        diff |= a[i] ^ b[i];
    }
    diff == 0
}

/// 从环境变量解析配置 ✓（**默认关** ⇒ 没显式打开就返回 `None` ✓）。
/// ⚠️ **目前没有调用方**（2026-10-06 M1 收口：启动与设置面板都改走 `is_enabled()` / `set_enabled()` ✓）——
///    但它仍是**环境变量那条路**的读取器（判据 `check-mcp-host-channel` ③ 要的「token 从文件读」就落在它里面 ✓），
///    删掉会让"env 优先"这条口径**无处可查** ✗ ⇒ 挂一张**带日期的收据**（`check-dead-code-receipts.mjs` 的口径 ✓）。
///    **删除条件**：`SHUYONOTE_MCP_*` 三个环境变量整体退役之后（桥改用配置片段里的文件路径 ⇒ 不再需要 env ✓）。
#[allow(dead_code)]
pub fn resolve_config() -> Option<ChannelConfig> {
    if !MCP_CHANNEL_ENABLED && std::env::var(SWITCH_ENV).ok().as_deref() != Some("on") {
        return None;
    }
    let token_file = std::env::var(TOKEN_FILE_ENV).ok()?;
    let text = std::fs::read_to_string(&token_file).ok()?;
    let (token, granted) = parse_token_file(&text)?;
    let port_file = std::env::var(PORT_FILE_ENV).ok().unwrap_or_else(|| {
        let dir = std::path::Path::new(&token_file)
            .parent()
            .map(|p| p.to_path_buf())
            .unwrap_or_default();
        dir.join("mcp-channel.port").to_string_lossy().to_string()
    });
    Some(ChannelConfig {
        session_id: session_id_of(&token),
        token,
        granted,
        port_file,
    })
}

/// 把端口写进**公布文件**；失败时**出声**（返回 Err，并且已经 eprintln）。
///
/// 为什么单独成函数（2026-11-30 真机）：原来的 `let _ = std::fs::write(...)` 静默吞掉错误，
/// 结果"日志说已写、桥读不到" —— 外部 agent 连不上，却没有任何线索。判据钉住失败路径。
pub fn publish_port(port_file: &str, port: u16) -> Result<(), String> {
    std::fs::write(port_file, port.to_string()).map_err(|e| {
        let msg = format!(
            "[mcp] 端口公布文件写不进去（{port_file}）：{e} —— 桥会读不到端口、外部 agent 连不上（通道本身仍在跑）"
        );
        eprintln!("{msg}");
        msg
    })
}
/// 一次请求的判定与执行 ✓（**纯函数形态**：给定配置 ＋ 请求头 ＋ 请求体 ⇒ 状态码 ＋ 响应体 ✓）。
pub fn handle_request(
    cfg: &ChannelConfig,
    origin: Option<&str>,
    host: Option<&str>,
    auth: Option<&str>,
    body: &str,
) -> (u16, String) {
    if !host_ok(host) {
        return (403, json_err("bad_host"));
    }
    if !origin_ok(origin) {
        return (403, json_err("bad_origin"));
    }
    if !bearer_ok(auth, &cfg.token) {
        return (401, json_err("bad_token"));
    }
    let v: serde_json::Value = match serde_json::from_str(body) {
        Ok(v) => v,
        Err(_) => return (400, json_err("bad_args")),
    };
    let Some(method) = v.get("method").and_then(|m| m.as_str()) else {
        return (400, json_err("bad_args"));
    };
    let args = v
        .get("args")
        .cloned()
        .unwrap_or_else(|| serde_json::json!({}));
    let args_json = args.to_string();
    // ⭐ 2026-10-06（M1 收口：把桥接上）：`__tools_list` 是**清单**，不是一次能力调用 ✓ ——
    //    它没有副作用、不碰任何空间/权限 ⇒ **不进** `dispatch_capability` ✓
    //    （那位的语义是"调一次能力" ✗，不是"给我工具表"）。清单**原样**吐生成物
    //    （`mcp_host::tools_list_json(allow_write())` ⇒ `include_str!` 编译期内嵌 ✓）⇒ 与 JS 侧/注册表
    //    **同一份** ✓，⛔ 不在此另抄 ✗。桥把它翻成 MCP 的 `tools/list` 结果 ✓。
    if method == "__tools_list" {
        // ⭐ M2（Task W2）：写面**只在免确认开关开着时**才拼上去 ✓ —— 关着时外部 agent 连"看都看不到"写工具 ✓
        //    （⛔ 不是"看得到但一调就拒" ✗：面里出现用不了的东西，M1 已经在 `coverage.report` 上踩过一次 ✓）。
        return (
            200,
            format!(
                "{{\"ok\":true,\"result\":{}}}",
                crate::mcp_host::tools_list_json(has_write_grant(&cfg.granted))
            ),
        );
    }
    match crate::mcp_host::handle_external_call(&cfg.session_id, &cfg.granted, method, &args_json) {
        Ok(result) => (200, format!("{{\"ok\":true,\"result\":{}}}", result)),
        Err(e) => (
            403,
            format!(
                "{{\"ok\":false,\"error\":{}}}",
                serde_json::Value::String(e)
            ),
        ),
    }
}

fn json_err(code: &str) -> String {
    format!(
        "{{\"ok\":false,\"error\":{}}}",
        serde_json::Value::String(code.to_string())
    )
}

/// 起服务（**开关关着就什么都不做** ✓）。返回实际绑定地址（给测试与日志用 ✓）。
// ⚠️ 旧的 `start_if_enabled`（阻塞式 accept ＋ 只认 env）已在 2026-10-06 被下面那份**能停、且认配置文件**的实现取代 ✓ —— 不并存两份 ✗。

/// 读一条请求 ⇒ 判定 ⇒ 回应 ⇒ 关连接 ✓（本机一跳，不做 keep-alive ✓）。
fn serve_one(mut stream: TcpStream, cfg: &ChannelConfig) -> std::io::Result<()> {
    stream.set_read_timeout(Some(READ_TIMEOUT))?;
    stream.set_write_timeout(Some(READ_TIMEOUT))?;
    let mut reader = BufReader::new(stream.try_clone()?);
    let mut line = String::new();
    if reader.read_line(&mut line)? == 0 {
        return Ok(());
    }
    let method_path = line.trim_end().to_string();
    let mut origin = None;
    let mut host = None;
    let mut auth = None;
    let mut len: usize = 0;
    loop {
        let mut h = String::new();
        if reader.read_line(&mut h)? == 0 {
            break;
        }
        let h = h.trim_end();
        if h.is_empty() {
            break;
        }
        if let Some((k, v)) = h.split_once(':') {
            let (k, v) = (k.trim().to_ascii_lowercase(), v.trim().to_string());
            match k.as_str() {
                "origin" => origin = Some(v),
                "host" => host = Some(v),
                "authorization" => auth = Some(v),
                "content-length" => len = v.parse().unwrap_or(0),
                _ => {}
            }
        }
    }
    if len > MAX_REQUEST_BYTES {
        return respond(&mut stream, 413, &json_err("too_large"));
    }
    let mut body = vec![0u8; len];
    if len > 0 {
        reader.read_exact(&mut body)?;
    }
    let body = String::from_utf8_lossy(&body).to_string();

    if !method_path.starts_with("POST /call") {
        return respond(&mut stream, 404, &json_err("not_found"));
    }
    // ⭐ 2026-10-06（M1 收口）：**每个请求先看一次"现在开不开"** ✓ —— 面板上关掉开关要**立即失效**，
    //    不能等进程重启 ✗（工单 Task 6："关闭 ⇒ 已发 token 立即作废" ✓）。
    if !is_enabled() {
        return respond(&mut stream, 403, &json_err("disabled"));
    }
    let (code, out) = handle_request(
        cfg,
        origin.as_deref(),
        host.as_deref(),
        auth.as_deref(),
        &body,
    );
    respond(&mut stream, code, &out)
}

fn respond(stream: &mut TcpStream, code: u16, body: &str) -> std::io::Result<()> {
    let reason = match code {
        200 => "OK",
        400 => "Bad Request",
        401 => "Unauthorized",
        403 => "Forbidden",
        404 => "Not Found",
        413 => "Payload Too Large",
        _ => "Error",
    };
    let msg = format!(
        "HTTP/1.1 {code} {reason}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
    stream.write_all(msg.as_bytes())?;
    stream.flush()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cfg() -> ChannelConfig {
        ChannelConfig {
            token: "tok-abc".to_string(),
            granted: vec!["read:pages".to_string()],
            port_file: "unused".to_string(),
            session_id: session_id_of("tok-abc"),
        }
    }

    #[test]
    /// ⭐ **2026-10-08（R147）**：授权写那一档 —— **加上／收回／不拿写换读／幂等** ✓。
    ///
    /// 变异：把 `granted_after_write_grant` 里那句 `out.push(w)` 去掉 ⇒ 前半**必红** ✓
    /// （而它正是"空开关"的真因：清单里永远没有 `write:pages` ⇒ 写能力永远被拒 ✗）。
    #[test]
    /// ⭐ **R152**：档位 ⇒ `(enabled, granted, allow_write)` 的**表驱动**判据 ✓。
    ///
    /// 变异：让「可写（每次确认）」把 `allow_write` 置真 ⇒ **本表必红** ✓（那就是"没问就写" ✗）。
    #[test]
    fn the_five_levels_map_to_exactly_three_fields() {
        let reads = default_read_scopes();
        let writes = default_write_scopes();
        let with_write = {
            let mut v = reads.clone();
            v.extend(writes.iter().cloned());
            v
        };
        let with_all = {
            let mut v = reads.clone();
            v.push(READ_ALL_SCOPE.to_string());
            v
        };
        let table = [
            (McpLevel::Off, false, reads.clone(), false),
            (McpLevel::Read, true, reads.clone(), false),
            (McpLevel::ReadAll, true, with_all.clone(), false),
            (McpLevel::WriteConfirm, true, with_write.clone(), false),
            (McpLevel::WriteAuto, true, with_write.clone(), true),
            // ⭐ P1/甲：写全部空间 = 写 scope 全家 ＋ write:all-spaces ＋ read:all-spaces（owner 甲拍板后）；
            (
                McpLevel::WriteAll,
                true,
                {
                    let mut v = reads.clone();
                    v.push(READ_ALL_SCOPE.to_string());
                    v.extend(writes.iter().cloned());
                    v.push("write:all-spaces".to_string());
                    v
                },
                true,
            ),
        ];
        for (level, en, gr, aw) in table {
            let (e, g, a) = level_to_config(level, &[]);
            assert_eq!(e, en, "enabled 不对：{level:?}");
            assert_eq!(g, gr, "granted 不对：{level:?}");
            assert_eq!(
                a, aw,
                "allow_write 不对：{level:?} ⛔ 可写待确认档绝不许置真 ✗"
            );
        }
        let (_, g, _) = level_to_config(
            McpLevel::WriteAuto,
            &["read:pages".into(), "delete:everything".into()],
        );
        assert!(
            !g.iter().any(|s| s == "delete:everything"),
            "授权面不许被放大 ✗"
        );
        assert_eq!(
            g.len(),
            default_read_scopes().len() + default_write_scopes().len(),
            "只该是**默认读 scope 全家** ＋ **写 scope 全家**（write:pages/files/properties/tags ✓ —— 2026-11-07 起不再只给 write:pages）"
        );
        // ⭐ 跨空间只读：给了就只在 ReadAll 那一档；换到别的读档必须**收回**（⛔ 不靠"以前给过"留着 ✗）
        let (_, g_all, _) = level_to_config(McpLevel::Read, &with_all);
        assert!(
            !g_all.iter().any(|s| s == READ_ALL_SCOPE),
            "换回「只读」必须收回 read:all-spaces"
        );
        let (_, g_w, _) = level_to_config(McpLevel::WriteAuto, &with_all);
        assert!(
            !g_w.iter().any(|s| s == READ_ALL_SCOPE),
            "可写档不许顺带保留跨空间读（它不在那一档的授权面里）"
        );
        assert_eq!(level_of(false, &with_write, true), McpLevel::Off);
        assert_eq!(level_of(true, &reads, false), McpLevel::Read);
        assert_eq!(level_of(true, &with_all, false), McpLevel::ReadAll);
        assert_eq!(level_of(true, &with_write, false), McpLevel::WriteConfirm);
        assert_eq!(level_of(true, &with_write, true), McpLevel::WriteAuto);
        // ⭐ P1
        let mut with_write_all = with_write.clone();
        with_write_all.push("write:all-spaces".to_string());
        assert_eq!(level_of(true, &with_write_all, false), McpLevel::WriteAll);
        let (_, g_wa, aw) = level_to_config(McpLevel::WriteAll, &[]);
        assert!(g_wa.iter().any(|s| s == "write:all-spaces"));
        assert!(g_wa.iter().any(|s| s == WRITE_SCOPE));
        assert!(
            g_wa.iter().any(|s| s == READ_ALL_SCOPE),
            "v2：写全部空间同时能读全部空间（owner 甲）"
        );
        assert!(aw, "可写（全部空间）免确认");
        let (_, g_other, _) = level_to_config(McpLevel::WriteAuto, &with_write_all);
        assert!(
            !g_other.iter().any(|s| s == "write:all-spaces"),
            "别的档必须收回 write:all-spaces"
        );
    }

    /// ⭐ **R152 接线**：换档必须**换令牌**（R147 的教训 ✓）＋ 命令进 `lib.rs` ✓。
    /// 变异：删掉 `write_new_token(&cfg.granted)` 那句 ⇒ **本半必红** ✓。
    #[test]
    /// ⭐ **R152 判据（端到端验出来的真缺陷 ✓）**：`tools/list` 那条路必须按**权限**过滤 ✓
    /// （`has_write_grant()` ✓），**不许**按 `allow_write()` ✗ —— 后者是"要不要人确认" ✓。
    /// 变异：把那处换回 `allow_write()` ⇒ **本半必红** ✓（「可写（每次确认）」档写工具会被误藏 ✓）。
    #[test]
    fn the_tool_list_follows_the_write_grant_not_the_confirm_policy() {
        let src = include_str!("mcp_channel.rs");
        // ⚠️ 只找**代码行** ✓ —— 头注里也写着 `tools_list_json(allow_write())` 那句（当反例引文 ✓），
        //   第一版没跳注释 ⇒ 判据自己对着注释报红 ✗（我实测栽过一次 ✓）。
        let line = src
            .lines()
            .find(|l| l.contains("tools_list_json(") && !l.trim_start().starts_with("//"))
            .expect("那行改了就要同步改这里 ✓");
        assert!(
            line.contains("has_write_grant(&cfg.granted)"),
            "工具清单必须跟**权限**走 ✓（现在这行是：{line}）—— 按 allow_write 过滤会把\"可写待确认\"档的写工具误藏 ✗"
        );
        assert!(
            !line.contains("allow_write()"),
            "⛔ 不许按 allow_write() 过滤清单 ✗（那是落库策略 ✓）"
        );
        // ⚠️ 也不许在这里 `resolve_config()` 重解析 ✗ —— app 进程没有那两个环境变量 ⇒ 它会回 None
        //    ⇒ `granted=[]` ⇒ 写工具被误藏 ✓（2026-10-08 真机实测抓到的就是这个 ✓）。
        assert!(
            !line.contains("resolve_config()"),
            "⛔ 清单要用这次请求自己的 cfg ✓，不许重解析 ✗"
        );
    }

    fn changing_the_level_reissues_the_token_and_is_wired() {
        let src = include_str!("mcp_channel.rs");
        let start = src
            .find("pub fn set_level(")
            .expect("函数名改了就要同步改这里 ✓");
        let body = &src[start..];
        let end = body.find("\npub fn ").unwrap_or(body.len());
        assert!(
            body[..end].contains("write_new_token(&cfg.granted)"),
            "换档必须**换令牌** ✓（只写配置 ⇒ 面板读的 granted 来自令牌文件 ⇒ 会「点了没反应」✗）"
        );
        let lib = include_str!("lib.rs");
        assert!(
            lib.contains("mcp_channel::mcp_set_level"),
            "命令必须在 lib.rs 注册 ✓"
        );
    }

    fn the_write_grant_adds_and_removes_exactly_the_write_scope() {
        // ⭐ B1a：读档的授权面 = `default_read_scopes()`（2026-10-29 起含 tags / properties /
        //   page.current 三条新读 scope）—— ⛔ 不再在测试里手抄三个字符串（会与实现漂）。
        // ⭐ 2026-11-07：写档的授权面 = **写 scope 全家**（不再只 write:pages）—— 真机实测
        //   files.delete / properties.set / tags.add 曾「列在面上、一调就 permission_denied」。
        let read_only = default_read_scopes();
        let on = granted_after_write_grant(&read_only, true);
        for w in default_write_scopes() {
            assert!(
                on.contains(&w),
                "授权后必须含写 scope {w} ✓（否则对应写工具一调就拒 ✗）"
            );
        }
        assert_eq!(
            on.len(),
            read_only.len() + default_write_scopes().len(),
            "只该多出写 scope 全家 ✓"
        );
        for s in &read_only {
            assert!(on.contains(s), "读 scope 不许被写挤掉 ✓：{s}");
        }
        let off = granted_after_write_grant(&on, false);
        for w in default_write_scopes() {
            assert!(!off.contains(&w), "收回后不许还有写 scope {w} ✓");
        }
        assert_eq!(off, read_only, "收回后应当**回到原样** ✓");
        // 旧配置文件可能没有 granted（空清单）⇒ 授权写也要把默认读 scope 补齐 ✓
        assert_eq!(
            granted_after_write_grant(&[], true).len(),
            default_read_scopes().len() + default_write_scopes().len(),
            "空清单 ⇒ 默认读全家 ＋ 写 scope 全家 ✓"
        );
        assert_eq!(
            granted_after_write_grant(&on, true),
            on,
            "重复授权不许重复加 ✓"
        );
    }

    /// ⭐ **2026-11-07（WorkBuddy 评估 + 真机复测）**：升级旧快照时，**已授权写**的要补齐写 scope 全家。
    ///
    /// 反例（修复前）：`{reads…, write:pages, write:all-spaces}` 起通道后仍是这份 ⇒
    /// `files.delete`/`tags.add`/`properties.set` 一调就 `permission_denied`，且重启不自愈。
    #[test]
    fn an_old_grant_snapshot_gets_all_write_scopes_only_if_it_already_had_write() {
        let mut old = default_read_scopes();
        old.push("read:all-spaces".into());
        old.push(WRITE_SCOPE.into());
        old.push(WRITE_ALL_SCOPE.into());
        let now = upgraded_granted(&old);
        for w in default_write_scopes() {
            assert!(now.contains(&w), "已授权写的旧快照必须补齐写 scope {w} ✓");
        }
        assert!(
            now.iter().any(|s| s == WRITE_ALL_SCOPE),
            "补写不许把 write:all-spaces 弄丢 ✓"
        );

        // ⛔ 只读档不放大：一个写 scope 都不许加
        let ro = upgraded_granted(&default_read_scopes());
        for w in default_write_scopes() {
            assert!(!ro.contains(&w), "⛔ 只读档不许凭空拿到写 scope {w} ✗");
        }
        assert_eq!(ro, default_read_scopes(), "只读档应原样返回 ✓");
    }

    /// ⭐ **B1a**：升级来的旧授权快照（只有三个读 scope）要能**补齐新读 scope**，
    /// 且⛔ 不顺手放大到 `read:all-spaces` / `write:pages`（那两条只由档位显式给 ✓）。
    #[test]
    fn an_old_grant_snapshot_gets_the_new_read_scopes_but_not_more() {
        let old = vec![
            "read:pages".to_string(),
            "read:files".to_string(),
            "read:backlinks".to_string(),
        ];
        let now = granted_with_default_reads(&old);
        for s in ["read:tags", "read:properties", "read:page.current"] {
            assert!(
                now.iter().any(|x| x == s),
                "旧快照必须补上 {s} ✓（否则 tags_list / properties_list / page_current 一调就拒 ✗）"
            );
        }
        for s in [READ_ALL_SCOPE, WRITE_ALL_SCOPE] {
            assert!(!now.iter().any(|x| x == s), "⛔ 补读不许顺手放大到 {s} ✗");
        }
        for w in default_write_scopes() {
            assert!(
                !now.iter().any(|x| x == &w),
                "⛔ 补读不许顺手放大到写 scope {w} ✗"
            );
        }
        assert_eq!(now.len(), default_read_scopes().len());
        // 已有项**原样在前**，缺的按 `default_read_scopes()` 的顺序追加（不是重新排序 ✓）
        let want = [
            "read:pages",
            "read:files",
            "read:backlinks",
            "read:tags",
            "read:properties",
            "read:page.current",
            // B1c：版本/回收站/只读导出
            "read:versions",
            "read:trash",
            "export:files",
        ];
        assert_eq!(
            now,
            want.iter().map(|s| s.to_string()).collect::<Vec<_>>(),
            "已有项原样在前、缺的按默认读顺序追加 ✓"
        );
        assert_eq!(granted_with_default_reads(&now), now, "补齐必须幂等 ✓");
    }

    /// ⭐ **R147 的接线那一半**（函数对 ≠ 被调用 ✗）：命令面必须**落盘 config** ＋ **换令牌**，且**注册进 `lib.rs`** ✓。
    ///
    /// 变异：删掉 `set_write_grant` 里那句 `write_file_config(&cfg)` ⇒ 本条**必红** ✓
    /// （只改令牌文件的话，禁用再启用会被 `cfg.granted` 覆盖回只读 ✗）。
    #[test]
    fn the_write_grant_is_wired_to_the_config_and_to_a_token_reissue() {
        let src = include_str!("mcp_channel.rs");
        let start = src
            .find("pub fn set_write_grant(")
            .expect("函数名改了就要同步改这里 ✓");
        let body = &src[start..];
        let end = body.find("\npub fn ").unwrap_or(body.len());
        let body = &body[..end];
        assert!(
            body.contains("write_file_config(&cfg)"),
            "授权必须**落盘** `config.json.granted` ✓（否则禁用再启用就被覆盖回只读 ✗）"
        );
        // ⚠️ 这里**必须**断 `write_new_token`，⛔ 不是 `set_enabled(true)` ✗ ——
        //   我第一版钉的正是后者，而它在"已经开着"时是**空操作** ⇒ **判据把 bug 也一起钉住了** ✗
        //   （2026-10-08 现场：owner 点了没反应，而这条判据当时是**绿的** ✓ ⇒ 绿得毫无意义 ✓）。
        assert!(
            body.contains("write_new_token(&cfg.granted)"),
            "开着时必须**显式换令牌** ✓（`set_enabled(true)` 只换「关→开」那一次跃迁 ⇒ 已开着时是空操作 ✗）"
        );
        let lib = include_str!("lib.rs");
        assert!(
            lib.contains("mcp_channel::mcp_set_write_grant"),
            "命令必须在 `lib.rs` 注册 ✓（否则面板点不到 ✓）"
        );
    }

    fn default_is_off_and_only_env_on_opens_it() {
        assert!(!MCP_CHANNEL_ENABLED, "默认必须是关的 ✓（判据①）");
    }

    /// ⚠️ 前缀陷阱：`127.0.0.1.evil.com` 与 `127.0.0.10` **都不是**回环 ✓。
    #[test]
    fn origin_and_host_must_be_exactly_loopback() {
        assert!(origin_ok(Some("http://127.0.0.1")));
        assert!(origin_ok(Some("http://127.0.0.1:5173")));
        assert!(origin_ok(Some("http://localhost:8080")));
        assert!(origin_ok(None), "原生客户端可不发 Origin ✓");
        assert!(
            !origin_ok(Some("http://127.0.0.1.evil.com")),
            "前缀一样但不是回环 ✗"
        );
        assert!(!origin_ok(Some("http://127.0.0.10")));
        assert!(
            !origin_ok(Some("https://127.0.0.1")),
            "只认 http（本机一跳 ✓）"
        );
        assert!(!origin_ok(Some("http://evil.com")));

        assert!(host_ok(Some("127.0.0.1")));
        assert!(host_ok(Some("127.0.0.1:9000")));
        assert!(host_ok(Some("localhost:9000")));
        assert!(
            !host_ok(Some("127.0.0.1.evil.com")),
            "DNS rebinding 那一类 ✗"
        );
        assert!(!host_ok(Some("127.0.0.10:9000")));
        assert!(!host_ok(None), "Host 缺失必须拒 ✓");
        assert!(!host_ok(Some("")));
    }

    #[test]
    fn bearer_must_match_exactly() {
        assert!(bearer_ok(Some("Bearer tok-abc"), "tok-abc"));
        assert!(!bearer_ok(Some("Bearer tok-abd"), "tok-abc"));
        assert!(!bearer_ok(Some("Bearer tok-abc "), "tok-abc"));
        assert!(!bearer_ok(Some("tok-abc"), "tok-abc"), "少了 Bearer 前缀 ✗");
        assert!(!bearer_ok(None, "tok-abc"));
    }

    #[test]
    fn token_file_parsing_and_session_id_stability() {
        let (t, g) = parse_token_file("tok-1\nread:pages, write:pages\n").expect("应能读出");
        assert_eq!(t, "tok-1");
        assert_eq!(g, vec!["read:pages".to_string(), "write:pages".to_string()]);
        let (t2, g2) = parse_token_file("tok-2\n").expect("只有令牌也合规 ✓");
        assert_eq!(t2, "tok-2");
        assert!(g2.is_empty(), "没写权限 ⇒ 空 ⇒ 默认最窄 ✓");
        assert!(parse_token_file("\n").is_none(), "空文件 ⇒ 没有令牌 ✓");
        assert_eq!(session_id_of("tok-1"), session_id_of("tok-1"));
        assert_ne!(session_id_of("tok-1"), session_id_of("tok-2"));
        assert!(
            !session_id_of("tok-1").contains("tok-1"),
            "会话号里不许出现令牌本身 ✓"
        );
    }

    #[test]
    fn request_gate_orders_host_origin_token_then_args() {
        let cfg = cfg();
        assert_eq!(
            handle_request(&cfg, None, None, Some("Bearer tok-abc"), "{}").0,
            403,
            "Host 必须在最前 ✓"
        );
        assert_eq!(
            handle_request(
                &cfg,
                Some("http://evil.com"),
                Some("127.0.0.1"),
                Some("Bearer tok-abc"),
                "{}"
            )
            .0,
            403
        );
        assert_eq!(
            handle_request(&cfg, None, Some("127.0.0.1"), Some("Bearer nope"), "{}").0,
            401
        );
        assert_eq!(
            handle_request(
                &cfg,
                None,
                Some("127.0.0.1"),
                Some("Bearer tok-abc"),
                "不是 JSON"
            )
            .0,
            400
        );
        assert_eq!(
            handle_request(
                &cfg,
                None,
                Some("127.0.0.1"),
                Some("Bearer tok-abc"),
                "{\"nope\":1}"
            )
            .0,
            400
        );
        // 三个都过 ⇒ 真的走到唯一入口 ✓（未知能力 ⇒ 唯一鉴权点给 unknown_capability ⇒ 403 ＋ 留痕 ✓）
        let (code, body) = handle_request(
            &cfg,
            None,
            Some("127.0.0.1"),
            Some("Bearer tok-abc"),
            "{\"method\":\"nope.nope\",\"args\":{}}",
        );
        assert_eq!(code, 403);
        assert!(
            body.contains("unknown_capability"),
            "错误码要原样透出 ✓：{body}"
        );
    }
}

// =====================================================================================
// M1 收口（2026-10-06）：**GUI 开关**那一半 —— 开关／令牌／端口落到**文件**，env 仍可覆盖 ✓
// =====================================================================================
// 为什么要有这一半：R89 拍的是「必须有开关 ＋ 可见状态」（§10⑤ 的建议 ✓，owner「同意你的建议」✓）
// —— 而打包后的 App 里**用户没法设环境变量** ✗，只有 env 一条路等于"对用户不可用" ✗。
//
// 口径（都是契约 ✓）：
//   * 配置目录 `<app data>/mcp/`：`config.json`（开关 ＋ 授权清单 ✓）／`token`（第 1 行令牌、
//     第 2 行逗号分隔授权 ⇒ **与 `parse_token_file` 同一格式** ✓）／`port`（写实际端口 ✓）；
//   * **默认关** ✓（文件不存在 ⇒ `enabled: false` ✓）；
//   * **env 优先** ✓（`SHUYONOTE_MCP_SWITCH` / `_TOKEN_FILE` / `_PORT_FILE` 照旧生效 ⇒
//     判据与开发不受影响 ✓，`check-mcp-host-channel` 的五条也不受影响 ✓）；
//   * **关掉 ⇒ 立即失效** ✓：每个请求先看一次「现在开不开」✓（关 ⇒ 403 `disabled` ✓）；
//     而**重新开**会**轮换令牌** ✓ ⇒ 旧令牌即使还在别人手里也用不了 ✓（工单 Task 6 那一格 ✓）。
//
// ⚠️ 本模块仍**不判权限、不开库、不写审计** ✓ —— 那三件仍在各自唯一的一处 ✓。
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};

pub const CONFIG_FILE: &str = "config.json";
pub const TOKEN_FILE_NAME: &str = "token";
pub const PORT_FILE_NAME: &str = "port";

/// 落盘的那份配置（`<app data>/mcp/config.json` ✓）。
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct FileConfig {
    pub enabled: bool,
    /// 开关打开时**默认授予**的权限（面板可改；空 ⇒ 最窄 ✓ —— 默认取窄不是取宽 ✓）。
    pub granted: Vec<String>,
    /// ⭐ M2（Task W2）：**免确认写**的显式开关 ✓ —— 默认 **false** ✓（R87 的原话是「可以开」，不是「默认开」✗）。
    /// ⚠️ `#[serde(default)]`：旧配置文件里没有这个键也要读得动 ✓（否则用户一升级就「开关整个读不出来」✗）。
    #[serde(default)]
    pub allow_write: bool,
}

impl Default for FileConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            // ⚠️ 默认只给**读**权限（M1 是只读接入 ✓）；写随 M2，且 R87 要求免确认写**必须留痕** ✓。
            // ⭐ B1a：不再手抄一份读清单 —— 与 `default_read_scopes()` **同源**（否则新增读能力时
            //   这里会静默漏掉，症状正是「新工具列在面上、一调就拒」）。
            granted: default_read_scopes(),
            // ⛔ 免确认写**默认关** ✓（R87：可以开，不是默认开 ✓）
            allow_write: false,
        }
    }
}

/// `<app data>/mcp/` —— 拿不到数据目录 ⇒ `None` ⇒ 开关那套整体不可用 ✓（不猜路径 ✓）。
pub fn mcp_dir() -> Option<PathBuf> {
    crate::db::app_data_dir_ref().map(|d| d.join("mcp"))
}

fn dir_file(name: &str) -> Option<PathBuf> {
    mcp_dir().map(|d| d.join(name))
}

/// 配置文件路径 ✓（GUI 面板要显示给用户看 ✓）。
pub fn config_path() -> Option<PathBuf> {
    dir_file(CONFIG_FILE)
}
/// 令牌文件路径 ✓（agent 的配置片段里要用它 ✓）。
pub fn token_path() -> Option<PathBuf> {
    dir_file(TOKEN_FILE_NAME)
}
/// 端口文件路径 ✓。
pub fn port_path() -> Option<PathBuf> {
    dir_file(PORT_FILE_NAME)
}

/// 读配置：**不存在／读不动／坏 JSON ⇒ 默认值**（＝默认关 ✓）—— 绝不因为配置文件坏了就"默认开" ✗。
pub fn read_file_config() -> FileConfig {
    let Some(p) = config_path() else {
        return FileConfig::default();
    };
    match std::fs::read_to_string(&p) {
        Ok(text) => serde_json::from_str::<FileConfig>(&text).unwrap_or_default(),
        Err(_) => FileConfig::default(),
    }
}

/// 写配置（会建目录 ✓）。
pub fn write_file_config(cfg: &FileConfig) -> Result<(), String> {
    let dir = mcp_dir().ok_or_else(|| "拿不到应用数据目录".to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| format!("建目录失败：{e}"))?;
    let p = config_path().ok_or_else(|| "拿不到配置路径".to_string())?;
    let text = serde_json::to_string_pretty(cfg).map_err(|e| format!("序列化失败：{e}"))?;
    std::fs::write(&p, text).map_err(|e| format!("写配置失败：{e}"))
}

/// 环境变量那一路（判据/开发 ✓）—— 给了 `SHUYONOTE_MCP_SWITCH=on` 就算开 ✓。
fn env_switch_on() -> bool {
    std::env::var(SWITCH_ENV).ok().as_deref() == Some("on")
}

/// **现在开不开**：env 优先 ✓，否则看配置文件 ✓（默认关 ✓）。
pub fn is_enabled() -> bool {
    env_switch_on() || read_file_config().enabled
}

/// **免确认写允不允许**（M2 · Task W2 ✓）：env `SHUYONOTE_MCP_ALLOW_WRITE=on` 优先 ✓（判据/开发要能测 ✓），
/// 否则看配置文件 ✓；**默认 false** ✓。
/// ⭐ **R152**：**这一枚令牌有没有写权限** ✓（`granted` 里含 `write:pages` ✓）。
///
/// ⚠️ **收的是"这次请求自己的" `granted`** ✓（`cfg.granted` ✓）—— ⛔ 不许在这里 `resolve_config()` 重解析 ✗：
/// 那个函数要求**进程环境变量**（`SHUYONOTE_MCP_TOKEN_FILE` 等 ✓），而 app 进程里没有 ⇒ 它回 `None`
/// ⇒ `granted=[]` ⇒ 写工具被误藏 ✓。**实测抓到的就是这个** ✗（临时探针逐字
///
/// ⚠️ 与 [`allow_write`] 是**两件事** ✗：`allow_write` 是**落库策略**（要不要人确认 ✓），
/// 这一条是**权限**（能不能写 ✓）。现场（2026-10-08 端到端验出的真缺陷）：「可写（每次确认）」档
/// 令牌里**有** `write:pages` ✓，而工具清单按 `allow_write` 过滤 ✗ ⇒ **两个写工具被误藏** ✓
/// ⇒ 那一档根本用不了（用户连工具都看不到，谈何"待确认"✗）。
/// 口径：**面 = 此刻真能调的能力** ✓ ⇒ 有写权限 ⇒ 列出来 ✓；要不要人确认由落库那一刻管 ✓。
pub fn has_write_grant(granted: &[String]) -> bool {
    granted.iter().any(|s| s == WRITE_SCOPE)
}

pub fn allow_write() -> bool {
    std::env::var("SHUYONOTE_MCP_ALLOW_WRITE").ok().as_deref() == Some("on")
        || read_file_config().allow_write
}

/// 改「免确认写」开关（写配置 ✓ ＋ 若正在监听 ⇒ **按新清单重启**，否则刚开的写面要等下次启动才出现 ✗）。
pub fn set_allow_write(on: bool) -> Result<McpStatus, String> {
    let mut cfg = read_file_config();
    cfg.allow_write = on;
    write_file_config(&cfg)?;
    if is_enabled() {
        // 重启监听 ⇒ 端口/令牌都会刷一遍 ✓（与开开关同一条路 ✓）
        return set_enabled(true);
    }
    Ok(status())
}

/// ⭐ **2026-10-08（R147）**：**写权限那一项** ✓ —— 两条写能力（`pages.create`／`blocks.append`）都要它 ✓
/// （`capabilities_gen.rs` 里两条都是 `permission: "write:pages"` ✓，scope ＝ `current-space` ✓）。
/// ⚠️ 在此之前**全仓没有任何地方把它加进 `granted`** ✗ ⇒ 面板那个「免确认写」开关是个**空开关** ✓
/// （打开也只影响"草稿要不要自动落库" ✓，而它前面那道**授权门从来没开过** ✗）。
pub(crate) const WRITE_SCOPE: &str = "write:pages";
/// ⭐ P1：可写（全部空间）档显式授予的写 scope（默认关；⛔ 不替代 read:all-spaces）。
pub(crate) const WRITE_ALL_SCOPE: &str = "write:all-spaces";

/// ⭐ **2026-11-07（真机事故：`files.delete` 一调就 `permission_denied`）**：写档要给的**全部**写 scope。
///
/// 之前「可写」只给 `write:pages` ⇒ `files.delete/move/rename/upload_to_page/detach`（要 `write:files`）、
/// `properties.set/unset`（要 `write:properties`）、`tags.add/remove`（要 `write:tags`）**全部列在工具面上、
/// 一调就被拒**（外部 AI 真机实测；工具清单里它们明明标着这些权限）。读档早年也踩过同一形状，已按
/// `default_read_scopes()` 收口 ⇒ 写档这里同样按「被写工具实际用到的 scope 全家」给。
pub(crate) const WRITE_SCOPES: &[&str] = &[
    "write:pages",
    "write:files",
    "write:properties",
    "write:tags",
];

/// 写档的默认写 scope 全家（顺序固定；用于档位映射与判据）。
pub(crate) fn default_write_scopes() -> Vec<String> {
    WRITE_SCOPES.iter().map(|s| s.to_string()).collect()
}

/// ⭐ **2026-10-18**：**跨空间只读**那一条 scope —— 只有面板的「只读（全部空间）」档会给它 ✓。
///
/// 为什么不是注册表里的 `permission`：注册表那条门禁要求"每条权限至少被一条能力用到"，
/// 而它是**同一批能力上的附加条件**（`pages.search` / `pages.list` 的 `spaceId` 参数），
/// 不是某条能力的门槛 ⇒ 放进注册表会成为"死权限" ✗。它是**令牌上的一个 scope** ✓：
/// 派发时按能力查 `read:pages`，参数要跨空间时再查这一条（`plugins::can_read_other_spaces` ✓）。
///
/// ⚠️ 默认**不给** ✓；插件 manifest **声明不了**它（不在注册表里）⇒ 插件面永远跨不了空间 ✓。
pub(crate) const READ_ALL_SCOPE: &str = "read:all-spaces";

/// 默认的**读** scope 全家 ✓ —— 「只读」及以上各档都会带上它们（只读是 M1 的边界 ✓）。
///
/// ⭐ **B1a（2026-10-29）加后三条**：只读档新增了 `tags_list` / `properties_list` / `page_current`
/// 三个工具，它们分别要 `read:tags` / `read:properties` / `read:page.current` ——
/// 不把这三个 scope 放进读档，工具就会**列在面上却一调就 `permission_denied`**
/// （「面 = 此刻真能调的能力」；M1 在 `coverage.report` 上踩过同形 ✗）。
/// ⭐ **B1c（2026-10-29）再加三条**：`versions_list` / `version_get`（`read:versions`）、
/// `trash_list`（`read:trash`）、导出/下载句柄（`export:files`）—— 它们同样**不写笔记**：
/// 句柄只会被 `blobs_fetch` 落进应用自己的 `exports/`，所以算只读档。
/// 全部都是注册表里的 low risk 权限、都限 `current-space` ⇒ 读档的语义面没被放大。
pub(crate) fn default_read_scopes() -> Vec<String> {
    vec![
        "read:pages".to_string(),
        "read:files".to_string(),
        "read:backlinks".to_string(),
        "read:tags".to_string(),
        "read:properties".to_string(),
        "read:page.current".to_string(),
        // B1c：版本快照 / 回收站清单 / 导出句柄（只读动作，见函数注释）
        "read:versions".to_string(),
        "read:trash".to_string(),
        "export:files".to_string(),
    ]
}

/// 把「默认读 scope 全家」补齐到一份授权清单上 —— **只补读** ✓。
///
/// 为什么要它（B1a）：读档的授权是**令牌/配置文件里的快照**；上一版写下的那份只有三个读
/// scope ⇒ 升级后新工具「列在面上、一调就拒」。起通道前补一次（并落盘），用户不必手动重选档位。
/// ⛔ **不补** `read:all-spaces` / `write:pages` —— 那两条仍只由档位显式给（见 [`level_to_config`]）。
/// 顺序：已有项原样保留，缺的按 [`default_read_scopes`] 的顺序追加（幂等 ✓）。
pub(crate) fn granted_with_default_reads(base: &[String]) -> Vec<String> {
    let mut out: Vec<String> = base.to_vec();
    for s in default_read_scopes() {
        if !out.contains(&s) {
            out.push(s);
        }
    }
    out
}

/// ⭐ **2026-11-07（WorkBuddy 评估 + 真机复测）**：升级旧授权快照（起通道前跑一次）。
///
/// ① 补默认读 scope 全家（B1a）；② **本来就已授权写**时补写 scope 全家 —— 2.1.10 之前「可写」只写
/// `write:pages`，用户升级后快照里仍没有 `write:files/tags/properties` ⇒ 9 个写工具一调就
/// `permission_denied`，且重启/重装都不自愈（只有手动重选档位才会重算）；③ 只读档**不放大**
/// （`has_write=false` 时一个写 scope 都不加）。
pub(crate) fn upgraded_granted(base: &[String]) -> Vec<String> {
    let mut g = granted_with_default_reads(base);
    let has_write = g.iter().any(|s| s == WRITE_SCOPE || s == WRITE_ALL_SCOPE);
    if has_write {
        for w in default_write_scopes() {
            if !g.contains(&w) {
                g.push(w);
            }
        }
    }
    g
}

/// ⭐ **纯函数**：把「授权写」这一档施加到一份权限清单上 ✓ ——
/// 拆出来是为了**判据测得了** ✓（`set_write_grant` 要碰真实配置与令牌文件 ⇒ 端到端只能由界面上那一下验 ✓）。
///
/// 三条口径（都承重 ✓）：
/// · **读三项永远保留** ✓（授权写不是"拿写换读"✗）；
/// · `on=true` ⇒ 确保含 `write:pages` ✓（已有不重复 ✓）；`on=false` ⇒ **移除**它 ✓（收回 ✓）；
/// · **清单里别的东西一律不动** ✓（将来加了别的 scope 也不会被这一档吃掉 ✓）。
pub(crate) fn granted_after_write_grant(base: &[String], on: bool) -> Vec<String> {
    // ⭐ B1a：读 scope 的补齐与「起通道前那次补齐」共用一处（`granted_with_default_reads` ✓）——
    //    否则"哪些读永远在"会有两份清单，必然漂。
    let mut out: Vec<String> = granted_with_default_reads(base);
    if on {
        for w in default_write_scopes() {
            if !out.contains(&w) {
                out.push(w);
            }
        }
    } else {
        out.retain(|s| !WRITE_SCOPES.contains(&s.as_str()));
    }
    out
}

/// ⭐ **2026-10-08（R147；owner 选的形态＝「面板加『授权写』入口」✓）**：把写权限**授给这枚令牌**／收回 ✓。
///
/// ## 为什么必须**落盘 `config.json.granted`**（而不只是换一枚令牌 ✓）
///
/// `set_enabled(true)` 铸令牌时读的是 `cfg.granted` ✓ ⇒ 只改令牌文件的话，**禁用再启用就被覆盖回只读** ✗ ——
/// 「空开关」的根正是**这一格没有任何写者** ✓（`write_new_token(&cfg.granted)` 只是沿用 ✓）。
///
/// ## 语义与面板一致 ✓
///
/// 授权 ⇒ 立刻**换一枚新令牌**（旧那枚随之作废 ✓ —— 与面板「换一枚 ⇒ 旧的立刻作废」同一口径 ✓），
/// 走的就是 `set_allow_write` 那条**重启监听**的路 ✓（端口/令牌都刷一遍 ✓）。
pub fn set_write_grant(on: bool) -> Result<McpStatus, String> {
    let mut cfg = read_file_config();
    cfg.granted = granted_after_write_grant(&cfg.granted, on);
    write_file_config(&cfg)?;
    if is_enabled() {
        // ⚠️⚠️ **必须显式换令牌** ✗ —— `set_enabled(true)` 只在「**关 → 开**」那个**跃迁**上换令牌 ✓
        //   （刻意如此：App 每次启动都换 ⇒ 用户粘给 agent 的配置每次重启就失效 ✗）⇒
        //   **已经开着的时候它是`空操作`** ✗。
        //
        // ## 现场（owner 2026-10-08，逐字）
        //
        // 点「授权写」之后：`config.json` 里**有了** `write:pages` ✓（＝上面那步落盘成功 ✓），
        // 而 `token` 文件**没被换** ✗（mtime 还是几小时前 ✓、第 2 行仍是 `read:pages,read:files,read:backlinks` ✗）
        // ⇒ 面板读的 `granted` 来自**令牌文件** ✓ ⇒ 开关**看起来"点不开"** ✗（点了没有任何变化 ✓）。
        // ⚠️ 而且此时监听面那份 `ChannelConfig.granted` 已经跟着 `set_enabled` 重建、**含**写权限 ✗
        // ⇒ 「面板说不给、实际已经能给」——**状态不一致** ✓，比"完全不给"更坏 ✓。
        write_new_token(&cfg.granted)?;
        // 再走一次 `set_enabled`：它会把监听面那份 `ChannelConfig` 用**新清单**重建 ✓（它自己不会再换令牌 ✓）。
        return set_enabled(true);
    }
    Ok(status())
}

/// ⭐ **2026-12-01（owner 拍：新装默认「只读（当前空间）」）**：**首启播种的核心**（可指定目录 ⇒ 判据可跑）。
///
/// 三条口径（缺一不可）：
/// ① **只在"从来没配置过"时播种** —— `config.json` **存在就返回 `false`**（老用户档位一个字不改）；
/// ② 播种出来的是 **read 档**：`enabled=true`、`allow_write=false`、`granted=default_read_scopes()`
///    （能看当前空间、不能写、不能跨空间）；
/// ③ 顺带写令牌（没有令牌通道起不来）；**令牌已存在不重写**（不废掉别的客户端配置）。
///
/// ⚠️ 与 `read_file_config()` 的"坏配置回落默认关"**不冲突**：那条管"文件坏了"，这条管"文件不在"。
/// ⛔ 不改 `FileConfig::default()`（默认值必须保持关，否则坏 JSON 会变成"默认开"）。
fn seed_into(dir: &std::path::Path) -> Result<bool, String> {
    let cfg_path = dir.join(CONFIG_FILE);
    if cfg_path.exists() {
        return Ok(false);
    }
    std::fs::create_dir_all(dir).map_err(|e| format!("建目录失败：{e}"))?;
    let granted = default_read_scopes();
    let cfg = FileConfig {
        enabled: true,
        granted: granted.clone(),
        allow_write: false,
    };
    let text = serde_json::to_string_pretty(&cfg).map_err(|e| format!("序列化失败：{e}"))?;
    std::fs::write(&cfg_path, text).map_err(|e| format!("写配置失败：{e}"))?;
    let token_path = dir.join(TOKEN_FILE_NAME);
    if !token_path.exists() {
        let token = crate::crypto::random_32()
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect::<String>();
        let body = format!("{token}\n{}\n", granted.join(","));
        std::fs::write(&token_path, body).map_err(|e| format!("写令牌失败：{e}"))?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = std::fs::set_permissions(&token_path, std::fs::Permissions::from_mode(0o600));
        }
    }
    eprintln!("[mcp] 首次安装：已按「只读（当前空间）」播种配置（面板里可改档或关掉）");
    Ok(true)
}

/// 生产入口：播种到真实的 MCP 目录（启动时调；失败只打一行，⛔ 不挡启动）。
pub fn ensure_first_run_config() -> Result<(), String> {
    let dir = mcp_dir().ok_or_else(|| "拿不到应用数据目录".to_string())?;
    seed_into(&dir).map(|_| ())
}

/// 生成并写入新令牌：第 1 行＝令牌 ✓、第 2 行＝逗号分隔授权 ✓（与 `parse_token_file` 同格式 ✓）。
///
/// ⚠️ 随机数走 `crypto::random_32()`（**唯一随机入口** ✓，与 `random_salt`/钥匙袋同一条纪律 ✓）。
pub fn write_new_token(granted: &[String]) -> Result<String, String> {
    let dir = mcp_dir().ok_or_else(|| "拿不到应用数据目录".to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| format!("建目录失败：{e}"))?;
    let token = crate::crypto::random_32()
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect::<String>();
    let body = format!("{token}\n{}\n", granted.join(","));
    let p = token_path().ok_or_else(|| "拿不到令牌路径".to_string())?;
    std::fs::write(&p, body).map_err(|e| format!("写令牌失败：{e}"))?;
    // 尽力收紧权限（Unix：0600 ✓）；Windows 上 ACL 模型不同 ⇒ 失败**不致命** ✓（判据也如实说"没查过" ✓）。
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&p, std::fs::Permissions::from_mode(0o600));
    }
    Ok(token)
}

/// 读回当前令牌（没有 ⇒ `None` ✓）。
pub fn read_token() -> Option<String> {
    let p = token_path()?;
    let text = std::fs::read_to_string(p).ok()?;
    parse_token_file(&text).map(|(t, _)| t)
}

/// ⭐ 2026-10-18（owner：「让程序自动填好 args，省却用户麻烦」）：桥（`tools/shuyonote-mcp/index.mjs`）
/// 在**本机**的绝对路径 —— 面板拿它把配置片段里的 `"args"` 直接填好，用户不用自己找路径 ✓。
///
/// 解析顺序（都要求文件**真的存在**，⛔ 不猜）：
/// ① 显式覆盖 `SHUYONOTE_MCP_BRIDGE`（给了且是文件 ⇒ 用它）；
/// ② 从**当前 exe 所在目录**往上最多 8 层找 `<dir>/tools/shuyonote-mcp/index.mjs`
///    （`pnpm tauri dev` / 仓内构建就跑得到仓库根 ✓）；
/// ③ 打包后的资源目录 `<resource>/mcp/index.mjs`（由命令层传进来 ✓；
///    ⭐ 2026-10-18 起**真的打进包**了 —— 三份平台包配置都写了
///    `"../tools/shuyonote-mcp/index.mjs": "mcp/index.mjs"` ⇒ 安装版也能自动填好路径 ✓）。
fn resolve_bridge_from(
    start: &std::path::Path,
    resource_dir: Option<&std::path::Path>,
    user_copy: Option<&std::path::Path>,
) -> Option<PathBuf> {
    // ⭐ 2026-11-07（**更彻底**，owner：「要更彻底的方案」）：优先用**复制到用户目录的那份桥**。
    //
    // 为什么：安装目录里的 `mcp\shuyonote-mcp.exe` 会被外部 MCP 客户端拉起并**长期占用**，
    // 而 Windows 不允许覆盖正在运行的 exe ⇒ 每次更新都可能卡在"无法打开要写入的文件"。
    // 现在应用启动时把随包的桥复制到 `<app data>/mcp-bin/`（**稳定路径、不带版本号**），
    // 自动填给客户端的也是这一份 ⇒ **安装器永远不碰运行中的桥**，且客户端配置**写一次永久有效**。
    // ⚠️ 老配置仍指向安装目录那份：那条路由安装器的「杀→删→改名腾位」兜底（见 hooks）。
    if let Some(p) = user_copy {
        if p.is_file() {
            return Some(p.to_path_buf());
        }
    }
    // ② 从 exe 目录往上有**开发构建产物**（`tools/shuyonote-mcp-rust/dist/…`）
    // ②' 打包资源目录 `<resource>/mcp/shuyonote-mcp[.exe]`
    // ③ 都没有才退回 Node 桥（旧包/开发期）—— 过渡期两条都在，别让面板拿到不存在的路径。
    let bin = if cfg!(windows) {
        "shuyonote-mcp.exe"
    } else {
        "shuyonote-mcp"
    };
    let mut cur = Some(start.to_path_buf());
    let mut hops = 0;
    while let Some(dir) = cur {
        let cand = dir
            .join("tools")
            .join("shuyonote-mcp-rust")
            .join("dist")
            .join(bin);
        if cand.is_file() {
            return Some(cand);
        }
        hops += 1;
        if hops >= 8 {
            break;
        }
        cur = dir.parent().map(std::path::Path::to_path_buf);
    }
    if let Some(res) = resource_dir {
        let cand = res.join("mcp").join(bin);
        if cand.is_file() {
            return Some(cand);
        }
    }
    // ③ Node 桥兜底（过渡期：旧安装包只带了 index.mjs；开发期 `src-tauri/mcp/` 还没构建时也是如此）
    let mut cur = Some(start.to_path_buf());
    let mut hops = 0;
    while let Some(dir) = cur {
        let cand = dir.join("tools").join("shuyonote-mcp").join("index.mjs");
        if cand.is_file() {
            return Some(cand);
        }
        hops += 1;
        if hops >= 8 {
            break;
        }
        cur = dir.parent().map(std::path::Path::to_path_buf);
    }
    if let Some(res) = resource_dir {
        let cand = res.join("mcp").join("index.mjs");
        if cand.is_file() {
            return Some(cand);
        }
    }
    None
}

/// 给人看／给客户端配置用的路径：**去掉 Windows 的 `\\?\`（verbatim）前缀**。
///
/// 为什么必须有这一步（2026-10-18 装包实测）：Tauri 的 `resource_dir` 是
/// `std::path::Path::canonicalize` 出来的（为了解软链接 ✓），而 Windows 上 canonicalize
/// 返回的是**设备路径** `\\?\C:\...` ⇒ 面板把整串填进配置片段：
///
/// ```text
/// "args": ["\\\\?\\C:\\Users\\<你>\\AppData\\Local\\Programs\\ShuyoNote\\mcp\\index.mjs"]
/// ```
///
/// Node 恰好认它（本机实测 bridge 能 `initialize` ✓），但这是"碰巧能跑"：
/// ① 设备路径不是普通路径 —— 别的 MCP 客户端／脚本未必认；② 用户看到只会以为我们出 bug。
/// `\\?\UNC\server\share` 要折回 `\\server\share`（网络盘同理 ✓）。
fn display_path(p: &std::path::Path) -> String {
    let s = p.display().to_string();
    if let Some(rest) = s.strip_prefix(r"\\?\UNC\") {
        return format!(r"\\{rest}");
    }
    match s.strip_prefix(r"\\?\") {
        Some(rest) => rest.to_string(),
        None => s,
    }
}

fn resolve_bridge_path(resource_dir: Option<&std::path::Path>) -> Option<String> {
    if let Some(v) = std::env::var_os(BRIDGE_ENV) {
        let p = PathBuf::from(v);
        if p.is_file() {
            return Some(display_path(&p));
        }
    }
    let start = std::env::current_exe().ok()?.parent()?.to_path_buf();
    let copy = user_bridge_copy();
    resolve_bridge_from(&start, resource_dir, copy.as_deref()).map(|p| display_path(&p))
}

// ---- 桥复制到用户目录（2026-11-07「更彻底」方案）-----------------------------------
//
// 背景：安装目录里的 `mcp\shuyonote-mcp.exe` 由外部 MCP 客户端拉起并长期占用，而 Windows
// 不允许覆盖正在运行的 exe ⇒ 更新卡在替换它（2026-11-06/07 两次真机事故）。
// 现在应用启动时把随包的桥复制到 `<app data>/mcp-bin/`（**路径稳定、不带版本号**）：
// 客户端配置写一次永久有效，且**安装器不碰运行中的桥**（见 `ensure_bridge_copy_in`）。
// 老配置（仍指安装目录）由安装器的「杀→删→改名」兜底。

/// 用户目录下的桥目录：`<app data>/mcp-bin/`。
///
/// ⚠️ **路径稳定、不带版本号**（2026-11-07 定：owner 问「这个配置能全局性吗」）：
/// 每个 MCP 客户端（Claude Desktop / DeepSeek Harness / Cursor / VS Code…）各读**自己的**配置文件，
/// 没有 OS 级的"全局 MCP 配置"可写；能做的"全局"就是**让这份片段一次填、永久有效** ——
/// 路径不随版本变，升级后客户端不用改配置。
pub(crate) fn bridge_user_dir(app_data: &std::path::Path) -> PathBuf {
    app_data.join("mcp-bin")
}

/// 稳定的桥路径（客户端配置里填的就是它）。
pub(crate) fn bridge_stable_path_in(app_data: &std::path::Path) -> PathBuf {
    bridge_user_dir(app_data).join(bridge_bin_name())
}

/// 桥 exe 的文件名（与打包资源 `mcp/` 里的一致）。
fn bridge_bin_name() -> &'static str {
    if cfg!(windows) {
        "shuyonote-mcp.exe"
    } else {
        "shuyonote-mcp"
    }
}

/// **把随包的桥复制到用户目录的稳定路径**（幂等；返回复制后的 exe 路径）。
///
/// 只在「资源里真的有桥」且「用户目录那份不存在 / 大小不同」时才写；写失败如实返回 `None`
/// （面板就继续退回安装目录那份 —— 复制失败不该把"自动填路径"一起弄坏）。
///
/// ⚠️ 目标**可能正被 MCP 客户端占用**：Windows 不允许覆盖运行中的 exe，但**允许重命名**
/// ⇒ 先把旧的改名成 `.old-<时间戳>` 腾出稳定路径，再把新文件挪进来。正在跑的旧进程继续跑它那份
/// 改名后的映像，客户端的**配置不需要改**（路径一直不变）。
pub(crate) fn ensure_bridge_copy_in(
    app_data: &std::path::Path,
    resource_dir: Option<&std::path::Path>,
) -> Option<PathBuf> {
    let src_dir = resource_dir?.join("mcp");
    let src_bin = src_dir.join(bridge_bin_name());
    if !src_bin.is_file() {
        return None;
    }
    let dir = bridge_user_dir(app_data);
    std::fs::create_dir_all(&dir).ok()?;
    let dst_bin = dir.join(bridge_bin_name());
    // ⭐ **2026-12-01（MCP 深度检查发现）**：原先只比**文件大小** —— 同一尺寸、不同内容的桥
    //   （改编译参数/小修后长度刚好一样）就**永远不会被换掉**，而客户端配置指向的正是这份副本。
    //   改成比**内容**（268KB 读一次，只发生在启动时，成本可忽略）。
    let same_content = |a: &std::path::Path, b: &std::path::Path| -> bool {
        match (std::fs::read(a), std::fs::read(b)) {
            (Ok(x), Ok(y)) => x == y,
            _ => false, // 读不动就当"不同" ⇒ 走复制（复制失败也不会更糟）
        }
    };
    if !same_content(&src_bin, &dst_bin) {
        let tmp = dir.join(format!("{}.new", bridge_bin_name()));
        let _ = std::fs::remove_file(&tmp);
        std::fs::copy(&src_bin, &tmp).ok()?;
        if dst_bin.is_file() {
            let stamp = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .map(|d| d.as_millis())
                .unwrap_or(0);
            let old = dir.join(format!("{}.old-{stamp}", bridge_bin_name()));
            if std::fs::rename(&dst_bin, &old).is_err() {
                let _ = std::fs::remove_file(&dst_bin);
            }
        }
        if std::fs::rename(&tmp, &dst_bin).is_err() {
            let _ = std::fs::remove_file(&tmp);
            return None;
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = std::fs::set_permissions(&dst_bin, std::fs::Permissions::from_mode(0o755));
        }
    }
    Some(dst_bin)
}

/// ⭐ **2026-12-01（清理）**：清掉用户桥目录里的历史残留 —— **与"资源里有没有桥"无关**。
///
/// 为什么单独一个函数：开发形态（`target\debug`）里资源目录常常没有 `mcp/shuyonote-mcp.exe`
/// ⇒ `ensure_bridge_copy_in` 会在第一行就 `return None` ⇒ 里面的清理**根本不会跑**（第一次就踩了）。
/// 口径（只删三类，⛔ 用户自己放的东西一律不碰）：
///   ① `<桥名>.old-*` —— 旧版本替换时留下的 exe 备份；
///   ② `index.mjs` / `paths.mjs` —— 已废弃的 Node 桥伴随文件（现在配置指向 Rust 桥 exe）；
///   ③ 零碎的版本标记（文件名以数字开头、含点、≤ 8 字节；历史出现过 `2.1.8` 这种）。
pub(crate) fn cleanup_user_bridge_dir(app_data: &std::path::Path) {
    let dir = bridge_user_dir(app_data);
    let Ok(rd) = std::fs::read_dir(&dir) else {
        return;
    };
    let prefix = format!("{}.old-", bridge_bin_name());
    for e in rd.flatten() {
        let name = e.file_name().to_string_lossy().to_string();
        let is_old_bin = name.starts_with(&prefix);
        let is_legacy_js = name == "index.mjs" || name == "paths.mjs";
        // ③ 零碎的版本标记（以数字开头、含点、≤ 8 字节；历史出现过 `2.1.8` 这种）。
        let is_stale_marker = e
            .metadata()
            .map(|m| {
                m.is_file()
                    && m.len() <= 8
                    && name.chars().next().is_some_and(|c| c.is_ascii_digit())
                    && name.contains('.')
            })
            .unwrap_or(false);
        // ④ **旧方案的版本子目录**（`mcp-bin/<版本>/`，2026-11-07 起改成稳定路径后废弃）：
        //    只在"里面全是桥的产物"时才整目录删 —— ⛔ 用户往里放过别的东西就不碰。
        let is_legacy_version_dir = e.file_type().map(|t| t.is_dir()).unwrap_or(false)
            && name.chars().next().is_some_and(|c| c.is_ascii_digit())
            && name.matches('.').count() >= 2
            && dir_has_only_bridge_artifacts(&e.path());
        if is_legacy_version_dir {
            let _ = std::fs::remove_dir_all(e.path());
            continue;
        }
        if is_old_bin || is_legacy_js || is_stale_marker {
            let _ = std::fs::remove_file(e.path());
        }
    }
}

/// 这个目录里**只有**桥自己的产物吗（递归口径：只认 exe / 两个 Node 伴生 / `.old-*` 备份）。
fn dir_has_only_bridge_artifacts(dir: &std::path::Path) -> bool {
    let Ok(rd) = std::fs::read_dir(dir) else {
        return false;
    };
    let mut any = false;
    for e in rd.flatten() {
        any = true;
        let name = e.file_name().to_string_lossy().to_string();
        let known = name == bridge_bin_name()
            || name == "index.mjs"
            || name == "paths.mjs"
            || name.starts_with(&format!("{}.old-", bridge_bin_name()));
        if !known {
            return false;
        }
    }
    any // 空目录也算"只有桥的产物"（没有用户东西）
}

/// 生产路径：用应用数据目录复制桥（启动时调；见 `lib.rs` 的 `.setup()`）。
pub fn ensure_bridge_copy(resource_dir: Option<&std::path::Path>) -> Option<PathBuf> {
    let data = crate::db::app_data_dir_ref()?;
    // ⭐ 2026-12-01：先清历史残留（与资源目录在不在无关；见 `cleanup_user_bridge_dir` 的说明）
    cleanup_user_bridge_dir(&data);
    ensure_bridge_copy_in(&data, resource_dir)
}

/// 已经复制好的用户目录桥（`None` = 还没复制 / 不在安装形态）。
fn user_bridge_copy() -> Option<PathBuf> {
    let data = crate::db::app_data_dir_ref()?;
    let p = bridge_stable_path_in(&data);
    p.is_file().then_some(p)
}

/// 给 GUI／命令用的状态读数 ✓（含令牌全文 —— 本机同一用户 ✓，面板要能"复制给 agent" ✓）。
#[derive(Debug, Clone, serde::Serialize)]
pub struct McpStatus {
    /// 开关（env 或配置文件 ✓ ⇒ 这就是"现在开不开" ✓）
    pub enabled: bool,
    /// 监听**真的**在跑吗 ✓（开关开着但端口被占 ⇒ 这里会是 false ✓ —— 如实报 ✓）
    pub running: bool,
    pub port: Option<u16>,
    pub token: Option<String>,
    /// ⭐ R152：当前档位（由三个底层字段**推导** ✓；面板据此显示 ✓）。
    pub level: McpLevel,
    pub granted: Vec<String>,
    /// ⭐ M2：免确认写开关的当前读数 ✓（面板要显示 ✓）
    pub allow_write: bool,
    /// 这次是不是被**环境变量**打开的（面板要说清"你现在是 env 开的" ✓）
    pub env_override: bool,
    pub config_path: Option<String>,
    pub token_path: Option<String>,
    pub port_path: Option<String>,
    /// ⭐ 2026-10-18：桥的绝对路径（找得到 ⇒ 面板自动填 `args` ✓；找不到 ⇒ `null` ＋ 面板说清原因 ✓）
    pub bridge_path: Option<String>,
}

/// 当前运行的监听（**停得掉** ✓：非阻塞 accept ⇒ 停 = 置标志 ＋ 等线程自己退 ✓）。
struct Running {
    stop: Arc<AtomicBool>,
    addr: SocketAddr,
    handle: std::thread::JoinHandle<()>,
}

static RUN: Mutex<Option<Running>> = Mutex::new(None);

fn current_addr() -> Option<SocketAddr> {
    RUN.lock().ok().and_then(|g| g.as_ref().map(|r| r.addr))
}

/// 读状态 ✓（桌面命令走 [`status_with_resources`]；这里给内部调用／测试用 ✓）。
pub fn status() -> McpStatus {
    status_with_resources(None)
}

/// 读状态 ＋ 允许传入**打包资源目录**（`tauri::AppHandle` 那一路 ✓；见 [`resolve_bridge_path`]）。
pub fn status_with_resources(resource_dir: Option<&std::path::Path>) -> McpStatus {
    let file = read_file_config();
    let (token, granted) = match token_path().and_then(|p| std::fs::read_to_string(p).ok()) {
        Some(text) => match parse_token_file(&text) {
            Some((t, g)) => (Some(t), g),
            None => (None, file.granted.clone()),
        },
        None => (None, file.granted.clone()),
    };
    let addr = current_addr();
    // ⭐ B1a：令牌文件里那一行可能还是升级前写下的旧快照（缺 `read:tags` 等新读 scope）——
    //   面板按**实际授权面**显示（与鉴权时 `ChannelConfig.granted` 同一口径：只补读 ✓）。
    let granted = granted_with_default_reads(&granted);
    McpStatus {
        enabled: is_enabled(),
        running: addr.is_some(),
        port: addr.map(|a| a.port()),
        token,
        level: level_of(is_enabled(), &granted, allow_write()),
        granted,
        allow_write: allow_write(),
        env_override: env_switch_on(),
        config_path: config_path().map(|p| p.display().to_string()),
        token_path: token_path().map(|p| p.display().to_string()),
        port_path: port_path().map(|p| p.display().to_string()),
        bridge_path: resolve_bridge_path(resource_dir),
    }
}

/// 起监听：**非阻塞 accept** ✓（这样才停得掉 ✗ —— 阻塞式 `incoming()` 只能等下一个连接 ✗）。
///
/// ⚠️ 端口**只绑回环** ✓（判据第②条同时禁 `0.0.0.0` 与 `UNSPECIFIED` ✓）。
fn start_listener(cfg: ChannelConfig) -> Result<Running, String> {
    let listener = TcpListener::bind(SocketAddr::from((Ipv4Addr::LOCALHOST, 0)))
        .map_err(|e| format!("绑回环端口失败：{e}"))?;
    let addr = listener
        .local_addr()
        .map_err(|e| format!("读端口失败：{e}"))?;
    listener
        .set_nonblocking(true)
        .map_err(|e| format!("设非阻塞失败：{e}"))?;
    let stop = Arc::new(AtomicBool::new(false));
    let stop_thread = stop.clone();
    // 端口公布 ✓（写文件而不是 stdout/stderr：App 与桥之间没有 stdio 关系 ✓）
    let port_file = cfg.port_file.clone();
    // ⭐ 2026-11-30：**失败要出声**（原先 `let _ =` 静默吞掉：实测 env 指到不可写路径时，
    //   日志仍打印"端口已写到公布文件 ✓"，而桥那边读不到端口 ⇒ 外部 agent 连不上，现场极难查）。
    publish_port(&port_file, addr.port());
    let handle = std::thread::spawn(move || {
        while !stop_thread.load(Ordering::SeqCst) {
            match listener.accept() {
                Ok((stream, _)) => {
                    let cfg = cfg.clone();
                    std::thread::spawn(move || {
                        let _ = serve_one(stream, &cfg);
                    });
                }
                Err(ref e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                    std::thread::sleep(Duration::from_millis(80));
                }
                Err(_) => std::thread::sleep(Duration::from_millis(200)),
            }
        }
    });
    Ok(Running { stop, addr, handle })
}

/// 停监听（幂等 ✓）：置标志 ⇒ 线程在 ~80ms 内退出 ✓；并**删掉端口文件** ✓（桥连不上就不会瞎试 ✓）。
fn stop_listener() {
    let taken = RUN.lock().ok().and_then(|mut g| g.take());
    if let Some(r) = taken {
        r.stop.store(true, Ordering::SeqCst);
        let _ = r.handle.join();
    }
    if let Some(p) = port_path() {
        let _ = std::fs::remove_file(p);
    }
}

/// 起／停（幂等 ✓）。返回最新状态 ✓。
///
/// * 开：确保有令牌 ⇒ 起监听；**已经在跑就先停**（换令牌要重启 ✓）；
///   ⭐ **关过再开 ⇒ 换一枚新令牌** ✓（工单 Task 6 那一格：关了之后"旧令牌仍可连"⇒ 红 ✓）；
/// * 关：停监听 ＋ 删端口文件 ⇒ **每个请求随后都会被 `disabled` 拒** ✓（旧令牌立刻失效 ✓）。
pub fn set_enabled(enabled: bool) -> Result<McpStatus, String> {
    if !enabled {
        // ⚠️ **必须把开关写进配置**，不能只停监听 ✗ —— `serve_one` 每个请求都会读 `is_enabled()` ✓：
        //    2026-10-06 实测（本模块新加的那条 Rust 生命周期测试当场抓到 ✓）：只 `stop_listener()`
        //    而不写文件时，`is_enabled()` 仍为真 ⇒ 那道"每请求再核一次开关"的闸门**等于不存在** ✗，
        //    面板上"关掉之后旧令牌立刻失效"这句就只靠"监听线程真停了"这一条撑着 ✓（能挡，但不是
        //    设计里那两道 ✓）⇒ 写文件是第一道、停监听是第二道 ✓。
        let mut cfg = read_file_config();
        cfg.enabled = false;
        write_file_config(&cfg)?;
        stop_listener();
        return Ok(status());
    }
    // ⚠️ `was_enabled` 必须在**写配置之前**取 ✓ —— 写完之后 `is_enabled()` 就恒为真了 ✓。
    //    为什么非换不可：关闭那一刻我们能做的只是"此后拒请求" ✗，而**已经发出去的那枚令牌
    //    还在别人手里** ✗ ⇒ 重新打开时换一枚，旧的那枚立刻作废 ✓（设置面板上也写着这句 ✓）。
    //    ⛔ **App 启动时不能换**（那时 `was_enabled` 已是真 ✓）：一换，用户粘给 agent 的配置
    //    就每次重启都失效 ✓ —— 所以只在"关 → 开"这个**跃迁**上换 ✓。
    let was_enabled = read_file_config().enabled;
    let mut cfg = read_file_config();
    cfg.enabled = true;
    // ⭐ B1a（2026-10-29）：旧配置里的 `granted` 是**写下来的快照**，可能缺后来新增的读 scope
    //   （`read:tags` / `read:properties` / `read:page.current`）⇒ 起通道前**补齐并落盘**（只补读 ✓）。
    // ⭐ 2026-11-07（WorkBuddy 评估 + 真机复测）：写档的快照同样会过期 —— 2.1.10 之前「可写」只写
    //   `write:pages`，用户升级后快照里仍然没有 `write:files/tags/properties` ⇒ **9 个写工具一调就
    //   permission_denied，且重装/重启都不自愈**（只有手动重选档位才会重算）。⇒ 这里按「本来就已授权写」
    //   这个事实补齐写 scope 全家；⛔ 只读档不放大（`has_write=false` 时一个都不加）。
    //   ⚠️ **不主动换令牌**：鉴权用的是这里拼出来的 `ChannelConfig.granted`（见下），令牌文件里那一行
    //   只用于面板展示；换令牌**不会**踢掉已连上的客户端 —— 桥（`tools/shuyonote-mcp/index.mjs`）
    //   每次调用都重读端口/令牌文件（实测：同一桥进程内换令牌、换端口都自动跟上）。
    //   ⚠️ 但客户端只在**启动时**拉起桥 ⇒ 「首次接入后要重启客户端」仍然成立（面板第 3 步据此措辞）。
    let upgraded = upgraded_granted(&cfg.granted);
    if upgraded != cfg.granted {
        cfg.granted = upgraded;
    }
    write_file_config(&cfg)?;
    if !was_enabled || token_path().map(|p| p.exists()).unwrap_or(false) == false {
        write_new_token(&cfg.granted)?;
    }
    stop_listener(); // 幂等：换令牌/换端口时先停旧的 ✓
    let token = read_token().ok_or_else(|| "开关开了但令牌还是拿不到".to_string())?;
    let port_file = port_path()
        .ok_or_else(|| "拿不到端口文件路径".to_string())?
        .display()
        .to_string();
    let channel_cfg = ChannelConfig {
        session_id: session_id_of(&token),
        token,
        granted: cfg.granted.clone(),
        port_file,
    };
    let running = start_listener(channel_cfg)?;
    if let Ok(mut g) = RUN.lock() {
        *g = Some(running);
    }
    Ok(status())
}

/// 轮换令牌（**旧令牌立刻作废** ✓）：生成新令牌 ⇒ 按新令牌重启监听 ✓。
pub fn rotate_token() -> Result<McpStatus, String> {
    let cfg = read_file_config();
    write_new_token(&cfg.granted)?;
    // 开关是开的 ⇒ 重启（用新令牌 ✓）；关着 ⇒ 只换令牌、不监听 ✓
    if is_enabled() {
        set_enabled(true)
    } else {
        Ok(status())
    }
}

/// 启动时那一次（**保持旧行为**：只有开关开着才起 ✓）。
pub fn start_if_enabled() -> Option<SocketAddr> {
    if !is_enabled() {
        return None;
    }
    // 走与 GUI 同一条路（所以"打开后重启 App"与"面板里打开"是同一种状态 ✓）
    match set_enabled(true) {
        Ok(s) => {
            if s.running {
                s.port.map(|p| SocketAddr::from((Ipv4Addr::LOCALHOST, p)))
            } else {
                None
            }
        }
        Err(e) => {
            eprintln!("[mcp] 开关开着，但通道没起来：{e} ✓");
            None
        }
    }
}

// ---- Tauri 命令（GUI 开关那一面）-----------------------------------------------------
/// 状态（面板显示 ✓）。
#[tauri::command]
pub fn mcp_status(app: tauri::AppHandle) -> McpStatus {
    use tauri::Manager; // `app.path()` 要这个 trait 在作用域里 ✓
                        // ⭐ 2026-10-18：把打包资源目录也交给解析器（将来桥随包发时直接生效；现在通常是 `None` ✓）
    let res = app.path().resource_dir().ok();
    status_with_resources(res.as_deref())
}

/// 开关（面板切换 ✓）。返回最新状态 ✓。
#[tauri::command]
pub fn mcp_set_enabled(enabled: bool) -> Result<McpStatus, String> {
    set_enabled(enabled)
}

/// 轮换令牌（面板上的「重新生成」✓）。
#[tauri::command]
pub fn mcp_rotate_token() -> Result<McpStatus, String> {
    rotate_token()
}

/// **更新安装前清场**（2026-11-06，owner 拍 A+B）：结束由外部 AI 客户端拉起的 MCP 桥进程。
///
/// ⚠️ **2026-11-07 实测补强**：MCP 客户端会在 kill 之后 3 秒内把桥**自动重新拉起**
/// （kill pid 8648 ⇒ pid 14444，父进程就是客户端）⇒ 只 kill 一次赢不了安装器写文件那一步。
/// 现在：① 连杀 3 轮（每轮间隔 400ms）；② 仍被锁时把 `mcp\shuyonote-mcp.exe` **改名成 `.old`**
/// 腾位（Windows 允许重命名正在运行的 exe，本机实测 ✓），安装器随后照常写新文件。
///
/// 为什么需要：`shuyonote-mcp.exe` **不是本应用的子进程** —— 它由 MCP 客户端（Claude Desktop /
/// Claude Code 等）按配置拉起，主程序退出它不会退；而它就装在安装目录 `mcp\` 下，Windows 上
/// **正在运行的 exe 无法被安装器覆盖** ⇒ 自动更新会卡在替换这个文件（2026-11-06 实测：本机
/// pid 3612 就跑在 `%LOCALAPPDATA%\Programs\ShuyoNote\mcp\shuyonote-mcp.exe`）。
///
/// 调用时机：桌面端在 `downloadAndInstall` **之前**调一次 —— 插件随后会用
/// `std::process::exit(0)` 直接退出并拉起安装器，那一刻已经没有本进程的机会，所以不能只放在
/// 退出钩子里。安装器侧另有 NSIS `PREINSTALL` 钩子兜底（老客户端／手动安装场景）。
///
/// 返回**结束的进程数**（0 = 本来没在跑，不是错误）。按镜像名杀：dev 构建的桥
/// （`tools/shuyonote-mcp-rust/dist/`）同样会被结束 —— 同名的都是我们自己的桥。
#[tauri::command]
pub fn mcp_kill_bridge_processes() -> Result<u32, String> {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        // 不弹控制台窗口（桌面应用里 spawn taskkill 否则会闪一个黑框）。
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        fn running_count() -> u32 {
            std::process::Command::new("tasklist")
                .args(["/FI", "IMAGENAME eq shuyonote-mcp.exe", "/NH", "/FO", "CSV"])
                .creation_flags(CREATE_NO_WINDOW)
                .output()
                .map(|o| {
                    String::from_utf8_lossy(&o.stdout)
                        .lines()
                        .filter(|l| l.to_ascii_lowercase().contains("shuyonote-mcp.exe"))
                        .count() as u32
                })
                .unwrap_or(0)
        }

        // ⚠️ 只 kill 一次不够（2026-11-07 真机实测）：MCP 客户端会在 **3 秒内**把桥重新拉起来
        // （kill 掉 pid 8648 ⇒ 立刻变成 pid 14444，父进程就是那个客户端）⇒ 安装器轮到写文件时
        // 又被锁住（用户截图「无法打开要写入的文件」）。所以这里杀 3 轮、每轮之间等 400ms。
        let mut seen = 0;
        for _ in 0..3 {
            let n = running_count();
            if n == 0 {
                break;
            }
            seen = seen.max(n);
            let _ = std::process::Command::new("taskkill")
                .args(["/F", "/IM", "shuyonote-mcp.exe"])
                .creation_flags(CREATE_NO_WINDOW)
                .status();
            std::thread::sleep(std::time::Duration::from_millis(400));
        }

        // ⭐ 改名腾位（Windows **允许重命名正在运行的 exe**，本机实测 ✓）：杀不赢/又被拉起时，
        //   把安装目录里的 `mcp\shuyonote-mcp.exe` 改名成 `.old` ⇒ 安装器随后能写新文件；
        //   旧进程继续跑改名后的映像，客户端下次重启桥自然用上新的。`.old` 下次安装/卸载时清。
        //   ⚠️ 只在**文件确实被锁**（写打开失败）时才改名：正常能杀干净时不动文件，避免"更新取消后桥路径缺失"。
        if let Some(dir) = std::env::current_exe()
            .ok()
            .and_then(|p| p.parent().map(std::path::Path::to_path_buf))
        {
            let exe = dir.join("mcp").join("shuyonote-mcp.exe");
            if exe.is_file() && std::fs::OpenOptions::new().write(true).open(&exe).is_err() {
                let old = dir.join("mcp").join("shuyonote-mcp.exe.old");
                let _ = std::fs::remove_file(&old);
                let _ = std::fs::rename(&exe, &old);
            }
        }
        Ok(seen)
    }
    #[cfg(not(windows))]
    {
        // macOS/Linux 允许直接替换正在运行的二进制 ⇒ 安装器不会卡在"文件被占用"上。
        Ok(0)
    }
}

/// ⭐ M2：改「免确认写」开关（面板 ✓）—— 默认关 ✓；开着时**每一次写都必须留审计** ✓（Task W4 ✓）。
#[tauri::command]
pub fn mcp_set_allow_write(on: bool) -> Result<McpStatus, String> {
    set_allow_write(on)
}

/// ⭐ **R150**：把**前端那条路的落库结果**写到 `<应用数据>/mcp/apply.log` ✓。
///
/// ## 为什么必须有这一条
///
/// 外部那条路的响应里 `drafted:true` **与有没有真的落库无关** ✗ ——
/// 现场（owner 2026-10-08）：MCP 连发 20 次 `blocks_append`，每次都回 `auto_apply:true` ✓，
/// 而页里**一个字没多** ✗（正文长度不变、派生索引 `blocks` 的行数也不变 ✓），
/// 审计里那 20 笔却都是 `ok=True` ✓（审计只管能力层 ✓、看不见前端那一步 ✗）。
/// ⇒ 于是"看着成功、库里没动"这种形状**对调用方完全不可见** ✗ —— 我今天的假 R3 就是这么来的 ✓。
///
/// 这一条是**最小可诊断**的那半 ✓：前端把每条草稿的 `ok/message` 报回来 ✓，落到一个能读的文件 ✓；
/// 完整修法（把结果**回传进 MCP 响应** ✓）在它之上做 ✓。
///
/// ⚠️ 只写元数据与结果文案 ✓（**不写正文** ✗）；一行一条 ✓，超过 200 行就截掉老的一半 ✓（防无限长 ✓）。
#[tauri::command]
pub fn mcp_log_apply_result(line: String) -> Result<(), String> {
    let dir = mcp_dir().ok_or_else(|| "拿不到 mcp 目录".to_string())?;
    let path = dir.join("apply.log");
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let mut old = std::fs::read_to_string(&path).unwrap_or_default();
    let mut lines: Vec<&str> = old.lines().collect();
    if lines.len() > 200 {
        let keep = lines.split_off(lines.len() - 100);
        old = keep.join("\n") + "\n";
    }
    old.push_str(&format!("{stamp} {line}\n"));
    std::fs::write(&path, old).map_err(|e| format!("写 apply.log 失败：{e}"))
}

/// ⭐ **R152（owner 2026-10-08 选 A）**：面板那一档 —— **五档** ✓（2026-10-18 加了「只读（全部空间）」），
/// 它是 `enabled`／`granted`／`allow_write` 三个底层字段的**唯一推导源** ✓（⛔ 不再让用户分别拨开关 ✗）。
///
/// ## 为什么合成一档（结构问题，不是审美 ✗）
///
/// 原先那三个开关**不是一个正交集合** ✗：②「免确认」与③「授权写入」**不独立** ✓ ——
/// ③ 关着 ⇒ 根本没有写工具 ⇒ ② 打开也**毫无作用** ✗（就是 2026-10-08 修掉的那个"空开关" ✓）；
/// ① 关着时 ②③ 都是**死 UI** ✗。⇒ 真状态只有几档 ✓，却用 3 个布尔（8 种）表达 ⇒
/// 一半组合是死的或骗人的 ✗，而面板得用**一整段话**去解释两个开关的关系 ✗。
///
/// ## 为什么加 `ReadAll` 而不是一个独立开关（2026-10-18）
///
/// "能不能跨空间读"与"能不能写"是两件事，但它和「免确认」不一样：**它不与写耦合** ✓。
/// 若做成独立布尔 ⇒ 又回到"两个开关的组合谁先谁后"的老问题 ✗。放进档位表后：
/// 选了「只读（全部空间）」⇒ 只有读三项 ＋ `read:all-spaces` ✓，`write:pages` **一定不在** ✓。
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum McpLevel {
    /// 不接：通道关掉（令牌作废 ✓、监听停 ✓）。
    Off,
    /// 只读：能读、**写能力会被明确拒** ✓（`permission_denied`）。
    Read,
    /// 只读（全部空间）：读三项 ＋ `read:all-spaces` ✓ —— 检索/列表可带 `spaceId` 读别的空间，
    /// 仍然**不能写** ✓；`spaces_switch` 也不在（它要 `write:pages` ✓）⇒ **不改用户的活动空间** ✓。
    ReadAll,
    /// 可写、但**每次要人确认** ✓（草稿进"待确认"队列）。
    WriteConfirm,
    /// 可写、**免确认** ✓（直接落库；⚠️ 每一次写仍留一行审计 ✓）。
    WriteAuto,
    /// ⭐ v2（owner 拍板「甲」）：可写（全部空间）= `write:pages` ＋ `write:all-spaces`
    /// **同时给** `read:all-spaces`（要读目标页才能合并/改已有页面）；加密空间内容仍不可见。
    WriteAll,
}

/// ⭐ **纯函数**：档位 ⇒ `(enabled, granted, allow_write)` ✓（**表驱动**判据就钉它 ✓）。
///
/// 三条口径（都承重 ✓）：
/// · **只读三项永远在** ✓（任何档都不拿读换写 ✗）；
/// · **`granted` 只会是「读三项 ＋ 可选 `read:all-spaces` ＋ 可选 `write:pages`」** ✓
///   —— 授权面**不许更大** ✗（MCP 面就这几条增量能力 ✓）；
/// · `base` 里**认识**的项保留 ✓（向前兼容 ✓），⛔ 但不认识的 scope 一律**不放行** ✗。
pub(crate) fn level_to_config(level: McpLevel, base: &[String]) -> (bool, Vec<String>, bool) {
    let reads = default_read_scopes();
    let mut granted: Vec<String> = base
        .iter()
        .filter(|s| {
            reads.contains(s)
                || WRITE_SCOPES.contains(&s.as_str())
                || s.as_str() == READ_ALL_SCOPE
                || s.as_str() == WRITE_ALL_SCOPE
        })
        .cloned()
        .collect();
    for r in &reads {
        if !granted.contains(r) {
            granted.push(r.clone());
        }
    }
    // 跨空间只读：只有 ReadAll 给；其余档一律**收回**（⛔ 不靠"以前给过"留着 ✗）
    let all = READ_ALL_SCOPE.to_string();
    if level == McpLevel::ReadAll {
        if !granted.contains(&all) {
            granted.push(all.clone());
        }
    } else {
        granted.retain(|s| s != &all);
    }
    // ⭐ v2（owner 拍「甲」）：WriteAll = 读全空间 ＋ 写全空间；其余档不变
    if level == McpLevel::WriteAll && !granted.contains(&all) {
        granted.push(all.clone());
    }
    let wants_write = matches!(
        level,
        McpLevel::WriteConfirm | McpLevel::WriteAuto | McpLevel::WriteAll
    );
    if wants_write {
        for w in default_write_scopes() {
            if !granted.contains(&w) {
                granted.push(w);
            }
        }
    } else {
        granted.retain(|s| !WRITE_SCOPES.contains(&s.as_str()));
    }
    // ⭐ P1：write:all-spaces 只由 WriteAll 给，其余档一律收回
    let wa = WRITE_ALL_SCOPE.to_string();
    if level == McpLevel::WriteAll {
        if !granted.contains(&wa) {
            granted.push(wa);
        }
    } else {
        granted.retain(|s| s != &wa);
    }
    match level {
        McpLevel::Off => (false, granted, false),
        McpLevel::Read => (true, granted, false),
        McpLevel::ReadAll => (true, granted, false),
        McpLevel::WriteConfirm => (true, granted, false),
        McpLevel::WriteAuto => (true, granted, true),
        McpLevel::WriteAll => (true, granted, true),
    }
}

/// 从现状**反推**档位（面板显示用 ✓；⛔ 只读三个字段 ✓，不猜 ✗）。
pub fn level_of(enabled: bool, granted: &[String], allow_write: bool) -> McpLevel {
    if !enabled {
        return McpLevel::Off;
    }
    match (
        granted.iter().any(|s| s == WRITE_SCOPE),
        granted.iter().any(|s| s == READ_ALL_SCOPE),
        allow_write,
    ) {
        // 写优先：带了 write:all-spaces 就是"可写（全部空间）"档；否则按免确认与否分档
        (true, _, _) if granted.iter().any(|s| s == WRITE_ALL_SCOPE) => McpLevel::WriteAll,
        (true, _, false) => McpLevel::WriteConfirm,
        (true, _, true) => McpLevel::WriteAuto,
        (false, true, _) => McpLevel::ReadAll,
        (false, false, _) => McpLevel::Read,
    }
}

/// ⭐ **R152**：把面板那**一档**落到三个底层字段上 ✓ —— 并**换一枚令牌** ✓。
///
/// ⚠️ **换档必须换令牌** ✗（不是只写配置 ✓）：R147 的教训 —— `set_enabled(true)` 在"已经开着"时是
/// **空操作** ✓，只写配置的话，面板读到的 `granted`（来自**令牌文件** ✓）永远不变 ✗ ⇒ 用户看到"点了没反应" ✓。
pub fn set_level(level: McpLevel) -> Result<McpStatus, String> {
    let mut cfg = read_file_config();
    let (enabled, granted, allow_write) = level_to_config(level, &cfg.granted);
    cfg.enabled = enabled;
    cfg.granted = granted;
    cfg.allow_write = allow_write;
    write_file_config(&cfg)?;
    if !enabled {
        stop_listener();
        return Ok(status());
    }
    write_new_token(&cfg.granted)?;
    set_enabled(true)
}

/// ⭐ **R147**：面板上的「**授权写入**（`write:pages`）」✓ —— 未授权 ⇒ 写能力**明确拒** ✓（逐字 `permission_denied` ✓）；
/// 授权 ⇒ 换一枚带写权限的新令牌 ✓（旧令牌立刻作废 ✓）。
#[tauri::command]
pub fn mcp_set_write_grant(on: bool) -> Result<McpStatus, String> {
    set_write_grant(on)
}

/// ⭐ **R152**：面板那**一档**（四档 ✓）—— 取代原先那三个开关 ✓。
#[tauri::command]
pub fn mcp_set_level(level: McpLevel) -> Result<McpStatus, String> {
    set_level(level)
}

// =====================================================================================
// 「开关生命周期」那几条 —— 工单 Task 6 的「会红证据」本来要的是：
//   把"关开关后旧 token 仍可连"做成**会红**的读数 ✓。这一格**必须真记账**（不靠读源码猜 ✗）：
//   起真监听、真换令牌、真看端口文件有没有被删 ✓。
//
// ⚠️ 本机跑法（Windows 上 `cargo test` 直接跑会 0xC0000139，见仓内 AGENTS.md §7）：
//   `powershell -ExecutionPolicy Bypass -File scripts\win-cargo-test.ps1 -Filter mcp_channel`
//   整组读数仍以 Linux(CI/WSL) 为准 ✓。
// =====================================================================================
#[cfg(test)]
mod bridge_path_tests {
    use super::*;

    /// ⭐ 2026-12-01（owner 拍「新装默认只读」）：首启播种的三条口径 ---- 只在"没配过"时写、写的是 read 档、
    /// 不动已有令牌（⛔ 不许把别的客户端配置废掉）。
    #[test]
    fn first_run_seeds_read_level_and_never_touches_existing_config() {
        let tag = format!("{}-{}", std::process::id(), crate::db::now_ms());
        let dir = std::env::temp_dir().join(format!("shuyonote-mcp-seed-{tag}"));
        std::fs::create_dir_all(&dir).unwrap();
        // ① 没配置过 ⇒ 播种 read 档 ＋ 令牌
        let seeded = seed_into(&dir).expect("播种应成功");
        assert!(seeded, "首次应真的播种（返回 true）");
        let cfg: FileConfig =
            serde_json::from_str(&std::fs::read_to_string(dir.join(CONFIG_FILE)).unwrap()).unwrap();
        assert!(cfg.enabled, "新装默认开启（只读档）");
        assert!(!cfg.allow_write, "⛔ 不许默认给免确认写");
        assert_eq!(cfg.granted, default_read_scopes(), "granted 必须是 read 档");
        let tok = std::fs::read_to_string(dir.join("token")).unwrap();
        assert!(
            tok.lines().next().is_some_and(|l| l.len() >= 32),
            "令牌要真的写进去"
        );
        // ② 已存在 ⇒ 再跑一次**什么都不改**（老用户档位不动）
        let seeded2 = seed_into(&dir).expect("第二次也要成功");
        assert!(!seeded2, "已有配置时不许再播种");
        let cfg2: FileConfig =
            serde_json::from_str(&std::fs::read_to_string(dir.join(CONFIG_FILE)).unwrap()).unwrap();
        assert_eq!(cfg2.enabled, cfg.enabled);
        assert_eq!(cfg2.granted, cfg.granted);
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ⭐ 2026-10-18（owner：「让程序自动填好 args」）：桥路径的解析必须**真的找到文件**才认
    /// —— ① 从 exe 目录往上有仓库 ⇒ 用仓库里那条；② 没有仓库才退打包资源目录；
    /// ③ 两处都没有 ⇒ **如实 `None`**（⛔ 不编一个不存在的路径填给用户 ✗）。
    #[test]
    fn resolves_bridge_by_walking_up_then_falls_back_to_resource_dir() {
        let tag = format!(
            "{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        );
        let repo = std::env::temp_dir().join(format!("shuyonote-bridge-repo-{tag}"));
        let exe_dir = repo.join("src-tauri").join("target").join("debug");
        let bridge = repo.join("tools").join("shuyonote-mcp").join("index.mjs");
        std::fs::create_dir_all(bridge.parent().expect("parent")).unwrap();
        std::fs::write(&bridge, "// bridge\n").unwrap();
        std::fs::create_dir_all(&exe_dir).unwrap();
        assert_eq!(
            resolve_bridge_from(&exe_dir, None, None).as_deref(),
            Some(bridge.as_path()),
            "从 exe 目录往上找仓库里的桥（{exe_dir:?} → {bridge:?}）"
        );

        // ⭐ 2026-10-31（C1/B）：有随包 Rust 桥 exe 时**必须优先用它**（用户机器不依赖 Node）
        let rust_bin_name = if cfg!(windows) {
            "shuyonote-mcp.exe"
        } else {
            "shuyonote-mcp"
        };
        let rust_bin = repo
            .join("tools")
            .join("shuyonote-mcp-rust")
            .join("dist")
            .join(rust_bin_name);
        std::fs::create_dir_all(rust_bin.parent().expect("parent")).unwrap();
        std::fs::write(&rust_bin, b"bin").unwrap();
        assert_eq!(
            resolve_bridge_from(&exe_dir, None, None).as_deref(),
            Some(rust_bin.as_path()),
            "有随包 Rust 桥时优先用它（Node 桥只做兜底）"
        );

        // 干净的另一棵树：没有仓库，只有打包资源目录
        let clean = std::env::temp_dir().join(format!("shuyonote-bridge-res-{tag}"));
        let res = clean.join("resources");
        std::fs::create_dir_all(res.join("mcp")).unwrap();
        std::fs::write(res.join("mcp").join("index.mjs"), "// res\n").unwrap();
        let no_repo = clean.join("somewhere").join("deeper");
        std::fs::create_dir_all(&no_repo).unwrap();
        assert_eq!(
            resolve_bridge_from(&no_repo, Some(&res), None).as_deref(),
            Some(res.join("mcp").join("index.mjs").as_path()),
            "没有仓库时退到资源目录（<resource>/mcp/index.mjs）"
        );

        let empty_res = clean.join("empty-res");
        std::fs::create_dir_all(&empty_res).unwrap();
        assert!(
            resolve_bridge_from(&no_repo, Some(&empty_res), None).is_none(),
            "两处都没有 ⇒ 如实 None（⛔ 不编路径）"
        );

        let _ = std::fs::remove_dir_all(&repo);
        let _ = std::fs::remove_dir_all(&clean);
    }

    /// ⭐ 2026-11-07（owner：「要更彻底的方案」）：桥要**复制到用户目录**，且解析**优先**用复制件。
    ///
    /// 为什么：安装目录里的桥被外部客户端长期占用，Windows 不允许覆盖运行中的 exe ⇒ 更新会卡在
    /// 替换它。复制到 `<app data>/mcp-bin/`（稳定路径）后，自动填给客户端的就是那份 ⇒
    /// 安装器不碰运行中的桥，且**客户端配置不随版本失效**。
    #[test]
    fn copies_bridge_to_user_dir_and_prefers_it() {
        let tag = format!(
            "{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        );
        let root = std::env::temp_dir().join(format!("shuyonote-bridge-copy-{tag}"));
        let res = root.join("resources");
        let app = root.join("appdata");
        let src = res.join("mcp").join(bridge_bin_name());
        std::fs::create_dir_all(src.parent().expect("parent")).unwrap();
        std::fs::write(&src, b"bridge-bytes").unwrap();

        let copy = ensure_bridge_copy_in(&app, Some(&res)).expect("应当复制成功");
        assert!(copy.is_file(), "复制后文件应存在：{copy:?}");
        assert_eq!(std::fs::read(&copy).unwrap(), b"bridge-bytes");
        assert_eq!(
            copy,
            app.join("mcp-bin").join(bridge_bin_name()),
            "副本必须是**稳定路径**（不带版本号）⇒ 客户端配置写一次永久有效"
        );

        // 幂等：再跑一次还是同一路径、内容不变
        let again = ensure_bridge_copy_in(&app, Some(&res)).expect("再跑一次也要成功");
        assert_eq!(again, copy, "重复调用不该换路径");

        // 升级形态：资源里的桥变了 ⇒ 稳定路径上那份要被替换（旧件改名/清掉），路径仍不变
        std::fs::write(&src, b"bridge-bytes-v2-longer").unwrap();
        let updated = ensure_bridge_copy_in(&app, Some(&res)).expect("升级后也要成功");
        assert_eq!(updated, copy, "升级不能换路径（客户端配置不失效）");
        assert_eq!(std::fs::read(&copy).unwrap(), b"bridge-bytes-v2-longer");

        // ⭐ 2026-12-01（MCP 深度检查）：**同尺寸、不同内容**也必须替换 ——
        //   原先只比文件大小 ⇒ 这种"改了几字节"的升级永远换不掉，而客户端配置指向的正是这份副本。
        std::fs::write(&src, b"bridge-bytes-v3-longer").unwrap(); // 与上一版**等长**
        assert_eq!(
            std::fs::metadata(&src).unwrap().len(),
            b"bridge-bytes-v3-longer".len() as u64
        );
        let same_len = ensure_bridge_copy_in(&app, Some(&res)).expect("等长升级也要成功");
        assert_eq!(same_len, copy, "等长升级同样不能换路径");
        assert_eq!(
            std::fs::read(&copy).unwrap(),
            b"bridge-bytes-v3-longer",
            "⛔ 只比大小的实现会在这里静默留在旧内容"
        );

        // 解析优先用用户目录复制件（哪怕资源目录里也有、exe 旁边也有仓库）
        assert_eq!(
            resolve_bridge_from(&root.join("nowhere"), Some(&res), Some(&copy)),
            Some(copy.clone()),
            "用户目录复制件必须优先"
        );

        // ⭐ 2026-12-01（清理）：用户目录里**不再留 Node 桥伴随文件**，且历史残留会被顺手清掉。
        //   资源目录里**故意放上** index.mjs / paths.mjs ⇒ 老实现会复制过来，新实现不许。
        std::fs::write(res.join("mcp").join("index.mjs"), b"legacy").unwrap();
        std::fs::write(res.join("mcp").join("paths.mjs"), b"legacy").unwrap();
        // 模拟历史残留：`index.mjs`（旧实现复制的）、零字节版本标记、旧 exe 备份
        let user_dir = app.join("mcp-bin");
        std::fs::write(user_dir.join("index.mjs"), b"stale").unwrap();
        std::fs::write(user_dir.join("2.0.9"), b"").unwrap();
        std::fs::write(
            user_dir.join(format!("{}.old-123", bridge_bin_name())),
            b"old",
        )
        .unwrap();
        // 用户自己放的文件：⛔ 不许误删
        std::fs::write(user_dir.join("keep-me.txt"), b"mine").unwrap();

        // 旧方案的版本子目录：里面只有桥产物 ⇒ 整目录清掉；用户往里面放过东西 ⇒ 不碰
        let ver_dir = user_dir.join("2.1.8");
        std::fs::create_dir_all(&ver_dir).unwrap();
        std::fs::write(ver_dir.join("index.mjs"), b"old").unwrap();
        let keep_dir = user_dir.join("3.0.0");
        std::fs::create_dir_all(&keep_dir).unwrap();
        std::fs::write(keep_dir.join("mine.txt"), b"user").unwrap();

        // 生产入口的顺序是「先 cleanup，再 ensure」——这里照同一条顺序，避免判据与实现各说各话
        cleanup_user_bridge_dir(&app);
        let cleaned = ensure_bridge_copy_in(&app, Some(&res)).expect("清理那次也要成功");
        assert_eq!(cleaned, copy, "清理不换路径");
        assert!(
            !user_dir.join("index.mjs").exists(),
            "用户目录不该再留 Node 桥伴随文件（旧实现会复制它）"
        );
        assert!(!user_dir.join("2.0.9").exists(), "零字节版本标记该被清掉");
        assert!(
            !user_dir
                .join(format!("{}.old-123", bridge_bin_name()))
                .exists(),
            "旧 exe 备份该被清掉"
        );
        assert!(
            !ver_dir.exists(),
            "旧方案的版本子目录（只含桥产物）该被整目录清掉"
        );
        assert!(
            keep_dir.join("mine.txt").exists(),
            "版本号目录里只要有用户文件就不许删"
        );
        assert!(
            user_dir.join("keep-me.txt").exists(),
            "⛔ 用户自己放的文件不许删（清理只认三类文件名）"
        );

        let _ = std::fs::remove_dir_all(&root);
    }

    /// ⭐ 2026-10-18：**桥必须随包发** —— 三份平台包配置里都要有
    /// `"../tools/shuyonote-mcp/index.mjs": "mcp/index.mjs"`。
    ///
    /// 为什么要有这条：`resolve_bridge_from` 的资源分支只是"能找到就用"，**找不到不会红** ——
    /// 于是打包配置哪天被人删一行，安装版就会永远拿不到 `bridge_path`（面板退回占位文案），
    /// 而所有既有判据照样是绿的。这就是本仓最忌的那族：**行为悄悄变差、没有信号** ✗。
    #[test]
    fn every_platform_bundle_ships_the_bridge() {
        for (name, text, rust_mapping) in [
            (
                "windows",
                include_str!("../tauri.windows.conf.json"),
                "\"../tools/shuyonote-mcp-rust/dist/shuyonote-mcp.exe\": \"mcp/shuyonote-mcp.exe\"",
            ),
            (
                "linux",
                include_str!("../tauri.linux.conf.json"),
                "\"../tools/shuyonote-mcp-rust/dist/shuyonote-mcp\": \"mcp/shuyonote-mcp\"",
            ),
            (
                "macos",
                include_str!("../tauri.macos.conf.json"),
                "\"../tools/shuyonote-mcp-rust/dist/shuyonote-mcp\": \"mcp/shuyonote-mcp\"",
            ),
        ] {
            assert!(
                text.contains("\"../tools/shuyonote-mcp/index.mjs\": \"mcp/index.mjs\""),
                "{name} 的打包配置没有把桥映射到 mcp/index.mjs（安装版会拿不到 bridge_path）✗"
            );
            // ⭐ 2026-10-31（C1/B）：**必须**带上 Rust 桥 exe —— 否则用户机器没有 Node 就永远接不上
            assert!(
                text.contains(rust_mapping),
                "{name} 的打包配置没有带上随包 Rust 桥（{rust_mapping}）✗"
            );
        }
        // 源文件真的在（`include_str!` 的映射指向它 ✓）
        let bridge = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("..")
            .join("tools")
            .join("shuyonote-mcp")
            .join("index.mjs");
        assert!(bridge.is_file(), "桥源文件不在：{bridge:?}");
    }

    /// ⭐ 2026-10-18（装包实测）：Tauri 的 `resource_dir` 来自 `Path::canonicalize` ⇒ Windows 上是
    /// `\\?\C:\...` 设备路径。面板把它原样填进配置片段，用户看到的是一串 `\\\\?\\`。
    /// Node 碰巧认（实测能 initialize），但这不是"对"—— 这里钉死"给人看的路径必须是普通路径"。
    #[test]
    fn publish_port_reports_failure_instead_of_swallowing() {
        // 失败路径：父目录不存在 ⇒ 必须是 **Err**（不许静默成功）
        let bad = std::env::temp_dir()
            .join(format!("shuyonote-port-bad-{}", std::process::id()))
            .join("no-such-dir")
            .join("port");
        let r = publish_port(bad.to_str().unwrap(), 1234);
        assert!(
            r.is_err(),
            "写不进去时必须返回 Err（原先 let _ = 静默吞掉）"
        );
        assert!(
            r.unwrap_err().contains("端口公布文件写不进去"),
            "错误里要带上给用户看的线索"
        );

        // 成功路径：文件内容就是端口号
        let good = std::env::temp_dir().join(format!("shuyonote-port-ok-{}", std::process::id()));
        publish_port(good.to_str().unwrap(), 4321).unwrap();
        assert_eq!(std::fs::read_to_string(&good).unwrap(), "4321");
        let _ = std::fs::remove_file(&good);
    }
    fn verbatim_paths_are_shown_as_plain_paths() {
        assert_eq!(
            display_path(std::path::Path::new(
                r"\\?\C:\Users\x\ShuyoNote\mcp\index.mjs"
            )),
            r"C:\Users\x\ShuyoNote\mcp\index.mjs",
            "`\\\\?\\C:\\…` 必须折回 `C:\\…`（安装版面板的配置片段就是这条）"
        );
        assert_eq!(
            display_path(std::path::Path::new(r"\\?\UNC\srv\share\index.mjs")),
            r"\\srv\share\index.mjs",
            "网络盘：`\\\\?\\UNC\\srv\\share` 必须折回 `\\\\srv\\share`"
        );
        assert_eq!(
            display_path(std::path::Path::new(r"C:\plain\path.mjs")),
            r"C:\plain\path.mjs",
            "普通路径**不许**被改动"
        );
    }
}

#[cfg(test)]
mod switch_tests {
    use super::*;

    /// `<数据目录>/mcp` 里那两个文件的存档 ✓（只碰这两个 ✓；`port` 是运行期产物、不存档 ✓）。
    fn snapshot() -> (Option<Vec<u8>>, Option<Vec<u8>>) {
        let rd = |p: Option<PathBuf>| p.and_then(|p| std::fs::read(p).ok());
        (rd(config_path()), rd(token_path()))
    }

    /// 原样还回去 ✓（**无论测试目录还是别的目录** —— `ensure_test_app_data_dir()` 是幂等的，
    /// 若被别的测试先占成了真实目录，这一步保证不动用户的配置 ✓）。
    fn restore(snap: (Option<Vec<u8>>, Option<Vec<u8>>)) {
        let wr = |p: Option<PathBuf>, b: Option<Vec<u8>>| {
            if let (Some(p), Some(b)) = (p, b) {
                let _ = std::fs::write(p, b);
            }
        };
        wr(config_path(), snap.0);
        wr(token_path(), snap.1);
    }

    /// ⭐ 工单 Task 6：**关过再开 ⇒ 换新令牌**（旧的那枚立刻作废 ✓）；而"配置本来就开着"时
    /// （＝ App 重启那条路 ✓）**不许换**（否则用户粘给 agent 的配置每次重启都失效 ✗）。
    #[test]
    fn switch_lifecycle_rotates_token_on_reopen_but_not_on_restart() {
        let _dir = crate::db::ensure_test_app_data_dir();
        if let Some(d) = mcp_dir() {
            let _ = std::fs::create_dir_all(d);
        }
        let snap = snapshot();
        // 先归零：别的测试或上一次跑可能留了"开着"的状态 ✓
        let _ = set_enabled(false);

        // ① 开 ⇒ 监听**真起来** ＋ 有一枚令牌
        let s1 = set_enabled(true).expect("开开关");
        assert!(s1.running, "开着时必须真在听 ✓（工单 Task 6）");
        assert!(s1.port.is_some(), "开着时要有端口 ✓");
        let t1 = s1.token.clone().expect("开着必须有令牌 ✓");

        // ② 关 ⇒ `is_enabled()` 假（⇒ 每个请求会被 `disabled` 拒 ✓）＋ 端口文件被删 ✓
        set_enabled(false).expect("关开关");
        assert!(
            !is_enabled(),
            "关掉之后 `is_enabled()` 必须为假 ⇒ 请求会被 `disabled` 拒 ✓"
        );
        assert!(
            port_path().map(|p| !p.exists()).unwrap_or(true),
            "关掉要删端口文件 ✓（桥照着它连 ⇒ 文件在就说明还在听 ✗）"
        );

        // ③ **关过再开** ⇒ 换一枚新令牌 ✓（← 这一条就是"旧 token 仍可连 ⇒ 红" ✓）
        let s2 = set_enabled(true).expect("再开");
        let t2 = s2.token.clone().expect("再开必须有令牌 ✓");
        assert_ne!(
            t1, t2,
            "关过再开必须换新令牌 ✗ —— 不换的话，关掉前发出去的那枚还能用 ⇒ 这条判据要红 ✓"
        );

        // ④ 但"配置本来就开着时再调一次"（＝ App 重启那条路 ✓）**不许**换 ✓
        let s3 = set_enabled(true).expect("再调一次");
        assert_eq!(
            s3.token.as_deref(),
            Some(t2.as_str()),
            "配置本来就开着时不换令牌 ✓（一换，用户粘给 agent 的配置每次重启就失效 ✗）"
        );

        // 收尾：关掉 ＋ 把存档还回去 ✓
        let _ = set_enabled(false);
        restore(snap);
    }
}
