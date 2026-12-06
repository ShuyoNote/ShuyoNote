#!/usr/bin/env node
// scripts/doctor.mjs
//
// 「跑起来健不健康」——与 `pnpm verify`（代码门禁）分开：体检看的是**这台机器上的真实数据与真实通道**。
//
// 三档：
//   node scripts/doctor.mjs --quick            # ~40s：库完整性 + 附件落地 + 通道 + 日志异常
//   node scripts/doctor.mjs --fast             # 另跑一遍默认门禁（pnpm verify，~2-4 分钟）
//   node scripts/doctor.mjs --full             # 另跑 browser/mobile（需要 dev server + Chromium）
//
// 口径（与本仓门禁一致）：
//   · 三态：通过 / 有发现 / 环境不具备（**跳过 ≠ 通过**，末行单独列出"这次没查过什么"）
//   · 只读：不写任何库、不删任何文件；报告写到 _tmp/doctor/<时间戳>/
//   · 只报红：每项一行结论；有发现时打印逐条明细
//
// 退出码：0 全部通过 ｜ 1 有发现 ｜ 2 环境不具备（一个能查的都没有）
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const APPDATA = process.env.APPDATA || "";
const DATA = APPDATA ? join(APPDATA, "cn.shuyo.shuyonote") : "";
const SPACES = DATA ? join(DATA, "spaces") : "";
const QUICK = process.argv.includes("--quick") || (!process.argv.includes("--fast") && !process.argv.includes("--full"));
const FAST = process.argv.includes("--fast");
const FULL = process.argv.includes("--full");

const results = [];
const rec = (layer, name, state, detail) => {
  results.push({ layer, name, state, detail: String(detail ?? "").slice(0, 400) });
  const icon = state === "ok" ? "✅" : state === "bad" ? "❌" : "⏭";
  console.log(`${icon} [${layer}] ${name} —— ${String(detail ?? "").slice(0, 160)}`);
};

// ─────────────────────────── L3 数据：库完整性 + 附件落地 ───────────────────────────
function sqliteCli() {
  const c = spawnSync("sqlite3", ["-version"], { encoding: "utf8" });
  return c.status === 0 ? "sqlite3" : null;
}

function probeDatabases() {
  if (!existsSync(SPACES)) {
    rec("数据", "空间库目录", "skip", `找不到 ${SPACES}（这台机器还没跑过应用？）`);
    return;
  }
  const cli = sqliteCli();
  const dbs = readdirSync(SPACES).filter((f) => f.endsWith(".db"));
  if (dbs.length === 0) {
    rec("数据", "空间库", "skip", "目录里没有 .db");
    return;
  }
  if (!cli) {
    rec("数据", "库完整性", "skip", `${dbs.length} 个库：本机没有 sqlite3 CLI ⇒ **没查**（不算通过）`);
    return;
  }
  const bad = [];
  const encrypted = [];
  let checked = 0;
  for (const f of dbs) {
    const p = join(SPACES, f);
    // 加密空间（SQLCipher）用裸 sqlite3 打不开 —— 那是**正常**的，不是坏库。
    // 判据：文件头不是 "SQLite format 3\0" ⇒ 加密/非明文库 ⇒ 记为跳过（附原因），不算发现。
    let header = "";
    try {
      header = readFileSync(p, { flag: "r" }).subarray(0, 16).toString("latin1");
    } catch {
      bad.push(`${f}: 连读都读不了`);
      continue;
    }
    if (!header.startsWith("SQLite format 3")) {
      encrypted.push(f);
      continue;
    }
    try {
      const out = execFileSync(cli, [p, "PRAGMA quick_check;"], { encoding: "utf8", timeout: 20000 }).trim();
      checked += 1;
      if (out !== "ok") bad.push(`${f}: ${out.slice(0, 80)}`);
    } catch (e) {
      bad.push(`${f}: 读不了（${String(e).slice(0, 60)}）`);
    }
  }
  rec(
    "数据",
    "库完整性（PRAGMA quick_check）",
    bad.length ? "bad" : "ok",
    bad.length
      ? `${bad.length}/${dbs.length} 个库有问题：${bad.slice(0, 3).join(" ｜ ")}`
      : `${checked} 个明文库全部 ok` + (encrypted.length ? `；${encrypted.length} 个加密库（裸 sqlite3 打不开属正常，未查）` : ""),
  );

  // 附件：库里登记了、盘上没有字节（"未下载"是正常态，但**结构性缺失**不是）
  try {
    const p = join(SPACES, dbs[0]);
    const rows = execFileSync(cli, [p, "SELECT COUNT(*) FROM attachments;"], { encoding: "utf8", timeout: 15000 }).trim();
    rec("数据", "附件登记数（第一个库）", "ok", `${rows} 行（字节是否落地见应用内 ☁ 标记；体检不替代它）`);
  } catch (e) {
    rec("数据", "附件登记数", "skip", `读不到 attachments 表：${String(e).slice(0, 80)}`);
  }
}

