// 判据：数据体检（纯函数）—— 三档结论、读不到如实说、报告与行逐字一致
import { describe, expect, it } from "vitest";
import { buildDataHealth, humanBytes, humanTime, type BackupFactsPayload, type DataInventoryPayload } from "./dataHealth";

const inv = (over: Partial<DataInventoryPayload> = {}): DataInventoryPayload => ({
  appDataDir: "C:/app",
  spacesDir: "C:/app/spaces",
  backupsDir: "C:/app/backups",
  dbs: [
    { spaceId: "aaaaaaaa-1", path: "C:/app/spaces/aaaaaaaa-1.db", bytes: 2048 },
    { spaceId: "bbbbbbbb-2", path: "C:/app/spaces/bbbbbbbb-2.db", bytes: 512 },
  ],
  totalBytes: 2560,
  unreadable: null,
  ...over,
});

const bk = (over: Partial<BackupFactsPayload> = {}): BackupFactsPayload => ({
  dir: "C:/app/backups",
  count: 3,
  bytes: 4096,
  lastSuccessUnix: 1_766_000_000,
  unreadable: null,
  ...over,
});

const metrics = (o: { exportOk?: number; conflictResolved?: number; lastExportAt?: number | null } = {}) => ({
  exportOk: o.exportOk ?? 0,
  conflictResolved: o.conflictResolved ?? 0,
  lastExportAt: o.lastExportAt ?? null,
});

describe("本地数据体检（运营 A 项）", () => {
  it("① 有备份 ＋ 导出过 ⇒ 结论是「能带走」", () => {
    const h = buildDataHealth({
      inventory: inv(),
      backup: bk(),
      metrics: metrics({ exportOk: 2, lastExportAt: 1_766_100_000_000 }),
      lastExportAt: 1_766_100_000_000,
    });
    expect(h.headline).toContain("能带走");
    expect(h.rows.find((r) => r.key === "files")?.value).toContain("2 个库");
    expect(h.rows.find((r) => r.key === "export")?.value).not.toBe("还没有导出过");
  });

  it("② 有备份但没导出 ⇒ 明说「还没成功导出过」", () => {
    const h = buildDataHealth({ inventory: inv(), backup: bk(), metrics: metrics(), lastExportAt: null });
    expect(h.headline).toContain("还没成功导出过");
    expect(h.rows.find((r) => r.key === "export")?.value).toBe("还没有导出过");
  });

  it("③ 没备份 ⇒ 明说「还没有备份」（⛔ 不许粉饰成正常）", () => {
    const h = buildDataHealth({
      inventory: inv(),
      backup: bk({ count: 0, lastSuccessUnix: null }),
      metrics: metrics(),
      lastExportAt: null,
    });
    expect(h.headline).toContain("还没有备份");
    expect(h.rows.find((r) => r.key === "backup")?.value).toBe("还没有");
  });

  it("④ 读不到库 ⇒ 结论先说读不到，且不假装 0 字节", () => {
    const h = buildDataHealth({
      inventory: inv({ unreadable: "读不到空间库目录：权限问题", dbs: [], totalBytes: 0 }),
      backup: bk(),
      metrics: metrics(),
      lastExportAt: null,
    });
    expect(h.headline).toContain("读不到本地库文件");
    expect(h.rows.find((r) => r.key === "files")?.value).toBe("读不到");
  });

  it("⑤ 报告正文与页面行**逐字一致**（可复制＝可核）", () => {
    const h = buildDataHealth({ inventory: inv(), backup: bk(), metrics: metrics(), lastExportAt: null });
    for (const r of h.rows) {
      expect(h.report, `报告里缺「${r.label}」`).toContain(`· ${r.label}：${r.value}`);
    }
    expect(h.report).toContain(`结论：${h.headline}`);
    // 脱敏口径：报告里不许出现设备号/地址这类字段名
    expect(h.report).not.toMatch(/device_id|addr|pubkey/);
  });

  it("⑥ 大小/时间的格式化口径", () => {
    expect(humanBytes(0)).toBe("0 B");
    expect(humanBytes(2048)).toBe("2.0 KB");
    expect(humanBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(humanTime(null)).toBe("还没有");
    // 秒与毫秒两种来源都要认（同一时刻）
    expect(humanTime(1_766_000_000)).toBe(humanTime(1_766_000_000_000));
  });
});
