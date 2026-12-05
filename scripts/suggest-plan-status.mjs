#!/usr/bin/env node
// scripts/suggest-plan-status.mjs
//
// 给每篇方案算「实现迹象分」，输出**建议状态**（不写任何文件；人只覆写分歧的那几篇）。
//
// 为什么（2026-12-05）：191 篇方案里有 51 篇原来没有状态行、回填成了「待复核」。
// 让 owner 一篇篇判是"人工清单"，不是结构。这里用**可机器判的迹象**先给出建议：
//
//   分项（都可核，不猜文风）：
//   A. 正文里点名的**仓内路径**是否真实存在（`scripts/…` / `src/…` / `src-tauri/…`）
//      —— 有 ⇒ 至少落地了一部分（+2）；全部不存在（≥2 条且 0 存在） ⇒ 纯推演（-1）
//   B. 除 plans 索引外，**别的文档是否引用它**（+1）
//   C. 正文提到的版本号是否出现在 CHANGELOG 的已发布段（+1）
//   D. 最近 90 天内有改动（+1）
//
// 建议：分 ≥3 ⇒ active（建议改写为「进行中」）；分 ≤1 ⇒ archived（建议「废弃/归档」）；其余 ⇒ 需人判。
//
// 用法：
//   node scripts/suggest-plan-status.mjs                 # 只看汇总
//   node scripts/suggest-plan-status.mjs --csv <path>    # 另存逐篇明细
//   node scripts/suggest-plan-status.mjs --only-need     # 只打印"需人判"的那些（≤10 是最理想的）
import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const PLANS = join(ROOT, "docs/plans");

const argCsv = process.argv.indexOf("--csv");
const CSV = argCsv >= 0 ? resolve(process.argv[argCsv + 1]) : null;
const ONLY_NEED = process.argv.includes("--only-need");
const DAY = 24 * 3600 * 1000;

function statusOf(text) {
  const lines = String(text ?? "").split("\n");
  const cut = lines.findIndex((l, i) => i > 0 && /^##\s/.test(l));
  return (lines.slice(0, cut >= 0 ? cut : 40).join("\n").match(/^\s*>?\s*状态：\s*(.+)$/m) || [])[1]?.trim() ?? "";
}

/** 别的文档（plans 之外、且不是 docs/README.md 索引）是否引用该文件名。 */
function externalCorpus() {
  const out = [];
  const docs = join(ROOT, "docs");
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (/plans$/.test(p)) continue;
        walk(p);
      } else if (e.name.endsWith(".md") && p !== join(docs, "README.md")) out.push(readFileSync(p, "utf8"));
    }
  };
  if (existsSync(docs)) walk(docs);
  return out.join("\n");
}

/** CHANGELOG 里出现过的版本号（已发布段）。 */
function releasedVersions() {
  const p = join(ROOT, "CHANGELOG.md");
  if (!existsSync(p)) return new Set();
  const set = new Set();
  for (const m of readFileSync(p, "utf8").matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)) set.add(m[1]);
  return set;
}

const corpus = externalCorpus();
const released = releasedVersions();
const rows = [];

for (const name of readdirSync(PLANS).filter((f) => f.endsWith(".md")).sort()) {
  const p = join(PLANS, name);
  const text = readFileSync(p, "utf8");
  const status = statusOf(text);
  let score = 0;
  const why = [];

  // A. 点名的仓内路径是否真实存在
  const paths = [...new Set([...text.matchAll(/`((?:scripts|src|src-tauri|capabilities)\/[^`\s)]+)`/g)].map((m) => m[1]))].slice(0, 20);
  const exist = paths.filter((x) => existsSync(join(ROOT, x))).length;
  if (exist >= 1) {
    score += 2;
    why.push(`路径存在 ${exist}/${paths.length}`);
  } else if (paths.length >= 2) {
    score -= 1;
    why.push(`点名 ${paths.length} 条路径但都不存在`);
  }

  // B. 被别的文档引用
  if (corpus.includes(name)) {
    score += 1;
    why.push("被别的文档引用");
  }

  // C. 提到已发布版本
  const vers = [...text.matchAll(/\b(1\.\d+\.\d+|2\.\d+\.\d+)\b/g)].map((m) => m[1]).filter((v) => released.has(v));
  if (vers.length) {
    score += 1;
    why.push(`提到已发布版本 ${vers[0]}`);
  }

  // E. 目标版本已发布，且正文点名的路径真实存在 ⇒ 已经落地过一轮（更强的归档信号）
  const target = (text.match(/目标版本[：:]\s*([0-9]+\.[0-9]+\.[0-9]+)/) || [])[1];
  const landed = !!target && released.has(target) && exist >= 1;
  if (landed) {
    score += 2;
    why.push("目标版本 " + target + " 已发布且路径存在");
  }

  // D. 近 90 天有改动
  const age = (Date.now() - statSync(p).mtimeMs) / DAY;
  if (age <= 90) {
    score += 1;
    why.push(`近 ${Math.round(age)} 天改过`);
  }

  const suggest = score >= 3 ? "active" : score <= 1 ? "archived" : "需人判";
  rows.push({ name, status, score, suggest, why: why.join("；") });
}

const bySuggest = new Map();
for (const r of rows) bySuggest.set(r.suggest, (bySuggest.get(r.suggest) ?? 0) + 1);
console.log(`方案 ${rows.length} 篇建议分布：` + [...bySuggest.entries()].map(([k, v]) => `${k}=${v}`).join(" ｜ "));

const need = rows.filter((r) => r.suggest === "需人判");
if (ONLY_NEED) {
  console.log(`\n需人判（${need.length} 篇）：`);
  for (const r of need) console.log(`  · ${r.name}（分 ${r.score}：${r.why || "无迹象"}）`);
}

if (CSV) {
  mkdirSync(dirname(CSV), { recursive: true });
  const head = "file,currentStatus,score,suggest,why";
  const body = rows.map((r) => [r.name, r.status, r.score, r.suggest, r.why].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","));
  writeFileSync(CSV, [head, ...body].join("\n") + "\n", "utf8");
  console.log("明细已写：", CSV);
}