// ─────────────────────────── L5 运行期：日志里的异常 ───────────────────────────
function probeLogs() {
  const logDirs = [join(DATA, "logs"), join(DATA, "mcp")];
  const patterns = [
    { re: /\bpanicked\b/i, label: "panic" },
    { re: /\bERROR\b/, label: "ERROR" },
    { re: /\bFAIL\b/, label: "FAIL（MCP 写失败）" },
  ];
  let scanned = 0;
  const hits = new Map();
  for (const d of logDirs) {
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      try {
        if (!statSync(p).isFile()) continue;
      } catch {
        continue;
      }
      // apply.log 由专用探针读（它要解析 FAIL 行细节）⇒ 这里跳过，避免同一个失败被数两遍
      if (f === "apply.log") continue;
      let text = "";
      try {
        text = readFileSync(p, "utf8");
      } catch {
        continue;
      }
      scanned += 1;
      for (const { re, label } of patterns) {
        const n = (text.match(new RegExp(re.source, "gi")) || []).length;
        if (n) hits.set(label, (hits.get(label) ?? 0) + n);
      }
    }
  }
  if (scanned === 0) {
    rec("运行期", "日志异常", "skip", "没有日志文件（还没产生过）");
    return;
  }
  const total = [...hits.values()].reduce((a, b) => a + b, 0);
  rec(
    "运行期",
    "日志异常计数",
    "ok",
    `扫了 ${scanned} 个文件：${[...hits.entries()].map(([k, v]) => `${k} ${v}`).join(" ｜ ") || "0 处"}（这不是判红项，只记录基线）`,
  );
}

// ─────────────────────────── L5 通道：发版通道一致性 ───────────────────────────
async function probeChannels() {
  const urls = [
    { name: "运营通道 version.json", url: "https://shuyo.cn/app/version.json" },
    { name: "运营通道 latest.json", url: "https://shuyo.cn/app/latest.json" },
    { name: "GitHub Pages version.json", url: "https://shuyonote.github.io/ShuyoNote/version.json" },
  ];
  const got = [];
  for (const u of urls) {
    try {
      const r = await fetch(u.url, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) {
        got.push({ name: u.name, error: `HTTP ${r.status}` });
        continue;
      }
      const j = await r.json();
      got.push({ name: u.name, version: j.version, platforms: j.platforms ? Object.keys(j.platforms) : null });
    } catch (e) {
      got.push({ name: u.name, error: String(e).slice(0, 80) });
    }
  }
  const reachable = got.filter((g) => g.version);
  if (reachable.length === 0) {
    rec("通道", "发版通道", "skip", `三个地址都取不到（离网/被挡？）：${got.map((g) => `${g.name}=${g.error ?? "?"}`).join("；")}`);
    return;
  }
  const versions = new Set(reachable.map((g) => g.version));
  const latest = [...versions].sort().pop();
  const drifted = reachable.filter((g) => g.version !== latest);
  rec(
    "通道",
    "三处版本号",
    drifted.length ? "bad" : "ok",
    drifted.length
      ? `不一致：最新 ${latest}，其余落后：${drifted.map((g) => `${g.name}=${g.version}`).join("；")}（运营没跟上的典型症状）`
      : `三处都是 ${latest}`,
  );

  const latestJson = got.find((g) => g.name.includes("latest.json") && g.platforms);
  if (latestJson) {
    const expect = ["windows-x86_64", "linux-x86_64", "darwin-aarch64"];
    const missing = expect.filter((k) => !latestJson.platforms.includes(k));
    rec("通道", "清单平台齐全", missing.length ? "bad" : "ok", missing.length ? `缺 ${missing.join("、")}` : `三平台都在（${latestJson.platforms.length} 个键）`);
  }
}

// ─────────────────────────── L4 用户旅程（--journey / --full 才跑） ───────────────────────────
function probeJourney() {
  const r = spawnSync(process.execPath, ["scripts/doctor-journey.mjs"], { cwd: ROOT, encoding: "utf8", timeout: 120000 });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  for (const l of out.split(/\r?\n/).filter((x) => x.includes("[旅程]"))) console.log("   " + l.trim());
  const tail = out.split(/\r?\n/).reverse().find((l) => /旅程读数/.test(l)) ?? "";
  rec("旅程", "用户旅程（MCP 当手，零副作用）", r.status === 0 ? "ok" : r.status === 2 ? "skip" : "bad", (tail || `exit=${r.status}`).trim());
}


