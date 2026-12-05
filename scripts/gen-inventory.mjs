#!/usr/bin/env node
// scripts/gen-inventory.mjs
//
// 生成 `docs/INDEX.md`：把"规则、方案、生成物、债务"四处本来就散落的事实**排成一张可查的表**，
// 并把"债务"变成**一处可有预算的数字**（`scripts/debt-budget.json` 是预算，本文件算当前值）。
//
// 为什么（黑盒，2026-12-05 实测）：
//   · 191 篇方案里 51 篇原来**没有状态行**（读文档分不出哪些还有效）；
//   · 89 条门禁的"来由"只在 gates.mjs 的 `incident` 字段里（16 条缺），"守哪条不变量"只在 INVARIANTS.md 里；
//   · 生成物与手写物混在同一个树里，只有部分文件有「请勿手改」标记；
//   · 债务散在 4 个地方（plan 基线 / baseline.json / 自报跳过 / 缺来由）⇒ 看不出一条曲线。
//
// 口径：
//   · 纯读，不写任何源文件；输出只有 `docs/INDEX.md`（生成物）＋ 打印债务读数；
//   · 内容**确定性**：不写时间戳、不写机器名 ⇒ 同一份树永远生成同一份文本（门禁才能逐字节对比）。
//
// 用法：node scripts/gen-inventory.mjs [--print | --check | --debt-json]
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GATES } from "./lib/gates.mjs";
import { isMain } from "./lib/is-main.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const OUT = join(ROOT, "docs/INDEX.md");
const BUDGET = join(ROOT, "scripts/debt-budget.json");

/** 生成物清单：文件 → [生成器, 源]。⛔ 手改这几个文件会被 `check-inventory` 红。 */
export const GENERATED = [
  { file: "src-tauri/src/capabilities_gen.rs", by: "scripts/gen-capabilities.mjs", src: "capabilities/capabilities.json" },
  { file: "src/lib/capabilities/aiTools.meta.ts", by: "scripts/gen-capabilities.mjs", src: "capabilities/capabilities.json" },
  { file: "src/lib/capabilities/menus.meta.ts", by: "scripts/gen-capabilities.mjs", src: "capabilities/capabilities.json" },
  { file: "src/lib/capabilities/theme.meta.ts", by: "scripts/gen-capabilities.mjs", src: "capabilities/capabilities.json" },
];

const MARKER = /本文件由 .*生成（源：.*）——请勿手改|@generated/;

/** 方案状态：取头部第一个 `状态：` 行的首个词。 */
function statusOf(text) {
  const lines = String(text ?? "").split("\n");
  const cut = lines.findIndex((l, i) => i > 0 && /^##\s/.test(l));
  const end = cut >= 0 ? cut : Math.min(lines.length, 40);
  const m = lines
    .slice(0, end)
    .join("\n")
    .match(/^\s*(?:>\s*)?(?:\*\*)?状态(?:\*\*)?[：:]\s*(.+)$/m);
  if (!m) return "（无状态行）";
  return m[1].trim().split(/[\s（(：:，,]/)[0] || "（空）";
}

function planRows() {
  const dir = join(ROOT, "docs/plans");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => ({ file: f, text: readFileSync(join(dir, f), "utf8"), status: statusOf(readFileSync(join(dir, f), "utf8")) }));
}

/** INVARIANTS.md：`| **INV-XXX** | 口径 | \`scripts/check-x.mjs\` … |` ⇒ 脚本 → 不变量 id。 */
export function invariantMap() {
  const p = join(ROOT, "docs/specs/INVARIANTS.md");
  const map = new Map();
  if (!existsSync(p)) return map;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const id = line.match(/\*\*(INV-[A-Za-z0-9-]+)\*\*/);
    if (!id) continue;
    for (const m of line.matchAll(/`(scripts\/check-[A-Za-z0-9-]+\.mjs)`/g)) map.set(m[1], id[1]);
  }
  return map;
}

function readJson(p, fallback) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

/** 只被索引列着（`docs/plans` 之外、且不是 `docs/README.md` 索引本身，没人真引用）的方案数。 */
/** 「了结」的状态词（这些方案不再被引用是正常的：已归档/已写完/已发布）。 */
const CLOSED_STATUS = /^(归档|记录|已收口|已实现|已完成|已落地|已定|已拍板|✅|❌)/;

function unreferencedPlans(plans) {
  const docs = join(ROOT, "docs");
  const others = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (/plans$/.test(p)) continue;
        walk(p);
      } else if (e.name.endsWith(".md") && p !== join(docs, "README.md")) {
        others.push(readFileSync(p, "utf8"));
      }
    }
  };
  if (existsSync(docs)) walk(docs);
  const corpus = others.join("\n");
  // 只数**未了结**的：已归档/已实现的方案没人引用是正常的，不该算债
  return plans.filter((p) => !corpus.includes(p.file) && !CLOSED_STATUS.test(p.status.replace(/[*\s]/g, ""))).length;
}

/** 当前债务（**可算的才写**；"未量"就写 null，⛔ 不填假数）。 */
export function currentDebt() {
  const plans = planRows();
  const planBaseline = readJson(join(ROOT, "scripts/plan-status-baseline.json"), {});
  const noEvidence = Object.entries(planBaseline).find(([k]) => k === "报完成但无证据");
  return {
    plansPending: plans.filter((p) => p.status === "待复核").length,
    plansNoEvidence: noEvidence ? noEvidence[1] : 0,
    gatesNoIncident: GATES.filter((g) => !g.incident).length,
    unreferencedPlans: unreferencedPlans(plans),
    plansTotal: plans.length,
  };
}

