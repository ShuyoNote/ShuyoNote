// ⭐ 2026-12-02（运营 A 项「本地数据体检」）：把"我的数据在哪、多大、能不能带走"做成**只读、可复制、可截图**的一份读数。
//
// 设计口径（三条，缺一不可）：
// ① **只摆，不判定**：数字全部来自后端/既有读数（`data_inventory` / `auto_backup_status` / 本机统计），
//    ⛔ 组件里不自己算"够不够"；结论句也只由本文件的纯函数给（一处实现）。
// ② **读不到就写"读不到"**：`inventory.unreadable` / `backup.unreadable` 如实上屏，⛔ 不假装 0。
// ③ **不出网**：这份报告只在本机复制/落盘（`localMetrics` 同理），⛔ 不含设备号、地址、页面内容。
import type { LocalMetrics } from "./localMetrics";

/** `data_inventory` 的返回（与 `commands.ts` 的声明同形 —— 与 `BackupSettingsPanel` 同一套做法：本地声明，避免多一份契约）。 */
export interface DataInventoryPayload {
  appDataDir: string;
  spacesDir: string;
  backupsDir: string;
  dbs: Array<{ spaceId: string; path: string; bytes: number }>;
  totalBytes: number;
  unreadable: string | null;
}

/** `auto_backup_status` 的**用到的子集**（其余字段这一页不摆）。 */
export interface BackupFactsPayload {
  dir: string;
  count: number;
  bytes: number;
  lastSuccessUnix: number | null;
  unreadable: string | null;
}

export interface DataHealthRow {
  key: string;
  label: string;
  value: string;
  /** 补充一句（长度、位置、历史）——可空。 */
  note?: string;
}

export interface DataHealth {
  /** 一句话结论（含"能不能带走"）。 */
  headline: string;
  rows: DataHealthRow[];
  /** 可复制的报告正文（与页面逐字一致 —— 判据比的就是这个）。 */
  report: string;
}

/** 字节数 → 人能读的形态（1024 进制；小数一位，< 1 KB 不显示小数）。 */
export function humanBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "—";
  if (n < 1024) return `${Math.trunc(n)} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

/** 时间戳（Unix 秒或毫秒都可）→ "YYYY-MM-DD HH:mm"；空 ⇒ "还没有"。 */
export function humanTime(unix: number | null | undefined): string {
  if (!unix || !Number.isFinite(unix)) return "还没有";
  const ms = unix < 1e12 ? unix * 1000 : unix; // 秒 vs 毫秒：两个来源都有，统一按量级判断
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "读不到";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export interface DataHealthInputs {
  inventory: DataInventoryPayload | null;
  backup: BackupFactsPayload | null;
  metrics: LocalMetrics;
  /** 本机统计里"上一次成功导出"的时刻（毫秒；没有 ⇒ null）。 */
  lastExportAt: number | null;
}

/**
 * 组装体检读数（纯函数）。
 *
 * 结论句的三档（⛔ 不猜、不粉饰）：
 *   · 有备份 且 有导出过 ⇒ 「数据在本机，且有备份/导出的双保险」
 *   · 有备份 但 没导出过 ⇒ 「有备份，但还没导出过 —— 建议导一次证明能带走」
 *   · 没备份 ⇒ 「还没有备份 —— 建议先备份一次（设置 → 数据）」
 *   · 库都读不到 ⇒ 「读不到本地库文件（Web 版或目录权限问题）」
 */
export function buildDataHealth(i: DataHealthInputs): DataHealth {
  const inv = i.inventory;
  const bk = i.backup;
  const rows: DataHealthRow[] = [];

  const invUnreadable = inv?.unreadable ?? (!inv ? "这次没读到（命令不可用或平台不支持）" : null);
  rows.push({
    key: "files",
    label: "本地库文件",
    value: invUnreadable
      ? "读不到"
      : inv && inv.dbs.length > 0
        ? `${inv.dbs.length} 个库 ｜ 共 ${humanBytes(inv.totalBytes)}`
        : "还没有库文件",
    note: invUnreadable ?? (inv ? inv.spacesDir : ""),
  });
  if (inv && !invUnreadable) {
    for (const db of inv.dbs.slice(0, 8)) {
      rows.push({
        key: `db-${db.spaceId}`,
        label: `库 ${db.spaceId.slice(0, 8)}…`,
        value: humanBytes(db.bytes),
        note: db.path,
      });
    }
  }

  const bkUnreadable = bk?.unreadable ?? (!bk ? "这次没读到" : null);
  rows.push({
    key: "backup",
    label: "上次备份",
    value: bkUnreadable ? "读不到" : bk && bk.count > 0 ? humanTime(bk.lastSuccessUnix) : "还没有",
    note: bkUnreadable ?? (bk ? `${bk.count} 份快照 ｜ 共 ${humanBytes(bk.bytes)} ｜ ${bk.dir}` : ""),
  });

  rows.push({
    key: "export",
    label: "上次导出",
    value: i.metrics.exportOk > 0 ? humanTime(i.lastExportAt) : "还没有导出过",
    note: i.metrics.exportOk > 0 ? `累计成功导出 ${i.metrics.exportOk} 次` : "导出一次就能证明数据能带走",
  });

  rows.push({
    key: "conflicts",
    label: "冲突裁决",
    value: `累计 ${i.metrics.conflictResolved} 次`,
    note: "同步与未裁决冲突的实时读数在「连接体检」",
  });

  const hasBackup = !bkUnreadable && !!bk && bk.count > 0;
  const hasExport = i.metrics.exportOk > 0 && i.lastExportAt != null;
  let headline: string;
  if (invUnreadable) headline = `读不到本地库文件：${invUnreadable}`;
  else if (hasBackup && hasExport) headline = "数据在本机，备份与导出都有记录 —— 能带走";
  else if (hasBackup) headline = "有备份，但还没成功导出过 —— 建议导一次，证明能带走";
  else headline = "还没有备份 —— 建议先备份一次（设置 → 数据 → 立即备份）";

  const report = [
    "# 本地数据体检",
    "",
    `结论：${headline}`,
    "",
    ...rows.map((r) => `· ${r.label}：${r.value}${r.note ? `（${r.note}）` : ""}`),
    "",
    "（本报告只含路径与大小，不含设备号、地址、配对秘密或页面内容；生成于本机，未上传。）",
  ].join("\n");

  return { headline, rows, report };
}
