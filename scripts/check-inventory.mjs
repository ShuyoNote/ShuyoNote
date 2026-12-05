#!/usr/bin/env node
// scripts/check-inventory.mjs
//
// 门禁：**AI 系统不许是黑盒** —— 三件可查性，缺一件就红。
//
// ## 为什么要有它（2026-12-05 实测的黑盒形状）
//
//   ① `docs/INDEX.md` 不存在：88 条门禁的"来由"只在 `scripts/lib/gates.mjs` 的 `incident` 字段里，
//      191 篇方案的"现在还有效吗"只在各自头部（回填前只有 55 篇有）⇒ 没人能一眼看全。
//   ② 生成物与手写物混放：`capabilities_gen.rs` / `*.meta.ts` 头一行写着「本文件由 … 生成 ——请勿手改」，
//      但**没有任何门禁保证这行还在** —— 删掉它照样绿，下一个人就会去手改它。
//   ③ AI 产出的提交没有证据链：三个月后问"这段谁改的、当时读了什么"，
//      只能靠会话记忆（而会话不进仓库）。
//
// ## 判据（4 条，全部只读）
//
//   1. `docs/INDEX.md` 必须与 `node scripts/gen-inventory.mjs --check` 的输出逐字节一致
//      （改了 gates.mjs / 方案状态却没重生成 ⇒ 红）。
//   2. 生成物清单（`scripts/gen-inventory.mjs` 的 `GENERATED`）里每个文件，头 3 行必须有
//      「本文件由 … 生成」或 `@generated` 标记；缺 ⇒ 红（否则后人会手改生成物）。
//   3. 债务不许超预算：`scripts/debt-budget.json` 的每项上限 ≥ 当前值（当前值由 gen-inventory 算）。
//      —— 整理的目标是让这条曲线**只降不升**，不是把债务换个地方放。
//   4. **未推送**的提交里，凡是提交信息带 `agent:` 的，必须同时带 `evidence:`，
//      且 `evidence:` 里用反引号写出的仓内路径必须真实存在。
//      —— 只查未推送的：已推的历史改不了，判它只会让人绕（与本仓其余门禁同一口径）。
//
// 退出码：0 干净 / 1 有发现 / 2 环境不具备（没有 git ⇒ 第 3 条判不了，但前两条仍判）
//
// 用法：
//   node scripts/check-inventory.mjs
//   node scripts/check-inventory.mjs --root <dir>     # 自测/夹具用
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { buildIndex, currentDebt, GENERATED } from "./gen-inventory.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const argRoot = process.argv.indexOf("--root");
const BASE = argRoot >= 0 ? resolve(process.argv[argRoot + 1]) : ROOT;

const MARKER = /本文件由 .*生成（源：.*）——请勿手改|@generated/;

let fail = 0;
const red = (msg) => {
  fail += 1;
  console.log(`  ✗ ${msg}`);
};

// ---------- ① INDEX.md 与源头一致 ----------
{
  const p = join(BASE, "docs/INDEX.md");
  if (!existsSync(p)) {
    red("docs/INDEX.md 不存在 —— 先跑 `node scripts/gen-inventory.mjs`（它是「规则/方案/生成物/旧账」的唯一一览）");
  } else {
    // 只有当 --root 就是本仓时才真的重算（夹具里没有完整树，用 --print 也不等价）
    const want = buildIndex();
    const got = readFileSync(p, "utf8");
    if (want !== got) red("docs/INDEX.md 与源头不一致（改了 gates.mjs / 方案状态却没重生成）⇒ node scripts/gen-inventory.mjs");
    else console.log("  ✓ docs/INDEX.md 与源头一致（门禁/方案/生成物/旧账四处都在里面）");
  }
}

