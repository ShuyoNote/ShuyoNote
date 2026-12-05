#!/usr/bin/env node
// scripts/precommit-branch-guard.mjs
//
// 本地提交守卫：**在 main 上提交非发版内容 ⇒ 直接拒绝**。
//
// 为什么要有它（2026-12-05 实测）：同一个错误当天犯了 **4 次** —— 文档/脚本类提交落到 main，
// 每次都要 cherry-pick 到 dev、重置 main、重新 merge。仓库里已有 `check-main-only-commits` 门禁，
// 但它只在**推送后**比对 origin/dev..origin/main ⇒ 挡不住"先在本地提交"这一步。
//
// 判据（只挡"明显该落 dev 的"）：
//   · 当前分支不是 main / master ⇒ 放行
//   · 暂存区为空 ⇒ 放行（空提交另说）
//   · 暂存的路径**全部**属于发版产物（见 RELEASE_PATHS）⇒ 放行（发版动作允许直接落 main）
//   · 其余 ⇒ 拒绝，并打印该怎么办（git switch -c / cherry-pick 提示）
//
// 逃生舱（有意为之，但会留痕）：
//   `SHUYONOTE_ALLOW_MAIN_COMMIT=1 git commit …` —— 打印一行"已放行（环境变量）"，不静默。
//
// 安装：`node scripts/precommit-branch-guard.mjs --install`
//   —— 把一行调用**追加**进 `.git/hooks/pre-commit`（幂等；不覆盖已有 hook）。
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

/** 允许直接落 main 的路径（发版产物与发布记录）。**故意写窄**：只放发布动作。 */
const RELEASE_PATHS = [
  /^docs\/plans\/\d{4}-\d{2}-\d{2}-\d+\.\d+\.\d+-ops-publish\.md$/,
  /^CHANGELOG\.md$/,
  /^package\.json$/,
  /^src-tauri\/(Cargo\.toml|Cargo\.lock|tauri\.conf\.json)$/,
];

const git = (args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();

function install() {
  const hooksDir = resolve(ROOT, ".git/hooks");
  mkdirSync(hooksDir, { recursive: true });
  const hook = resolve(hooksDir, "pre-commit");
  const call = `node "${resolve(HERE, "precommit-branch-guard.mjs")}"`;
  const old = existsSync(hook) ? readFileSync(hook, "utf8") : "#!/bin/sh\n";
  if (old.includes("precommit-branch-guard.mjs")) {
    console.log("已在 .git/hooks/pre-commit 里（幂等跳过）");
    return;
  }
  writeFileSync(hook, old.replace(/\s*$/, "\n") + call + "\n", "utf8");
  try {
    chmodSync(hook, 0o755);
  } catch {}
  console.log("已追加到 .git/hooks/pre-commit：", call);
}

function guard() {
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  if (branch !== "main" && branch !== "master") process.exit(0);

  const staged = git(["diff", "--cached", "--name-only"])
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (staged.length === 0) process.exit(0);

  const outside = staged.filter((p) => !RELEASE_PATHS.some((re) => re.test(p)));
  if (outside.length === 0) {
    console.log(`[branch-guard] main 上提交的是发版产物（${staged.length} 个文件）⇒ 放行`);
    process.exit(0);
  }

  if (process.env.SHUYONOTE_ALLOW_MAIN_COMMIT === "1") {
    console.log(`[branch-guard] ⚠️ 已放行（SHUYONOTE_ALLOW_MAIN_COMMIT=1）—— main 上有 ${outside.length} 个非发版文件`);
    process.exit(0);
  }

  console.error(`
[branch-guard] ⛔ 拒绝：你在 **${branch}** 上提交非发版内容。

  非发版文件（${outside.length} 个）：
    ${outside.slice(0, 8).join("\n    ")}${outside.length > 8 ? "\n    …" : ""}

  该怎么办（任选一）：
    1) 本来就该落 dev：git switch dev（改动会跟着走）→ 再 commit
    2) 已经 commit 了：git switch dev && git cherry-pick <那个提交>
    3) 确实是发版动作/紧急修复：SHUYONOTE_ALLOW_MAIN_COMMIT=1 git commit …（会打印这行放行记录）

  来由：2026-12-05 当天有 4 次文档提交误落 main，每次都要重置 + 重新 merge。
`);
  process.exit(1);
}

if (process.argv.includes("--install")) install();
else guard();
