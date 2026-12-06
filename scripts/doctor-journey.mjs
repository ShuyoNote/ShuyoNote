#!/usr/bin/env node
// scripts/doctor-journey.mjs
//
// 体检的「用户旅程」一层：用 **MCP 当手**驱动**真机 App**，走一遍读/搜/写（演练）三条路。
//
// 为什么不建页再删：
//   删除是**破坏性写**，会弹应用内确认框（AI 不能替用户点）⇒ 旅程若真建页，必然留垃圾或卡住。
//   所以这一层只用**零副作用**的动作证明"路是通的"：
//     · 读：pages/list → blocks.list → pages.search（真数据）
//     · 写：pages.create **dryRun**（应用会真校验参数/权限/空间，但不产草稿、不落库）
//     · 审计：audit.tail 必须能看到刚才那几次调用（证明"成功也留痕"）
//     · 副作用核验：pages.count 与开始时**相等**（少一条/多一条都算失败）
//
// 退出码：0 通过 ｜ 1 有发现 ｜ 2 环境不具备（App 没开 / MCP 通道没开）
//
// 用法：node scripts/doctor-journey.mjs
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import http from "node:http";

const APPDATA = process.env.APPDATA || "";
const DIR = APPDATA ? join(APPDATA, "cn.shuyo.shuyonote", "mcp") : "";

const results = [];
const rec = (name, state, detail, ms) => {
  results.push({ name, state, detail, ms });
  const icon = state === "ok" ? "✅" : state === "bad" ? "❌" : "⏭";
  const t = ms === undefined ? "" : `（${ms}ms）`;
  console.log(`${icon} [旅程] ${name}${t} —— ${String(detail).slice(0, 160)}`);
};

function endpoint() {
  const portFile = join(DIR, "port");
  const tokenFile = join(DIR, "token");
  if (!existsSync(portFile) || !existsSync(tokenFile)) {
    return { ok: false, why: `读不到 ${portFile} / ${tokenFile} —— App 里的「外部 AI 接入」开关是不是没开？` };
  }
  const port = Number(readFileSync(portFile, "utf8").trim());
  const token = readFileSync(tokenFile, "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)[0];
  if (!Number.isFinite(port) || !token) return { ok: false, why: "端口/令牌文件内容不合法" };
  return { ok: true, port, token };
}

function call(ep, method, args = {}, timeoutMs = 8000) {
  const body = JSON.stringify({ method, args });
  return new Promise((resolve) => {
    const req = http.request(
      {
        host: "127.0.0.1",
        port: ep.port,
        path: "/call",
        method: "POST",
        headers: {
          Origin: `http://127.0.0.1:${ep.port}`,
          Host: `127.0.0.1:${ep.port}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          Authorization: `Bearer ${ep.token}`,
        },
        timeout: timeoutMs,
      },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, json: null, raw: data.slice(0, 200) });
          }
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", (e) => resolve({ status: 0, error: String(e) }));
    req.write(body);
    req.end();
  });
}

const ep = endpoint();
if (!ep.ok) {
  rec("MCP 通道", "skip", ep.why);
  console.log(`\n结果：环境不具备（exit 2）—— 这一层**没查**，不算通过`);
  process.exit(2);
}

const timed = async (name, fn) => {
  const t0 = Date.now();
  const r = await fn();
  rec(name, r.state, r.detail, Date.now() - t0);
  return r;
};

// ① 读：当前空间/页数
const count0 = await timed("pages.count（基线）", async () => {
  const r = await call(ep, "pages.count");
  // ⚠️ 2026-12-06：App 没在跑时端口文件是**旧的** ⇒ 别把六步都判红，直接归"环境不具备"。
  if (r.status === 0) {
    return { state: "skip", detail: `连不上 App（端口文件可能已过期）：${String(r.error ?? "").slice(0, 90)}` };
  }
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status} ${JSON.stringify(r.json ?? r.error).slice(0, 120)}` };
  const n = typeof r.json.result === "number" ? r.json.result : r.json.result?.count;
  return { state: "ok", detail: `当前空间 ${n} 页`, n };
});
const before = count0.n;

// App 没在跑 ⇒ 后面五步一条也查不了：直接收工（**没查过 ≠ 通过**），别刷五条红。
if (count0.state === "skip") {
  console.log(`\n旅程读数：环境不具备 —— ${count0.detail}`);
  console.log("结果：环境不具备（exit 2）—— 这一层**没查**，不算通过");
  process.exit(2);
}

const cur = await timed("page_current（当前打开页）", async () => {
  const r = await call(ep, "page.current");
  if (r.status === 403) {
    const why = JSON.stringify(r.json?.error ?? r.json ?? "").slice(0, 140);
    return { state: "skip", detail: `403（该授权档不含此能力）：${why}`, id: null };
  }
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status} ${JSON.stringify(r.json?.error ?? "").slice(0, 100)}` };
  const p = r.json.result;
  return { state: "ok", detail: p?.id ? `当前页「${p.title ?? "?"}」` : "没有打开的页（不算失败）", id: p?.id ?? null };
});

if (cur.id) {
  await timed("blocks.list（真读页面结构）", async () => {
    const r = await call(ep, "blocks.list", { pageId: cur.id });
    if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status} ${JSON.stringify(r.json?.error ?? "").slice(0, 100)}` };
    const n = Array.isArray(r.json.result) ? r.json.result.length : 0;
    return { state: "ok", detail: `${n} 个顶层块` };
  });
}

// ② 搜：真跑一次全文搜索
await timed("pages.search（真全文搜索）", async () => {
  const r = await call(ep, "pages.search", { q: "的" });
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status}` };
  const hits = r.json.result?.matched ?? r.json.result?.results?.length ?? 0;
  return { state: "ok", detail: `命中 ${hits} 条（只验证通路，不看内容对不对）` };
});

// ③ 写：dryRun —— 应用真校验，但不落库、不产草稿
await timed("pages.create dryRun（写路径演练）", async () => {
  const r = await call(ep, "pages.create", { title: "体检探针（dryRun，不落库）", dryRun: true });
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status} ${JSON.stringify(r.json?.error ?? "").slice(0, 120)}` };
  const txt = JSON.stringify(r.json.result);
  const noDraft = !/"draftId"/.test(txt);
  const isDry = /"dryRun":\s*true/.test(txt);
  return isDry && noDraft
    ? { state: "ok", detail: "同步受理、未产草稿（写路径通，且零副作用）" }
    : { state: "bad", detail: `dryRun 行为不符：${txt.slice(0, 120)}` };
});