const DEBT_LABEL = {
  plansPending: "方案「待复核」（原无状态行）",
  plansNoEvidence: "方案报了收口但没证据",
  gatesNoIncident: "门禁缺来由（incident）",
  unreferencedPlans: "方案只被索引列着（无人真引用）",
};

export function buildIndex() {
  const inv = invariantMap();
  const gates = GATES.map((g) => {
    const cmdText = Array.isArray(g.cmd) ? g.cmd.join(" ") : typeof g.cmd === "string" ? g.cmd : "";
    const script = cmdText.match(/scripts\/check-[\w-]+\.mjs/)?.[0] ?? "";
    return { id: g.id, group: g.group, label: g.label, incident: g.incident || "", invariant: inv.get(script) || "" };
  });
  const missingIncident = gates.filter((g) => !g.incident);
  const byInv = new Map();
  for (const g of gates) if (g.invariant) byInv.set(g.invariant, (byInv.get(g.invariant) ?? 0) + 1);
  const plans = planRows();
  const byStatus = new Map();
  for (const p of plans) byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1);
  const debt = currentDebt();
  const budget = readJson(BUDGET, { max: {} });

  const L = [];
  L.push("# 索引（`docs/INDEX.md`）");
  L.push("");
  L.push("> **生成物，请勿手改**：由 `node scripts/gen-inventory.mjs` 生成，门禁 `check-inventory` 校验它与盘上逐字节一致。");
  L.push("> 想改内容 ⇒ 改源头（`scripts/lib/gates.mjs` / `docs/specs/INVARIANTS.md` / `docs/plans/*.md` / 生成器清单），再重新生成。");
  L.push("");
  L.push("## 1. 规则（回归门禁），按不变量归纲");
  L.push("");
  L.push(`共 **${gates.length}** 条；带「来由」**${gates.length - missingIncident.length}** 条；能归到不变量的 **${gates.length - gates.filter((g) => !g.invariant).length}** 条（${byInv.size} 个不变量）。`);
  L.push("");
  L.push("| 不变量 | 门禁数 |");
  L.push("| :-- | --: |");
  for (const [k, v] of [...byInv.entries()].sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} |`);
  L.push("");
  L.push("| 门禁 | 组 | 不变量 | 守什么 | 来由（事故/决定） |");
  L.push("| :-- | :-- | :-- | :-- | :-- |");
  for (const g of gates) {
    const why = g.incident ? g.incident.replace(/\|/g, "\\|").replace(/\s+/g, " ").slice(0, 80) + (g.incident.length > 80 ? "…" : "") : "**（缺）**";
    L.push(`| \`${g.id}\` | ${g.group} | ${g.invariant || "—"} | ${g.label.replace(/\|/g, "\\|")} | ${why} |`);
  }
  if (missingIncident.length) {
    L.push("");
    L.push(`> ⚠️ 缺来由的 ${missingIncident.length} 条：${missingIncident.map((g) => `\`${g.id}\``).join("、")}`);
  }
  L.push("");
  L.push("## 2. 方案（`docs/plans/`）");
  L.push("");
  L.push(`共 **${plans.length}** 篇。按状态首个词分组：`);
  L.push("");
  L.push("| 状态 | 篇数 |");
  L.push("| :-- | --: |");
  for (const [k, v] of [...byStatus.entries()].sort((a, b) => b[1] - a[1])) L.push(`| ${k} | ${v} |`);
  L.push("");
  L.push("「待复核」= 2026-12-05 脚本回填（原来**没有状态行**）；`node scripts/suggest-plan-status.mjs` 会给每篇算「实现迹象分」并给出建议，人只覆写分歧的那几篇。");
  L.push("");
  L.push("## 3. 生成物（不许手改）");
  L.push("");
  L.push("| 文件 | 生成器 | 源 |");
  L.push("| :-- | :-- | :-- |");
  for (const g of GENERATED) L.push(`| \`${g.file}\` | \`${g.by}\` | \`${g.src}\` |`);
  L.push("");
  L.push("## 4. 债务（当前值 vs 预算；**只许变小**）");
  L.push("");
  L.push("| 类型 | 当前 | 预算上限 | 差额 |");
  L.push("| :-- | --: | --: | --: |");
  for (const key of Object.keys(DEBT_LABEL)) {
    const cur = debt[key];
    const max = budget.max?.[key] ?? "（未设）";
    const delta = typeof max === "number" ? max - cur : "—";
    const flag = typeof max === "number" && cur > max ? " **超预算 ✗**" : delta > 0 ? ` 可收紧 ${delta}` : "";
    L.push(`| ${DEBT_LABEL[key]} | ${cur} | ${max} | ${delta}${flag} |`);
  }
  L.push("");
  L.push("预算写在 `scripts/debt-budget.json`；`check-inventory` 会在任何一项**超过上限**时判红（变小只会提示收紧）。");
  L.push("");
  return L.join("\n");
}

const CLI = isMain(import.meta.url);
if (CLI && process.argv[2] === "--print") {
  process.stdout.write(buildIndex());
} else if (CLI && process.argv[2] === "--debt-json") {
  process.stdout.write(JSON.stringify(currentDebt(), null, 2) + "\n");
} else if (CLI && process.argv.includes("--check")) {
  const want = buildIndex();
  const got = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (want !== got) {
    console.error("✗ docs/INDEX.md 与生成器输出不一致（改了源头没重生成？）：node scripts/gen-inventory.mjs");
    process.exit(1);
  }
  console.log("✓ docs/INDEX.md 与源头一致");
} else if (CLI) {
  writeFileSync(OUT, buildIndex(), "utf8");
  console.log("已生成 docs/INDEX.md");
}
