// P1「本地数据体检」（2026-12-02，运营 A 项 ⇒ owner 拍「完整做」）：
//   用户打开就看到"我的数据在哪、多大、上次备份/导出是什么时候"，结论一句话，报告可复制/可落盘。
//
// ## 三条口径（与 `lib/dataHealth.ts` 同源）
// · **只摆，不判定**：结论句与每一行都由纯函数 `buildDataHealth()` 给（⛔ 组件里不自己算 ✗）；
// · **读不到就写读不到**：三个来源任一读不到都如实上屏（⛔ 不显示 0 冒充"没有" ✗）；
// · **不出网**：报告只在本机复制/落盘，⛔ 不含设备号、地址、页面内容（路径属本机事实，用户自己看）。
//
// ⚠️ 浮层纪律照仓里那套：复用 `.confirm-overlay`/`.confirm-box`，登记返回栈 `useOverlayLayer("dataHealth")`。
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/api";
import { buildDataHealth, type BackupFactsPayload, type DataInventoryPayload } from "../lib/dataHealth";
import { readLocalMetrics } from "../lib/localMetrics";
import { useOverlayScrollLock } from "../hooks/useOverlayScrollLock";
import { useOverlayLayer } from "../hooks/useOverlayLayer";
import { toast } from "../store/toast";

export interface DataHealthDialogProps {
  open: boolean;
  onClose: () => void;
}

export function DataHealthDialog({ open, onClose }: DataHealthDialogProps) {
  useOverlayScrollLock(open);
  useOverlayLayer("dataHealth", open, onClose);
  const [inventory, setInventory] = useState<DataInventoryPayload | null>(null);
  const [backup, setBackup] = useState<BackupFactsPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadedAt, setLoadedAt] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setBusy(true);
    void (async () => {
      // 两条读数各读各的：一条失败不影响另一条（⛔ 不许因为备份读不到就整页空白）
      const [inv, bk] = await Promise.allSettled([api.dataInventory(), api.autoBackupStatus()]);
      if (!alive) return;
      setInventory(inv.status === "fulfilled" ? (inv.value as unknown as DataInventoryPayload) : null);
      setBackup(bk.status === "fulfilled" ? (bk.value as unknown as BackupFactsPayload) : null);
      setLoadedAt(Date.now());
      setBusy(false);
    })();
    return () => {
      alive = false;
    };
  }, [open]);

  const metrics = useMemo(() => readLocalMetrics(), [open, loadedAt]);
  const health = useMemo(
    () => buildDataHealth({ inventory, backup, metrics, lastExportAt: metrics.lastExportAt }),
    [inventory, backup, metrics],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(health.report);
      toast("体检报告已复制（只含路径与大小，不含页面内容）", "success");
    } catch (e) {
      toast(`复制失败：${e}`, "error");
    }
  };

  return createPortal(
    <div
      className="confirm-overlay"
      data-testid="data-health-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="confirm-box"
        role="dialog"
        aria-label="本地数据体检"
        aria-modal="true"
        data-testid="data-health-dialog"
        style={{ width: "min(600px, calc(100vw - 48px))", maxHeight: "84vh", overflowY: "auto" }}
      >
        <div className="confirm-head">
          <span className="confirm-icon">✓</span>
          <span className="confirm-title">本地数据体检</span>
        </div>

        <div
          className={`sync-status is-${health.headline.includes("读不到") ? "warn" : health.headline.includes("还没有备份") ? "warn" : "ok"}`}
          data-testid="data-health-headline"
        >
          {busy ? "读取中…" : health.headline}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "10px" }}>
          {health.rows.map((r) => (
            <div key={r.key} data-testid={`data-health-row-${r.key}`} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
                <span className="sync-row-label" style={{ flex: "none" }}>{r.label}</span>
                <span className="sync-hint" style={{ marginLeft: "auto" }}>{r.value}</span>
              </div>
              {r.note ? (
                <span className="sync-hint" style={{ opacity: 0.72, wordBreak: "break-all" }}>{r.note}</span>
              ) : null}
            </div>
          ))}
        </div>

        <p className="sync-hint" style={{ marginTop: "10px" }}>
          本页只读；报告里只有路径与大小，不含页面内容、设备号或密钥。
        </p>

        <div className="confirm-actions">
          <button className="confirm-cancel" data-testid="data-health-copy" onClick={() => void copy()}>
            复制报告
          </button>
          <button className="confirm-ok" data-testid="data-health-close" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
