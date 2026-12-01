// CRDT 合并的**可读日志**（2026-11-30）。
//
// 为什么需要它：`console.warn` 只进 WebView 控制台，**落不到磁盘** ⇒ 真机出问题时
// 「到底谁调的合并、判没判、判了什么」全看不见（U4-FINAL-5/6/7 三轮就是这么盲的）。
// 口径：这一层只负责"交出一条带时间戳的行"；**写到哪由平台决定**（`main.tsx` 把它接到
// `api.mcpLogApplyResult` ⇒ 落到 `%APPDATA%\cn.shuyo.shuyonote\mcp\apply.log`）。
// ⛔ 不 import 任何平台/编辑器模块（与 `plane.ts` / `bootstrap.ts` 同一纪律）。
let sink: ((line: string) => void) | null = null;

/** 安装出口（`main.tsx` 启动时调一次；测试里不装 ⇒ 什么都不做）。 */
export function setCrdtMergeLogSink(fn: ((line: string) => void) | null): void {
  sink = fn;
}

/** 交出一行日志（没装出口 ⇒ 静默丢弃；⛔ 不许因为日志失败影响合并）。 */
export function crdtLog(line: string): void {
  if (!sink) return;
  try {
    sink(`${new Date().toISOString()} ${line}`);
  } catch {
    /* 日志不是业务：失败不抛 */
  }
}