// ─────────────────────────── L5 通道：发版产物真的能下载（GitCode 直链） ───────────────────────────
// 为什么不用 release 页面判断：GitCode 的 release 页是前端渲染的，HTML 里没有资产名（实测 200 但匹配不到）。
// 直链 Range 探针是唯一可靠的"用户点得动吗"判据（2.1.20 起就用它核过 windows 产物 206）。
async function probeReleaseAssets() {
  // 用版本清单里的版本号（拿不到就用 version.json 的）
  let ver = null;
  try {
    const r = await fetch("https://shuyo.cn/app/version.json", { signal: AbortSignal.timeout(8000) });
    if (r.ok) ver = (await r.json()).version ?? null;
  } catch {}
  if (!ver) {
    rec("通道", "产物可下载（GitCode 直链）", "skip", "取不到版本号，无从探测");
    return;
  }
  const base = `https://gitcode.com/shuyo-cn/ShuyoNote/releases/download/v${ver}`;
  const wanted = [
    { name: `ShuyoNote_${ver}_x64-setup.exe`, label: "Windows 安装包" },
    { name: `ShuyoNote_${ver}_amd64.AppImage`, label: "Linux AppImage" },
    { name: `ShuyoNote_${ver}_web.zip`, label: "Web 构建" },
  ];
  const bad = [];
  const ok = [];
  for (const w of wanted) {
    try {
      const r = await fetch(`${base}/${w.name}`, {
        headers: { Range: "bytes=0-0" },
        signal: AbortSignal.timeout(10000),
      });
      // 206 = 支持 Range（能下）；200 = 存在但没走 Range；4xx/5xx = 不存在/不可达
      if (r.status === 206 || r.status === 200) ok.push(w.label);
      else bad.push(`${w.label} HTTP ${r.status}`);
    } catch (e) {
      bad.push(`${w.label} ${String(e).slice(0, 40)}`);
    }
  }
  rec(
    "通道",
    `产物可下载（GitCode v${ver}）`,
    bad.length ? "bad" : "ok",
    bad.length ? `${bad.length}/${wanted.length} 不通：${bad.join("；")}` : `${ok.length} 个产物 Range 探针通过`,
  );
}


// ─────────────────────────── L5 运行期：MCP 写失败（apply.log 的 FAIL 行） ───────────────────────────
// 为什么要有它：写响应里已经给出 apply_log 的**绝对路径**（2.1.22），但人不会天天去翻文件。
// 这里把 FAIL 行读出来：几笔、最近一笔是什么、失败在哪一页 —— 让"写失败"在体检里就能看见。
function probeApplyLog() {
  const p = DATA ? join(DATA, "mcp/apply.log") : "";
  if (!p || !existsSync(p)) {
    rec("运行期", "MCP 写失败（apply.log）", "skip", "还没有 apply.log（没发生过写或还没写过结果）");
    return;
  }
  let text = "";
  try {
    text = readFileSync(p, "utf8");
  } catch (e) {
    rec("运行期", "MCP 写失败（apply.log）", "skip", `读不了：${String(e).slice(0, 80)}`);
    return;
  }
  const lines = text.split(/\r?\n/).filter(Boolean);
  const fails = lines.filter((l) => /\bFAIL\b/.test(l));
  if (fails.length === 0) {
    rec("运行期", "MCP 写失败（apply.log）", "ok", `最近 ${lines.length} 行里没有 FAIL`);
    return;
  }
  const last = fails[fails.length - 1];
  // 行格式：<ms> FAIL <文案>（早期还有 <ms> crdt ... 之类，非 FAIL 行已排除）
  const ts = Number(last.split(/\s+/)[0]);
  const when = Number.isFinite(ts) && ts > 1e12 ? new Date(ts).toISOString().replace("T", " ").slice(0, 19) : "时间未知";
  const detail = last.replace(/^\d+\s+/, "").slice(0, 160);
  rec(
    "运行期",
    "MCP 写失败（apply.log）",
    "ok",
    `${fails.length} 笔 FAIL（不是判红项）；最近一笔 ${when}：${detail}`,
  );
}

