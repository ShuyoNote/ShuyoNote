#!/usr/bin/env node
// 读当前屏幕（App 窗口应在最前），OCR 后断言包含某个 marker。
// 仅作 UI 近似断言；数据层断言用 sync-probe.mjs。
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const expect = args.find((x) => x.startsWith("--expect="))?.slice("--expect=".length);
const noActivate = args.includes("--no-activate");
if (!expect) { console.error("usage: ui-assert.mjs --expect=<text> [--no-activate]"); process.exit(2); }

const dir = mkdtempSync(join(tmpdir(), "wcu-ui-"));
const png = join(dir, "screen.png");
try {
  if (!noActivate) {
    try {
      execFileSync("osascript", ["-e", 'tell application "System Events" to tell process "shuyonote" to set frontmost to true'], { stdio: "ignore" });
      await new Promise((r) => setTimeout(r, 600));
    } catch {}
  }
  execFileSync("screencapture", ["-x", png], { stdio: "inherit" });
  const text = execFileSync("swift", [join(process.cwd(), "scripts/e2e/ocr.swift"), png], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  const got = text.includes(expect);
  console.log(JSON.stringify({ expect, found: got, chars: text.length }, null, 2));
  if (!got) {
    console.error(text.slice(0, 1200));
    process.exit(1);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
