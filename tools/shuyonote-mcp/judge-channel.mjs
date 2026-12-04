#!/usr/bin/env node
// tools/shuyonote-mcp/judge-channel.mjs —— 桥的**转发面**判据（M1 · Task 4，2026-10-06 改方向 ✓）
//
// ⚠️ **为什么改方向**：这一条原先测的是「桥自己起的那个服务端」✗
//    （默认关／坏 Origin 拒／错 token 拒／关闸后旧 token 失效 —— 那四条现在是 **App 那半**的判据 ✓，
//     见 `scripts/check-mcp-host-channel.mjs` 与 `src-tauri/src/mcp_channel.rs`）。
//    而施工单 §1 写的架构是「**哑桥只转发** MCP ⇄ 本机通道」✓ ⇒ 桥是**客户端**、App 是服务端 ✓。
//    两半都写成服务端时，一跳都走不通 ✗（`tools/list` 只能空着、`tools/call` 报"宿主面未接线"✗，
//    而那时 6 条判据**全绿** —— 判据盖不到"方向"这一格 ✓，这正是本次纠正的来由）。
//    ⇒ 本条改为钉**桥这一侧**的五件事（都真起进程，不是读源码 ✓）：
//      ① 没配连接信息 ⇒ `tools/call` **如实报"通道未开"**（⛔ 不许静默当"有 0 个工具" ✗）；
//      ② 端口文件指向没人监听的地方 ⇒ 如实报"连不上"，且**不卡死**；
//      ③ 有一个真的 App 通道（夹具）⇒ `tools/list` 把**App 给的清单原样**翻成 MCP 工具 ✓；
//      ④ `tools/call` 转发的是 `{method: <能力 id>, args: <原样参数>}` ＋ `Authorization: Bearer <token>` ✓，
//         结果包成 MCP 的 `content[]` ✓；**App 拒绝时如实带回**（桥不吞、不自己判权限 ✗）；
//      ⑤ 全程 **stdout 只许协议行**（每一行都能 JSON.parse ✓）；一切日志走 stderr ✓。
//
// 退出码：0 全过 ／ 1 有发现 ／ 2 环境不具备（**不算通过** ✗）
// 用法：node tools/shuyonote-mcp/judge-channel.mjs
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";

const HERE = dirname(fileURLToPath(import.meta.url));
const BRIDGE = join(HERE, "index.mjs");
import { defaultMcpDir, resolveEndpointFiles } from "./paths.mjs";
// ⚠️ 夹具用**真生成物**（唯一真相源 ✓）：`capabilities/mcp-tools.json` 是**裸数组** ✓
const REAL_TOOLS = JSON.parse(readFileSync(join(HERE, "..", "..", "capabilities", "mcp-tools.json"), "utf8"));

let pass = 0;
let fail = 0;
const ok = (cond, msg) => {
  if (cond) { pass++; console.log("  ✓ " + msg); } else { fail++; console.log("  ✗ " + msg); }
};

/** 起桥（stdio 管道 ✓），喂若干行 JSON-RPC，收 stdout/stderr；返回解析好的 stdout 行。 */
function runBridge({ env, lines, timeoutMs = 6000 }) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [BRIDGE], {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => { out += d.toString("utf8"); });
    child.stderr.on("data", (d) => { err += d.toString("utf8"); });
    child.stdin.write(lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
    const t = setTimeout(() => { try { child.kill(); } catch { /* ignore */ } }, timeoutMs);
    child.on("close", (code) => {
      clearTimeout(t);
      const parsed = out.split("\n").filter((l) => l.trim()).map((l) => {
        try { return { okJson: true, value: JSON.parse(l) }; } catch { return { okJson: false, raw: l }; }
      });
      resolve({ out, err, code, parsed });
    });
    setTimeout(() => { try { child.stdin.end(); } catch { /* ignore */ } }, 50);
  });
}

const dir = mkdtempSync(join(tmpdir(), "shuyonote-mcp-judge-"));
const portFile = join(dir, "port");
const tokenFile = join(dir, "token");
const TOKEN = "judge-token-abcdef";
writeFileSync(tokenFile, TOKEN + "\nread:pages\n", "utf8");

