#!/usr/bin/env node
// scripts/gen-inventory.mjs
//
// 生成 `docs/INDEX.md`：把"规则、方案、生成物、债务"四处本来就散落的事实**排成一张可查的表**。
//
// 为什么要有它（黑盒，2026-12-05 实测）：
//   · 191 篇方案里只有 55 篇有状态行（回填前）⇒ 读文档的人分不出哪些还有效；
//   · 88 条门禁的"来由"只在 gates.mjs 的 `incident` 字段里（93.5% 有），但没人能一眼看全；
//   · 生成物与手写物混在同一个树里，只有部分文件有「请勿手改」标记；
//   · 旧账（方案状态、证据缺失）分在几个 baseline JSON 里，不看代码不知道欠多少。
//
// 口径：
//   · 纯读，不写任何源文件；输出只有 `docs/INDEX.md` 一份（生成物）；
//   · 内容**确定性**：不写时间戳、不写机器名 ⇒ 同一份树永远生成同一份文本（门禁才能逐字节对比）。
//
// 用法：node scripts/gen-inventory.mjs [--check]
//   --check 不写盘，只比对（`check-inventory` 门禁用）
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GATES } from "./lib/gates.mjs";
import { isMain } from "./lib/is-main.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const OUT = join(ROOT, "docs/INDEX.md");

/** 生成物清单：文件 → [生成器, 源]。⛔ 手改这几个文件会被 `check-inventory` 红（一致性另由 check-capabilities 管）。 */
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
  const m = lines.slice(0, end).join("\n").match(/^\s*>?\s*状态：\s*(.+)$/m);
  if (!m) return "（无状态行）";
  return m[1].trim().split(/[\s（(：:，,]/)[0] || "（空）";
}

function planRows() {
  const dir = join(ROOT, "docs/plans");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => ({ file: f, status: statusOf(readFileSync(join(dir, f), "utf8")) }));
}

function baselineOf(file) {
  try {
    return JSON.parse(readFileSync(join(ROOT, file), "utf8"));
  } catch {
    return null;
  }
}

export function buildIndex() {
  const gates = GATES.map((g) => ({ id: g.id, group: g.group, label: g.label, incident: g.incident || "" }));
  const missingIncident = gates.filter((g) => !g.incident);
  const plans = planRows();
  const byStatus = new Map();
  for (const p of plans) byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1);

  const planBaseline = baselineOf("scripts/plan-status-baseline.json");
  const debt = Object.entries(planBaseline ?? {}).filter(([k]) => k !== "_what" && k !== "at");

  const L = [];
  L.push("# 索引（`docs/INDEX.md`）");
  L.push("");
  L.push("> **生成物，请勿手改**：由 `node scripts/gen-inventory.mjs` 生成，门禁 `check-inventory` 校验它与盘上逐字节一致。");
  L.push("> 想改内容 ⇒ 改源头（`scripts/lib/gates.mjs` / `docs/plans/*.md` / 生成器清单），再重新生成。");
  L.push("");
  L.push("## 1. 规则（回归门禁）");
  L.push("");
  L.push(`共 **${gates.length}** 条；带「来由（incident）」的 **${gates.length - missingIncident.length}** 条。`);
  L.push("");
  L.push("| 门禁 | 组 | 守什么 | 来由（事故/决定） |");
  L.push("| :-- | :-- | :-- | :-- |");
  for (const g of gates) {
    const why = g.incident ? g.incident.replace(/\|/g, "\\|").replace(/\s+/g, " ").slice(0, 90) + (g.incident.length > 90 ? "…" : "") : "**（缺）**";
    L.push(`| \`${g.id}\` | ${g.group} | ${g.label.replace(/\|/g, "\\|")} | ${why} |`);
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
  L.push("「待复核」= 2026-12-05 脚本回填（原来**没有状态行**）；请按实情改写成 进行中／收口／废弃 之一。");
  L.push("");
  L.push("## 3. 生成物（不许手改）");
  L.push("");
  L.push("| 文件 | 生成器 | 源 |");
  L.push("| :-- | :-- | :-- |");
  for (const g of GENERATED) L.push(`| \`${g.file}\` | \`${g.by}\` | \`${g.src}\` |`);
  L.push("");
  L.push("## 4. 旧账（冻结在基线里，只减不增）");
  L.push("");
  L.push("| 类型 | 数量 | 基线文件 |");
  L.push("| :-- | --: | :-- |");
  for (const [k, v] of debt) L.push(`| ${k} | ${v} | \`scripts/plan-status-baseline.json\` |`);
  L.push(`| 门禁缺来由 | ${missingIncident.length} | \`scripts/lib/gates.mjs\` |`);
  L.push("");
  return L.join("\n");
}

if (isMain(import.meta.url) && process.argv[2] === "--print") {
  process.stdout.write(buildIndex());
} else if (isMain(import.meta.url) && process.argv.includes("--check")) {
  const want = buildIndex();
  const got = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (want !== got) {
    console.error("✗ docs/INDEX.md 与生成器输出不一致（改了源头没重生成？）：node scripts/gen-inventory.mjs");
    process.exit(1);
  }
  console.log("✓ docs/INDEX.md 与源头一致");
} else if (isMain(import.meta.url)) {
  writeFileSync(OUT, buildIndex(), "utf8");
  console.log("已生成 docs/INDEX.md");
}
