// 远端已经并进库、但本地编辑器还停在旧 doc 时，600ms 去抖的待保存一旦落库，
// 会把远端刚写进来的块整页盖掉（2026-12-13 真机实测：对方 append 的两行被本机旧编辑器覆盖）。
//
// 同步事件正常情况下会先 `refreshCurrent` 并丢掉 pending；但事件可能丢（WebView 节流、
// 挂载前 emit、或某条同步路没发）。这层是**落库前的最后一道检查**：
//   · 本地编辑基于的 base（编辑器加载时那份 json）
//   · 现库里那份 json
//   · 这次要写的 pending json
// 只有当「库里的 != base」且「pending != base」（确实有本地改动）时才拒绝写，改为刷新远端。
// 没有本地改动（pending == base）时照写，不会误伤普通保存。
export interface StaleSaveInput {
  base: string;
  db: string;
  pending: string;
}

export function shouldDropStaleSave(input: StaleSaveInput): boolean {
  const { base, db, pending } = input;
  if (!base || !db) return false;
  return db !== base && pending !== base;
}