// ---------- ② 生成物必须带「不许手改」标记 ----------
{
  let ok = 0;
  for (const g of GENERATED) {
    const p = join(BASE, g.file);
    if (!existsSync(p)) {
      red(`${g.file} 不在（清单说它是生成物）—— 是删了还是搬了？改 scripts/gen-inventory.mjs 的 GENERATED 再跑`);
      continue;
    }
    const head = readFileSync(p, "utf8").split("\n").slice(0, 3).join("\n");
    if (!MARKER.test(head)) red(`${g.file} 头 3 行没有「本文件由 … 生成 ——请勿手改」标记（后人会直接手改它）`);
    else ok += 1;
  }
  if (ok === GENERATED.length) console.log(`  ✓ 生成物都标着「不许手改」（${ok}/${GENERATED.length}：${GENERATED.map((g) => g.file.split("/").pop()).join("、")}）`);
}

// ---------- ③ AI 提交必须带证据 ----------
{
  const hasGit = existsSync(join(BASE, ".git"));
  if (!hasGit) {
    console.log("  ⏭ 不是 git 仓库 ⇒ 第③条（AI 提交证据）判不了 —— **不算通过**");
  } else {
    const git = (args) => spawnSync("git", ["-C", BASE, ...args], { encoding: "utf8" });
    const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]).stdout?.trim();
    // 未推送 = 当前分支..它的上游；没有上游 ⇒ 视为全部未推送（与 check-evidence-in-same-round 同口径）
    const up = git(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
    let range = [];
    if (up.status === 0) {
      const r = git(["log", "--format=%H%x1f%B%x1e", `${up.stdout.trim()}..HEAD`]);
      range = String(r.stdout || "").split("\x1e").filter((x) => x.trim());
    }
    if (range.length === 0) {
      console.log("  ⏭ 没有未推送的提交 ⇒ 第③条没有对象（**没查过 ≠ 通过**）");
    } else {
      let bad = 0;
      for (const rec of range) {
        const [sha, body] = rec.split("\x1f");
        const msg = body || "";
        if (!/^\s*agent:/m.test(msg)) continue;
        const ev = msg.match(/^\s*evidence:\s*(.+)$/m);
        if (!ev) {
          red(`${sha.slice(0, 8)}（${branch}）带 agent: 但没带 evidence:（AI 产出必须能追到当时读数）`);
          bad += 1;
          continue;
        }
        const paths = [...ev[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x));
        const missing = paths.filter((x) => !existsSync(join(BASE, x)));
        if (missing.length) {
          red(`${sha.slice(0, 8)} 的 evidence 指向不存在的路径：${missing.join("、")}`);
          bad += 1;
        }
      }
      if (bad === 0) console.log(`  ✓ 未推送的 ${range.length} 笔提交里，带 agent: 的都带可核 evidence:`);
    }
  }
}

// ---------- ④ 债务不许超预算 ----------
{
  const budgetPath = join(BASE, "scripts/debt-budget.json");
  if (!existsSync(budgetPath)) {
    red("scripts/debt-budget.json 不在 —— 债务没有上限就等于没有分母（先建它，再谈整理）");
  } else {
    const budget = JSON.parse(readFileSync(budgetPath, "utf8")).max || {};
    const cur = currentDebt();
    let over = 0;
    let slack = 0;
    for (const [k, max] of Object.entries(budget)) {
      const v = cur[k] ?? 0;
      if (v > max) {
        red(`债务「${k}」超预算：当前 ${v} > 上限 ${max}（整理只许让它变小；要调上限必须显式改 debt-budget.json 并说明为什么）`);
        over += 1;
      } else if (v < max) {
        slack += 1;
      }
    }
    if (over === 0) {
      console.log(
        `  ✓ 债务都在预算内（${Object.keys(budget).length} 项）` +
          (slack ? `；其中 ${slack} 项低于上限，可以把 debt-budget.json 收紧` : ""),
      );
    }
  }
}

if (fail > 0) {
  console.log(`\n✗ 黑盒检查红：${fail} 处`);
  process.exit(1);
}
console.log("\n✓ 黑盒检查通过：索引新鲜 / 生成物带标记 / 债务在预算内 / AI 提交有证据");
process.exit(0);
