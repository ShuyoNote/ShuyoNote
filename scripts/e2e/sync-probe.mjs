#!/usr/bin/env node
// 自主同步测试探针：本机 App 的 MCP 通道读写页面 + 可选打开页面。
//
// 用途：三机 E2E 测试时，driver 与 peer 用同一条命令读写同一个页面，不靠人点 UI。
// ⚠️ 只用于测试空间/测试页；不要指向业务页面。
//
// 用法（在装有 ShuyoNote 的机器上，App 正在运行）：
//   node scripts/e2e/sync-probe.mjs list
//   node scripts/e2e/sync-probe.mjs create --title AUTOTEST-... --content "hello"
//   node scripts/e2e/sync-probe.mjs get --page <id>
//   node scripts/e2e/sync-probe.mjs update --page <id> --content "marker ..."
//   node scripts/e2e/sync-probe.mjs open --page <id>
//   node scripts/e2e/sync-probe.mjs delete --page <id>
//
// 依赖：App 的 MCP 宿主面已开启（设置 → AI 接入 → 打开外部接入），token/port 在 App 数据目录的 mcp/。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const APP = process.platform === "win32"
  ? join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "cn.shuyo.shuyonote")
  : join(homedir(), "Library", "Application Support", "cn.shuyo.shuyonote");
const DEFAULT_MCP = process.env.SHUYONOTE_MCP_DIR ?? join(APP, "mcp");

function argsOf(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[k] = v;
    } else out._.push(a);
  }
  return out;
}
const A = argsOf(process.argv.slice(2));
const SPACE = A.space ? { spaceId: A.space } : {};

function mcpConfig() {
  const dir = A["mcp-dir"] ?? DEFAULT_MCP;
  const portFile = join(dir, "port");
  const tokenFile = join(dir, "token");
  if (!existsSync(portFile) || !existsSync(tokenFile)) {
    throw new Error(`读不到 MCP 配置：${dir}；App 是否在运行、外部接入是否打开？`);
  }
  return { dir, port: readFileSync(portFile, "utf8").trim(), token: readFileSync(tokenFile, "utf8").split(/\r?\n/)[0].trim() };
}

async function call(method, args = {}) {
  const { port, token } = mcpConfig();
  const r = await fetch(`http://127.0.0.1:${port}/call`, {
    method: "POST",
    headers: { Host: `127.0.0.1:${port}`, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ method, args }),
  });
  const text = await r.text();
  let j;
  try { j = JSON.parse(text); } catch { throw new Error(`MCP 返回非 JSON：${text.slice(0, 300)}`); }
  if (!r.ok || j.ok === false) throw new Error(`MCP ${method} 失败：${JSON.stringify(j).slice(0, 800)}`);
  return j.result;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitPage(id, pred, ms = 8000) {
  const end = Date.now() + ms;
  let last = null;
  while (Date.now() < end) {
    try {
      const p = await call("pages.get", { id, includeAnchors: false, ...SPACE });
      last = p;
      if (pred(p)) return p;
    } catch (e) { last = String(e); }
    await sleep(250);
  }
  throw new Error(`等页面 ${id} 超时：${JSON.stringify(last).slice(0, 800)}`);
}

async function findPageByTitle(title, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const rows = await call("pages.list", { limit: 200 });
    const list = Array.isArray(rows) ? rows : rows?.pages ?? [];
    const hit = list.find((p) => (p.title ?? "").trim() === title.trim());
    if (hit?.id) return hit;
    await sleep(300);
  }
  throw new Error(`找不到标题为「${title}」的页（等落库超时）`);
}

async function main() {
  const cmd = (A._[0] ?? "list").toLowerCase();
  if (cmd === "list") {
    const rows = await call("pages.list", { limit: Number(A.limit ?? 30), ...SPACE });
    console.log(JSON.stringify(rows, null, 2));
    return;
  }
  if (cmd === "get") {
    const p = await call("pages.get", { id: A.page, includeAnchors: false, ...SPACE });
    console.log(JSON.stringify(p, null, 2));
    return;
  }
  if (cmd === "create") {
    const title = A.title ?? `AUTOTEST-${Date.now()}`;
    const content = A.content ?? `AUTOTEST-CREATED-${Date.now()}`;
    await call("pages.create", { title, content });
    const page = await findPageByTitle(title);
    console.log(JSON.stringify({ id: page.id, title: page.title }, null, 2));
    return;
  }
  if (cmd === "update") {
    if (!A.page) throw new Error("update 需要 --page <id>");
    const marker = A.content ?? A.marker;
    if (!marker) throw new Error("update 需要 --content <文本> 或 --marker <文本>");
    await call("pages.update", { id: A.page, content: marker, ...SPACE });
    const p = await waitPage(A.page, (x) => `${x.content_text ?? ""}\n${x.content_json ?? ""}`.includes(marker));
    console.log(JSON.stringify({ id: A.page, verified: true, content: p.content }, null, 2));
    return;
  }
  if (cmd === "append") {
    if (!A.page) throw new Error("append 需要 --page <id>");
    const marker = A.content ?? A.marker;
    if (!marker) throw new Error("append 需要 --content <文本> 或 --marker <文本>");
    // 加法写入不走 MCP 覆盖确认（needs_confirmation 只拦 pages.update / 删除类）。
    await call("blocks.append", { pageId: A.page, text: marker, ...SPACE });
    const p = await waitPage(A.page, (x) => `${x.content_text ?? ""}\n${x.content_json ?? ""}`.includes(marker));
    console.log(JSON.stringify({ id: A.page, appended: true, verified: true }, null, 2));
    return;
  }
  if (cmd === "open") {
    if (!A.page) throw new Error("open 需要 --page <id>");
    const url = `shuyonote://page/${encodeURIComponent(A.page)}`;
    if (process.platform === "darwin") execFileSync("open", [url], { stdio: "inherit" });
    else if (process.platform === "win32") execFileSync("cmd", ["/c", "start", "", url], { stdio: "inherit" });
    else execFileSync("xdg-open", [url], { stdio: "inherit" });
    console.log(JSON.stringify({ opened: A.page, url }, null, 2));
    return;
  }
  if (cmd === "delete") {
    if (!A.page) throw new Error("delete 需要 --page <id>");
    await call("nodes.delete", { id: A.page, ...SPACE });
    console.log(JSON.stringify({ deleted: A.page }, null, 2));
    return;
  }
  throw new Error(`未知命令 ${cmd}；有：list/get/create/update/open/delete`);
}

main().catch((e) => { console.error(`sync-probe: ${e instanceof Error ? e.message : String(e)}`); process.exit(1); });