// ④ 审计：刚才那几次调用必须留痕
await timed("audit.tail（成功也留痕）", async () => {
  const r = await call(ep, "audit.tail", { limit: 8 });
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status}` };
  const rows = Array.isArray(r.json.result) ? r.json.result : [];
  const names = rows.map((x) => x.capabilityId || x.tool).filter(Boolean);
  // ⚠️ dryRun 按设计**不写审计**（响应里明写「审计也不加」）⇒ 只核读调用
  const seen = ["pages.count", "pages.search"].filter((k) => names.some((n) => String(n).startsWith(k)));
  return seen.length === 2
    ? { state: "ok", detail: `最近 ${rows.length} 条里能看到 ${seen.join(" / ")}（dryRun 不写审计，属设计）` }
    : { state: "bad", detail: `审计里看不到读调用（看到：${names.slice(0, 5).join("、") || "空"}）` };
});

// ⑤ 副作用核验：页数必须不变
await timed("副作用核验（页数不变）", async () => {
  const r = await call(ep, "pages.count");
  if (r.status !== 200 || !r.json?.ok) return { state: "bad", detail: `HTTP ${r.status}` };
  const n = typeof r.json.result === "number" ? r.json.result : r.json.result?.count;
  return n === before ? { state: "ok", detail: `仍为 ${n} 页（旅程零副作用）` } : { state: "bad", detail: `页数变了：${before} → ${n}` };
});

const bad = results.filter((r) => r.state === "bad");
const ok = results.filter((r) => r.state === "ok");
console.log(`\n旅程读数：通过 ${ok.length} ｜ 有发现 ${bad.length} ｜ 耗时合计 ${results.reduce((a, b) => a + (b.ms ?? 0), 0)}ms`);
console.log(`结果：${bad.length ? "有发现（exit 1）" : "通过（exit 0）"}`);
process.exit(bad.length ? 1 : 0);