// ─────────────────────────── 依赖卫生：package.json 里没人 import 的依赖（只报告） ───────────────────────────
function probeUnusedDeps() {
  const pkgPath = join(ROOT, "package.json");
  if (!existsSync(pkgPath)) {
    rec("依赖", "未使用依赖", "skip", "没有 package.json");
    return;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const deps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) });
  // 收集源码里的 import 说明符（只扫 src / scripts / tools，跳过测试与 node_modules）
  const texts = [];
  const walk = (dir, depth = 0) => {
    if (depth > 8 || !existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === "target") continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (/\.(ts|tsx|js|mjs|cjs)$/.test(e.name)) {
        try {
          texts.push(readFileSync(p, "utf8"));
        } catch {}
      }
    }
  };
  for (const d of ["src", "scripts", "tools"]) walk(join(ROOT, d));
  const corpus = texts.join("\n");
  // ⚠️ 2026-12-06 修两个真 bug：
  //   ① 上一版把 @scope 的 `@` 去掉再匹配 ⇒ `@lexical/*` 等全被误报"未使用"（27 个假红）；
  //      现在用**完整包名**匹配 import/from/require，并允许子路径（`pkg/sub`）。
  //   ② devDependencies 里的构建工具（vite / typescript / @types/* / @tauri-apps/cli）
  //      本来就是配置驱动、不在源码里 import ⇒ 只扫 dependencies，避免长期误报。
  const prodDeps = Object.keys(pkg.dependencies || {});
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const unused = prodDeps.filter(
    (d) => !new RegExp(`(from|import|require)\\s*\\(?\\s*['"]${esc(d)}(/[^'"]*)?['"]`).test(corpus),
  );
  rec(
    "依赖",
    "未使用依赖（静态扫描，只看 dependencies）",
    "ok",
    unused.length
      ? `${unused.length} 个运行时依赖没被 import（需人判）：${unused.slice(0, 8).join("、")}`
      : `${prodDeps.length} 个运行时依赖都至少被引用一次`,
  );
}

// ─────────────────────────── L0 门禁（--fast / --full 才跑） ───────────────────────────
function probeGates(groups) {
  const args = ["scripts/test-report.mjs", "--group", groups.join(",")];
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", timeout: 60 * 60 * 1000 });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  const line = out.split(/\r?\n/).reverse().find((l) => /存在失败|全部通过/.test(l)) ?? "";
  rec("门禁", `门禁组 ${groups.join("+")}`, r.status === 0 ? "ok" : "bad", line.trim() || `exit=${r.status}`);
  if (r.status !== 0) {
    const reds = out.split(/\r?\n/).filter((l) => l.startsWith("❌")).slice(0, 5);
    for (const l of reds) console.log(`      ${l.trim()}`);
  }
}

// ─────────────────────────── 跑 ───────────────────────────
const started = Date.now();
console.log(`\n=== 体检（${QUICK ? "quick" : FAST ? "fast" : "full"}）===\n`);

probeDatabases();
await probeChannels();
probeLogs();
probeApplyLog();
await probeReleaseAssets();
if (FAST || FULL) probeUnusedDeps();
if (FAST || FULL) probeGates(["contract", "smoke", "sync", "plugin"]);
if (FULL || process.argv.includes("--journey")) probeJourney();
if (FULL) probeGates(["browser", "mobile"]);

// 报告
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
// ⚠️ 报告**不许写进仓**（仓里出现 _tmp/ 会被 workspace 的 no-root-artifacts 挡住）：
//    默认写工作区根的 _tmp/doctor（仓在 <workspace>/repos/<repo> ⇒ 上两级）。
const outArg = process.argv.indexOf("--out");
const outBase = outArg >= 0 ? resolve(process.argv[outArg + 1]) : join(ROOT, "..", "..", "_tmp/doctor");
const dir = join(outBase, stamp);
mkdirSync(dir, { recursive: true });
const summary = [
  `# 体检报告 ${stamp}`,
  "",
  `模式：${QUICK ? "quick" : FAST ? "fast" : "full"} ｜ 耗时 ${((Date.now() - started) / 1000).toFixed(1)}s`,
  "",
  "| 层 | 项 | 状态 | 读数 |",
  "| :-- | :-- | :-- | :-- |",
  ...results.map((r) => `| ${r.layer} | ${r.name} | ${r.state === "ok" ? "通过" : r.state === "bad" ? "**有发现**" : "跳过（不算通过）"} | ${r.detail.replace(/\|/g, "\\|")} |`),
  "",
  `## 这次没查过（跳过 ≠ 通过）`,
  "",
  ...[results.filter((r) => r.state === "skip").map((r) => `- ${r.layer} / ${r.name}：${r.detail}`)],
  ...(results.some((r) => r.state === "skip") ? [] : ["- （无）"]),
].join("\n");
writeFileSync(join(dir, "summary.md"), summary + "\n", "utf8");
writeFileSync(join(dir, "report.json"), JSON.stringify({ mode: QUICK ? "quick" : FAST ? "fast" : "full", seconds: (Date.now() - started) / 1000, results }, null, 2) + "\n", "utf8");

const bad = results.filter((r) => r.state === "bad");
const ok = results.filter((r) => r.state === "ok");
const skip = results.filter((r) => r.state === "skip");
console.log(`\n读数：通过 ${ok.length} ｜ 有发现 ${bad.length} ｜ 跳过 ${skip.length}（跳过不算通过）｜ 报告 ${dir}`);
console.log(`结果：${bad.length ? "有发现（exit 1）" : ok.length ? "通过（exit 0）" : "环境不具备（exit 2，一个都没查到）"}`);
process.exit(bad.length ? 1 : ok.length ? 0 : 2);
