// ⭐ 2026-12-01（owner 拍「只做本机统计」）：两个**北极星**的本地计数。
//
// 为什么在 localStorage 而不是数据库/同步面：
//  · owner 的选择是"**数据不出网**"；localStorage 天然是本机的（不随同步上行）；
//  · 这两个数只用来回答"我到底有没有把东西带走过 / 冲突有没有被处理"，够用即可，⛔ 不进诊断包；
//  · 以后若要做匿名上报，必须先把"采哪些字段"写成人话（运营文档 R-P1 口径），⛔ 不偷偷扩。
//
// ⚠️ 读写都做**兜底**：localStorage 不可用（隐私模式/被禁）⇒ 返回 0、不抛错、不阻断调用方。
export interface LocalMetrics {
  /** 成功导出过多少次（页面或空间，含附件包）—— 口径：执行完成且没有抛错。 */
  exportOk: number;
  /** 用户点击并成功裁决过多少次冲突（留本地/用远端都算）。 */
  conflictResolved: number;
  /** ⭐ 2026-12-02：**上一次成功导出**的时刻（毫秒；从没导出 ⇒ `null`）——「数据体检」用它回答"上次导出"。 */
  lastExportAt: number | null;
}

const KEY = "shuyonote:metrics";
const EMPTY: LocalMetrics = { exportOk: 0, conflictResolved: 0, lastExportAt: null };

function safeGet(): LocalMetrics {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<LocalMetrics>;
    return {
      exportOk: Number.isFinite(parsed.exportOk) ? Math.max(0, Math.trunc(parsed.exportOk as number)) : 0,
      conflictResolved: Number.isFinite(parsed.conflictResolved)
        ? Math.max(0, Math.trunc(parsed.conflictResolved as number))
        : 0,
      lastExportAt:
        typeof parsed.lastExportAt === "number" && Number.isFinite(parsed.lastExportAt) && parsed.lastExportAt > 0
          ? Math.trunc(parsed.lastExportAt)
          : null,
    };
  } catch {
    return { ...EMPTY };
  }
}

function safePut(v: LocalMetrics): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* 存不了就不记：⛔ 不许因为统计把业务打断 */
  }
}

/** 读当前计数（永远是完整对象；读不到＝全 0）。 */
export function readLocalMetrics(): LocalMetrics {
  return safeGet();
}

/** 记一次成功（`key` 只允许这两个，避免以后被当成通用打点口）。 */
export function bumpLocalMetric(key: keyof LocalMetrics): void {
  if (key !== "exportOk" && key !== "conflictResolved") return;
  const cur = safeGet();
  cur[key] += 1;
  // 导出成功时顺手记时刻（⛔ 不用单独一个函数：两个字段必须一起更新才不会对不上）
  if (key === "exportOk") cur.lastExportAt = Date.now();
  safePut(cur);
}

/** 只给测试/调试重置（⛔ 界面不提供"清零"按钮：数字小才诚实）。 */
export function _resetLocalMetricsForTests(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
