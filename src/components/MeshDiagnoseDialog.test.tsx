// 判据（2026-12-01「连接体检」去噪）：**同标题的多台对端只渲染一张卡**（带「N 台」），
// 且计数 chips 能筛选 —— 这是 owner 截图里"一屏 12 张同款卡"的回归判据。
//
// 为什么是组件级而不是纯函数级：`clusterDiagnose` 已在 `meshDiagnose.test.ts` 里被测；
// 这里要钉的是**渲染结果**（合并后的标题真的只出现一次、筛选真的少了那一组）。
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import i18n from "../i18n";
import { MeshDiagnoseDialog } from "./MeshDiagnoseDialog";
import type { LanStatus, MeshWatermarks } from "../lib/platform/commands";

await i18n.changeLanguage("zh-CN");

const peers = [2, 3, 4].map((i) => ({
  device_name: `对端 ${i}`,
  device_id: `dev-${i}`,
  pubkey: "",
  addr: `127.0.0.1:${8000 + i}`,
  port: 8000 + i,
  last_seen_ms: 0,
  paired: true,
  serves_current: true,
  short_id: `s${i}`,
}));

const status = {
  enabled: true,
  listening: true,
  bind: "0.0.0.0:8788",
  device_name: "本机",
  device_id: "me",
  paired_count: 3,
  peers,
} as unknown as LanStatus;

// 三台对端都"还没有成功记录"（`online:null` / `lastOkAgoMs:null`）—— 就是 owner 截图里那几条
const watermarks = {
  spaceName: "空间",
  localMaxSeq: 3234,
  onlineCount: 0,
  offlineCount: 0,
  unknownCount: 3,
  note: "三台都还没有成功记录",
  peers: [2, 3, 4].map((i) => ({ index: i, cursor: 100 + i, online: null, lastOkAgoMs: null })),
} as unknown as MeshWatermarks;

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  flushSync(() => root.unmount());
  host.remove();
});

function render() {
  // ⚠️ 必须 `root.render(...)`：`flushSync(() => React.createElement(...))` **不会渲染**（只是造了个元素）
  flushSync(() =>
    root.render(
      React.createElement(MeshDiagnoseDialog, {
        open: true,
        status,
        round: null,
        watermarks,
        history: null,
        onReload: () => undefined,
        onClose: () => undefined,
      }),
    ),
  );

  // 对话框走 `createPortal(..., document.body)` ⇒ 内容挂在 body 上，不在 host 上
  return document.body;
}

describe("连接体检面板：同款卡合并", () => {
  it("① 三台「还没有成功记录」只出现**一次**标题，并带「3 台」", () => {
    const el = render();
    const text = el.textContent ?? "";
    const hits = (text.match(/这一台还没有成功记录/g) ?? []).length;
    expect(hits, `同标题应只渲染一次（实际 ${hits} 次）：${text.slice(0, 200)}`).toBe(1);
    expect(text).toContain("（3 台）");
  });

  it("② 分了三组（需要你动手 / 待观察 / 正常）", () => {
    const el = render();
    const t = el.textContent ?? "";
    expect(t).toContain("待观察");
    // 「正常」组存在时必须在（本夹具里局域网/端口那几项是 ok）
    expect(t.includes("正常")).toBe(true);
  });

  it("③ 点「待观察」chips ⇒ 只剩那一组（正常组消失）", () => {
    const el = render();
    const chip = el.querySelector('[data-testid="mesh-diagnose-filter-unknown"]') as HTMLButtonElement | null;
    expect(chip).toBeTruthy();
    flushSync(() => chip!.click());
    const t = el.textContent ?? "";
    expect(t).not.toContain("局域网发现");
    expect(t).toContain("这一台还没有成功记录");
  });

  it("④ 「立即同步」按钮只在面板给了回调、且该簇的下一步提到同步时出现，点了会回调", () => {
    let called = 0;
    const el = document.createElement("div");
    document.body.appendChild(el);
    const r = createRoot(el);
    flushSync(() =>
      r.render(
        React.createElement(MeshDiagnoseDialog, {
          open: true,
          status,
          round: null,
          watermarks,
          history: null,
          onReload: () => undefined,
          onSyncNow: () => {
            called += 1;
          },
          onClose: () => undefined,
        }),
      ),
    );
    // 水位那三台是 unknown（"待观察"），没有"立即同步"的指引 ⇒ 不该出现按钮
    // 水位那三台是 unknown（"待观察"）⇒ **那一簇**不该有按钮（其它 warn 簇有没有是另一回事）
    expect(document.body.querySelector('[data-testid="mesh-diagnose-sync-watermark-2"]')).toBeNull();
    flushSync(() => r.unmount());
    el.remove();

    // 造一条 warn（"在线但没拉齐" ⇒ next 含「立即同步」）再看按钮
    const el2 = document.createElement("div");
    document.body.appendChild(el2);
    const r2 = createRoot(el2);
    flushSync(() =>
      r2.render(
        React.createElement(MeshDiagnoseDialog, {
          open: true,
          status,
          round: null,
          watermarks: {
            ...watermarks,
            peers: [{ index: 2, cursor: 10, online: true, lastOkAgoMs: 1000 }],
          } as unknown as MeshWatermarks,
          history: null,
          onReload: () => undefined,
          onSyncNow: () => {
            called += 1;
          },
          onClose: () => undefined,
        }),
      ),
    );
    const btn = document.body.querySelector('[data-testid="mesh-diagnose-sync-watermark-2"]') as HTMLButtonElement | null;
    expect(btn, "warn 且 next 提『立即同步』⇒ 应给按钮").toBeTruthy();
    flushSync(() => btn!.click());
    expect(called).toBe(1);
    flushSync(() => r2.unmount());
    el2.remove();
  });
});