try {
  console.log("MCP 桥的转发面判据（真起进程 ✓）");

  // ---------- ① 没配连接信息 ⇒ 如实报"通道未开" ----------
  // ⚠️ 2026-10-18：桥现在**默认去应用数据目录找** ⇒ "没配"必须用 `SHUYONOTE_MCP_HOME`
  //    指到一个**空目录**（否则会读到这台机器上真在跑的 App，判据就不确定了 ✗）。
  {
    const emptyHome = mkdtempSync(join(tmpdir(), "shuyonote-mcp-empty-"));
    const r = await runBridge({
      env: { SHUYONOTE_MCP_HOME: emptyHome },
      lines: [{ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "pages_search", arguments: { q: "x" } } }],
    });
    rmSync(emptyHome, { recursive: true, force: true });
    const line = r.parsed[0];
    ok(r.parsed.length > 0 && r.parsed.every((p) => p.okJson), "stdout 每一行都是合法 JSON（协议纯净 ✓）");
    ok(!!line && !!line.value.error, "没配连接信息时 tools/call 回的是 **error**（不是空 result ✓）");
    ok(String(line?.value?.error?.message || "").includes("通道未开"), `错误里说清原因（拿到：${line?.value?.error?.message}）`);
  }

  // ---------- ①b 路径解析优先级（纯函数，不起进程） ----------
  {
    const base = resolveEndpointFiles({ env: { SHUYONOTE_MCP_HOME: "/tmp/shuyo-home" } });
    ok(base.portFile.endsWith("port") && base.tokenFile.endsWith("token"), "只给 HOME ⇒ 在它下面找 port/token ✓");
    const over = resolveEndpointFiles({
      env: { SHUYONOTE_MCP_HOME: "/tmp/shuyo-home", SHUYONOTE_MCP_TOKEN_FILE: "/x/t" },
    });
    ok(over.tokenFile === "/x/t" && over.portFile.endsWith("port"), "单独覆盖 token 仍然优先（另一项回落到 HOME ✓）");
    const win = defaultMcpDir({ platform: "win32", env: { APPDATA: "C:\\Users\\u\\AppData\\Roaming" } });
    ok(/cn\.shuyo\.shuyonote[\\/]mcp$/.test(win), `Windows 默认目录按 %APPDATA% 算（拿到：${win}）`);
    const mac = defaultMcpDir({ platform: "darwin", home: "/Users/u" });
    ok(
      /Library[\\/]Application Support[\\/]cn\.shuyo\.shuyonote[\\/]mcp$/.test(mac),
      `macOS 默认目录按 Application Support 算（拿到：${mac}）`,
    );
  }

  // ---------- ② 端口文件存在但没人监听 ⇒ 如实报错、不卡死 ----------
  {
    writeFileSync(portFile, "9\n", "utf8"); // 9 = discard：本机不会有人听
    const r = await runBridge({
      env: { SHUYONOTE_MCP_PORT_FILE: portFile, SHUYONOTE_MCP_TOKEN_FILE: tokenFile },
      lines: [{ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "pages_search", arguments: {} } }],
      timeoutMs: 8000,
    });
    const line = r.parsed[0];
    ok(!!line && !!line.value.error, "端口没人听时回的是 error ✓（不是静默成功 ✓）");
    ok(/连不上|通道未开/.test(String(line?.value?.error?.message || "")), `错误里说清是"连不上"（拿到：${line?.value?.error?.message}）`);
  }

  // ---------- ③④⑤ 起一个**假 App 通道**（夹具 ✓）⇒ 真转发 ----------
  const seen = [];
  const fake = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      const parsed = JSON.parse(body || "{}");
      seen.push({ method: parsed.method, args: parsed.args, auth: req.headers.authorization, host: req.headers.host, url: req.url });
      if (parsed.method === "__tools_list") {
        // ⚠️ **吐真生成物**（`capabilities/mcp-tools.json`，裸数组 ✓）——
        //    上一版夹具自己编了个 `{tools:[…]}` ✗ ⇒ 真形状是裸数组时桥读出来是 0 条 ✗，
        //    而判据照样全绿（夹具与真值不一致）✓。夹具一旦自己编形状，就挡不住这种漂移 ✗。
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, result: REAL_TOOLS }));
        return;
      }
      if (parsed.method === "pages.search") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, result: { hits: [{ id: "p1", title: "命中" }] } }));
        return;
      }
      // 别的调用：**如实拒绝**（模拟 App 判权限不过 ✓ —— 桥必须原样带回 ✗ 不许吞 ✓）
      res.writeHead(403, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "permission_denied: 缺 read:pages" }));
    });
  });
  await new Promise((r) => fake.listen(0, "127.0.0.1", r));
  writeFileSync(portFile, String(fake.address().port) + "\n", "utf8");

  {
    const r = await runBridge({
      env: { SHUYONOTE_MCP_PORT_FILE: portFile, SHUYONOTE_MCP_TOKEN_FILE: tokenFile },
      lines: [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
        { jsonrpc: "2.0", id: 2, method: "tools/list" },
        { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "pages_search", arguments: { q: "命" } } },
        // ⚠️ 这一条要用**清单里真有**的工具（`files_read` ✓）—— 夹具会拒它（模拟 App 判权限不过 ✓）；
        //    用清单外的名字只会测出"未知工具"✗（那是另一条路径 ✓）
        { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "files_read", arguments: { id: "f1" } } },
      ],
      timeoutMs: 8000,
    });
    ok(r.parsed.length >= 4 && r.parsed.every((p) => p.okJson), "全程 stdout 只有协议行（4 条请求 ⇒ 每行都 JSON.parse 得动 ✓）");
    const byId = new Map(r.parsed.map((p) => [p.value?.id, p.value]));
    ok(byId.get(1)?.result?.serverInfo?.name === "shuyonote-bridge", "initialize 回了 serverInfo ✓");
    const tools = byId.get(2)?.result?.tools || [];
    ok(tools.length === REAL_TOOLS.length, `tools/list 条数 = 生成物条数（桥 ${tools.length} / 生成物 ${REAL_TOOLS.length} ✓）`);
    ok(tools[0]?.name === REAL_TOOLS[0]?.name, `第一条也对得上（${tools[0]?.name} === ${REAL_TOOLS[0]?.name} ✓）`);
    ok(
      tools[0]?.["x-shuyonote-capability"] === REAL_TOOLS[0]?.capabilityId,
      `工具上带回了能力 id（${tools[0]?.["x-shuyonote-capability"]} === ${REAL_TOOLS[0]?.capabilityId} ✓，调用时按它转发 ✓）`,
    );
    const callRes = byId.get(3)?.result?.content;
    ok(Array.isArray(callRes) && String(callRes[0]?.text || "").includes("命中"), "tools/call 把 App 的结果包成 content[] 回给 agent ✓");
    ok(
      String(byId.get(4)?.error?.message || "").includes("permission_denied"),
      `App 拒绝时桥**如实带回**（拿到：${byId.get(4)?.error?.message}）—— 桥不自己判权限 ✗`,
    );
    const listCall = seen.find((s) => s.method === "__tools_list");
    const realCall = seen.find((s) => s.method === "pages.search");
    ok(!!listCall && !!realCall, "夹具收到两次真请求：清单一次 ＋ 调用一次 ✓");
    ok(
      realCall?.url === "/call",
      `转发到的是 **/call**（拿到 ${realCall?.url}）—— 宿主面只认这个路径 ✓，写成 \`/\` 会 404 \`not_found\` ✗`,
    );
    ok(realCall?.args?.q === "命", "转发时**参数原样**带上（没有被桥改写 ✓）");
    ok(
      String(realCall?.auth || "") === "Bearer " + TOKEN,
      "转发带 `Authorization: Bearer <token>`（token 由桥从文件读、**校验在 App** ✓）",
    );
    ok(/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(String(realCall?.host || "")), `Host 是回环（拿到 ${realCall?.host} ✓）`);
  }

  // ---------- ⑥ 不写任何路径 ⇒ 桥自己按 HOME/平台默认找到（连接器商店的形状） ----------
  {
    const home = mkdtempSync(join(tmpdir(), "shuyonote-mcp-home-"));
    writeFileSync(join(home, "port"), String(fake.address().port) + "\n", "utf8");
    writeFileSync(join(home, "token"), TOKEN + "\n", "utf8");
    const r = await runBridge({
      env: { SHUYONOTE_MCP_HOME: home, SHUYONOTE_MCP_PORT_FILE: "", SHUYONOTE_MCP_TOKEN_FILE: "" },
      lines: [{ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "pages_search", arguments: { q: "命" } } }],
      timeoutMs: 8000,
    });
    rmSync(home, { recursive: true, force: true });
    const line = r.parsed[0];
    ok(
      String(line?.value?.result?.content?.[0]?.text || "").includes("命中"),
      "只给 `SHUYONOTE_MCP_HOME` ⇒ 桥自己找到 port/token 并真连上（商店版 mcp.json 不用写路径 ✓）",
    );
  }

  await new Promise((r) => fake.close(r));

  // ---------- ⑦ 通道**没开**：tools/list 必须回错误，不许回空清单 ----------
  //   来由（2026-12-04 真机实测）：回 `{"tools":[]}` 时客户端界面只有"0 个工具"，原因只在 stderr，
  //   用户分不清"没开通道"与"这应用没工具"。改成 error 后客户端会直接显示这句原因。
  {
    const dead = mkdtempSync(join(tmpdir(), "shuyonote-mcp-dead-"));
    const r = await runBridge({
      env: {
        SHUYONOTE_MCP_PORT_FILE: join(dead, "no-such-port"),
        SHUYONOTE_MCP_TOKEN_FILE: join(dead, "no-such-token"),
      },
      lines: [
        { jsonrpc: "2.0", id: 1, method: "tools/list" },
        { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "pages_list", arguments: {} } },
      ],
      timeoutMs: 8000,
    });
    rmSync(dead, { recursive: true, force: true });
    const byId = new Map(r.parsed.map((p) => [p.value?.id, p.value]));
    const listErr = String(byId.get(1)?.error?.message || "");
    ok(
      listErr.length > 0 && /读不到端口文件|通道|外部 AI 接入/.test(listErr),
      `通道没开（port 文件不存在）⇒ tools/list 回**错误**（拿到：${listErr.slice(0, 80)}）—— 不许回空清单`,
    );
    ok(
      !byId.get(1)?.result,
      "同一响应里不许再带 result（空清单 = '这应用没工具'，会误导客户端）",
    );
    const callErr = String(byId.get(2)?.error?.message || "");
    ok(callErr.length > 0, `通道没开时 tools/call 也回错误（拿到：${callErr.slice(0, 60)}）`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

console.log(`\n[结果] ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
