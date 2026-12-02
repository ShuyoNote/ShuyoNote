// 判据：本机统计（不出网）—— 记账/读回/坏数据兜底/裁决后 +1
import { afterEach, describe, expect, it } from "vitest";
import {
  _resetLocalMetricsForTests,
  bumpLocalMetric,
  readLocalMetrics,
} from "./localMetrics";

afterEach(() => _resetLocalMetricsForTests());

describe("本机统计（owner 2026-12-01 拍：只做本机、不出网）", () => {
  it("① 初始全 0，且**不抛错**", () => {
    expect(readLocalMetrics()).toEqual({ exportOk: 0, conflictResolved: 0, lastExportAt: null });
  });

  it("② 记一次就 +1，两个键互不影响", () => {
    bumpLocalMetric("exportOk");
    bumpLocalMetric("exportOk");
    bumpLocalMetric("conflictResolved");
    expect(readLocalMetrics()).toMatchObject({ exportOk: 2, conflictResolved: 1 });
  });

  it("③ 未知键**不记**（防以后被当成通用打点口）", () => {
    // @ts-expect-error 故意传一个不在类型里的键
    bumpLocalMetric("somethingElse");
    expect(readLocalMetrics()).toEqual({ exportOk: 0, conflictResolved: 0, lastExportAt: null });
  });

  it("④ 存的值坏了（非 JSON / 负数）⇒ 读回安全值，不抛错", () => {
    localStorage.setItem("shuyonote:metrics", "{坏掉的");
    expect(readLocalMetrics()).toEqual({ exportOk: 0, conflictResolved: 0, lastExportAt: null });
    localStorage.setItem("shuyonote:metrics", JSON.stringify({ exportOk: -5, conflictResolved: "x" }));
    expect(readLocalMetrics()).toEqual({ exportOk: 0, conflictResolved: 0, lastExportAt: null });
  });
});
