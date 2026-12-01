// P1「连接体检」对话框：把 `meshDiagnose.ts` 算好的体检项摆出来，并提供
// 「重新读取 / 复制诊断包 / 关闭」三个动作。
//
// ## 三条口径（与 SyncPanel / personalSyncReadout 同源）
// · **只摆，不判定**：级别、原因、下一步全由 `diagnoseMesh()` 这个纯函数给（⛔ 组件里不自己再判一次档 ✗，
//   否则同一个读数会有两套解释）；组件只负责分组顺序与外观。
// · **不显示内部标识**：项标题来自 `title`，显示主体来自 `subject`（设备名）—— ⛔ 不出现 `device_id` /
//   地址 / 配对秘密 ✗（`INV-UI-copy-no-internal-ids`）。诊断包本身由 `meshDiagnosticText()` 生成，
//   那里已经把设备名/地址也摘掉了（见该文件头第 3 条）。
// · **读不到就写未知**：`status` 为 `null`（命令读不到/旧构建）时 `diagnoseMesh()` 只产一条 unknown，
//   这里照摆 —— ⛔ 不许摆成"一切正常" ✗。
//
// ## 为什么复用 `.confirm-overlay` / `.confirm-box` 这套壳
// 它是仓内既有的**居中模态**外观（底色/圆角/阴影/层级 1400 都在 `src/styles/confirm.css` 里 ✓）；
// 这里只把宽度与滚动改成"体检清单"需要的形状（多行、可滚）。⛔ 不新增 CSS 文件 ✗（本笔写域只有
// 4 个前端文件，样式一律复用既有类）。
// ⚠️ 如实交代一条**未验证项**：`check-overlay-registry` 的移动端几何验收按**类名**认层
// （`scripts/verify-mobile-overlays.mjs` 的 `OVERLAYS`），这里复用了 `.confirm-overlay`
// ⇒ 这一层的窄屏几何**没有单独被测过**（脚本里没有本对话框的条目，而加一条要改那个脚本 —— 超本笔写域）。
// 它仍然登记了返回栈（`useOverlayLayer("mesh-diagnose", …)`），所以安卓返回键能先关它 ✓。
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { LanStatus, MeshRoundReport, MeshWatermarks } from "../lib/platform/commands";
import type { SyncHistoryRow } from "../lib/meshDiagnose";
import {
  LEVEL_LABEL,
  clusterDiagnose,
  diagnoseMesh,
  meshDiagnosticText,
  type DiagnoseCluster,
  type DiagnoseItem,
} from "../lib/meshDiagnose";
import { useOverlayScrollLock } from "../hooks/useOverlayScrollLock";
import { useOverlayLayer } from "../hooks/useOverlayLayer";
import { inlineMd } from "../lib/inlineMd";
import { toast } from "../store/toast";
import { readLocalMetrics } from "../lib/localMetrics";

export interface MeshDiagnoseDialogProps {
  open: boolean;
  /** `lan_status` 的当前读数；`null` ＝ 这一次读不到。 */
  status: LanStatus | null;
  /** 本轮 `mesh_sync_now` 的读数（可选；用于"上一轮网格同步"那一项）。 */
  round?: MeshRoundReport | null;
  /** ⭐ §13.6 O2：当前空间水位读数（可选；用于"哪一台不同步、差多少"）。 */
  watermarks?: MeshWatermarks | null;
  /** ⭐ §13.6 O2 第二刀：最近同步轮次（可选；用于"最近几轮发生了什么"）。 */
  history?: SyncHistoryRow[] | null;
  /** 重新读一次 `lan_status`（由面板提供，⛔ 本组件不直接碰 api ✗）。 */
  onReload: () => Promise<void> | void;
  /**
   * ⭐ 2026-12-01（第二步）：**"需要你动手"那一组直给「立即同步」**，不用读完长句再自己去下面点。
   * ⛔ 组件仍不碰 api —— 这个回调由面板注进来（和 `onReload` 同一条口径）。
   */
  onSyncNow?: () => Promise<void> | void;
  onClose: () => void;
}

/** 级别 → 圆点色调类（复用「附近设备」那套点；⚠️ 仓里没有 `is-bad` 的点，问题档用警示色）。 */
function dotClass(level: DiagnoseItem["level"]): string {
  if (level === "ok") return " is-ok";
  if (level === "warn" || level === "bad") return " is-warn";
  return "";
}

/** 级别 → `.sync-status` 的语义色（仓内既有三档：ok / warn / err）。 */
function statusTone(level: DiagnoseItem["level"]): "ok" | "warn" | "err" {
  if (level === "ok") return "ok";
  if (level === "warn") return "warn";
  // `unknown` 与 `bad` 都用 err 的红/警示底？——`unknown` 是"没有结论"，
  // 摆成红色会读成"出错了" ⇒ 用中性底色（`is-warn` 只给 bad）。
  return level === "bad" ? "err" : "warn";
}

/**
 * ⭐ 2026-12-01（去噪）：一簇同标题的体检项 = **一张卡**。
 *
 * 现场（owner 截图）：4 台对端各一张"这一台还没有成功记录"，同一句"下一步"重复 4 遍。
 * 现在：标题相同时合成一张（标题后带「N 台」），展开后逐台列**差异**（谁、差多少）；
 * `next` 全相同时只印一次（在簇上），不同时才提示"逐台看"。
 */
function ClusterCard({
  cluster,
  onSyncNow,
}: {
  cluster: DiagnoseCluster;
  onSyncNow?: () => Promise<void> | void;
}) {
  const multi = cluster.items.length > 1;
  return (
    <details
      className="sync-row"
      data-testid={`mesh-diagnose-${cluster.key}`}
      // 单条且不是"正常"⇒ 默认展开（那是用户打开这个框要找的东西）；多条先折叠，避免一屏同款卡
      open={!multi && cluster.level !== "ok"}
    >
      <summary>
        <span className={`sync-nearby-dot${dotClass(cluster.level)}`} aria-hidden />
        <span className="sync-row-label">
          {cluster.subject ? `${cluster.subject} · ` : ""}
          {cluster.title}
          {multi ? `（${cluster.items.length} 台）` : ""}
        </span>
        <span className="sync-row-value">{LEVEL_LABEL[cluster.level]}</span>
        <span className="sync-row-caret" aria-hidden>
          ›
        </span>
      </summary>
      <div className="sync-row-body">
        {multi ? (
          <ul style={{ margin: 0, paddingInlineStart: "18px" }}>
            {cluster.items.map((it) => (
              <li key={it.key} data-testid={`mesh-diagnose-item-${it.key}`}>
                {/* ⭐ 2026-12-01：subject 可能就是 reason 的前缀（"对端 2：…"）⇒ 去重，别印两遍 */}
                {it.subject && !it.reason.startsWith(it.subject) ? (
                  <span className="sync-hint">{it.subject}：</span>
                ) : null}
                {/* 原因可能含后端原文（行内 Markdown）⇒ 过 `inlineMd`，否则屏上出现星号 */}
                <span className={`sync-status is-${statusTone(it.level)}`}>{inlineMd(it.reason)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={`sync-status is-${statusTone(cluster.level)}`}>
            {inlineMd(cluster.items[0].reason)}
          </p>
        )}
        {cluster.next ? (
          <p className="sync-hint">
            下一步：{cluster.next}
            {onSyncNow && (cluster.level === "warn" || cluster.level === "bad") && cluster.next.includes("立即同步") ? (
              <button
                type="button"
                className="sync-mini-btn"
                style={{ marginLeft: "8px" }}
                data-testid={`mesh-diagnose-sync-${cluster.key}`}
                onClick={() => {
                  void Promise.resolve(onSyncNow()).catch(() => undefined);
                }}
              >
                立即同步
              </button>
            ) : null}
          </p>
        ) : null}
        {!cluster.next && multi ? (
          <p className="sync-hint">每台的下一步不一样，展开逐台看（上面的行）。</p>
        ) : null}
      </div>
    </details>
  );
}

export function MeshDiagnoseDialog({
  open,
  status,
  round,
  watermarks,
  history,
  onReload,
  onSyncNow,
  onClose,
}: MeshDiagnoseDialogProps) {
  useOverlayScrollLock(open);
  useOverlayLayer("mesh-diagnose", open, onClose);
  const [busy, setBusy] = useState(false);
  // ⭐ 2026-12-01（去噪）：计数 chips 的筛选（点一下只看那一档；再点回到全部）
  const [filter, setFilter] = useState<"all" | "warn" | "unknown" | "ok">("all");
  // 纯函数只在读数变化时重算（默认时间可能变，但用户看的是内容；at 只进诊断包）。
  const diag = useMemo(
    () => diagnoseMesh(status, round, { watermarks, history }),
    [status, round, watermarks, history],
  );

  // 合并同标题 ⇒ 三组（需要你动手 / 待观察 / 正常）；筛选只影响"看哪一档"，**不影响判定**。
  const clusters = useMemo(() => clusterDiagnose(diag.items), [diag.items]);
  const sections = useMemo(() => {
    const keep = (c: DiagnoseCluster) =>
      filter === "all"
        ? true
        : filter === "warn"
          ? c.level === "warn" || c.level === "bad"
          : c.level === filter;
    const kept = clusters.filter(keep);
    return [
      {
        key: "warn" as const,
        label: "需要你动手",
        clusters: kept.filter((c) => c.level === "warn" || c.level === "bad"),
      },
      { key: "unknown" as const, label: "待观察", clusters: kept.filter((c) => c.level === "unknown") },
      { key: "ok" as const, label: "正常", clusters: kept.filter((c) => c.level === "ok") },
    ].filter((s) => s.clusters.length > 0);
  }, [clusters, filter]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const reload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onReload();
    } catch (e) {
      toast(`重新读取失败：${e}`, "error");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(meshDiagnosticText(diag));
      toast("诊断包已复制（不含设备号、地址与页面内容）", "success");
    } catch (e) {
      toast(`复制失败：${e}`, "error");
    }
  };

  return createPortal(
    <div
      className="confirm-overlay"
      data-testid="mesh-diagnose-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="confirm-box"
        role="dialog"
        aria-label="连接体检"
        aria-modal="true"
        data-testid="mesh-diagnose-dialog"
        style={{ width: "min(560px, calc(100vw - 48px))", maxHeight: "84vh", overflowY: "auto" }}
      >
        <div className="confirm-head">
          <span className="confirm-icon">✓</span>
          <span className="confirm-title">连接体检</span>
        </div>

        {/* ⭐ 总评：级别与那句话都来自纯函数（⛔ 组件里不自己数 ✗）。 */}
        <div className={`sync-status is-${statusTone(diag.overall)}`} data-testid="mesh-diagnose-headline">
          {diag.headline}
        </div>
        {/* ⭐ 2026-12-01：计数做成**可点筛选**（点一下就只看那一档；再点一次回到全部）。
            ⛔ 数字仍来自纯函数（组件不自己数）。 */}
        <div className="sync-hint" data-testid="mesh-diagnose-counts" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {(["all", "warn", "unknown", "ok"] as const).map((k) => {
            const label =
              k === "all"
                ? `全部 ${diag.items.length}`
                : k === "warn"
                  ? `需处理 ${diag.counts.warn + diag.counts.bad}`
                  : k === "unknown"
                    ? `待观察 ${diag.counts.unknown}`
                    : `正常 ${diag.counts.ok}`;
            const on = filter === k;
            return (
              <button
                key={k}
                type="button"
                className="sync-mini-btn"
                data-testid={`mesh-diagnose-filter-${k}`}
                aria-pressed={on}
                style={{ opacity: on ? 1 : 0.65, fontWeight: on ? 600 : 400 }}
                onClick={() => setFilter(on && k !== "all" ? "all" : k)}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* ⭐ 2026-12-01（去噪）：**同标题合并 ＋ 按"要不要动手"分三组**。
            原先 4 台对端各一张同款卡、同一句"下一步"重复 4 遍 ⇒ 一屏看不出该干什么。 */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
          {sections.map((sec) => (
            <section key={sec.key} data-testid={`mesh-diagnose-section-${sec.key}`}>
              <div className="sync-hint" style={{ fontWeight: 600, marginBottom: "4px" }}>
                {sec.label}（{sec.clusters.length}）
              </div>
              {/* 「正常」整组默认收起：用户打开这个框是为了找"哪里不对" */}
              <details open={sec.key !== "ok"} data-testid={`mesh-diagnose-group-${sec.key}`}>
                <summary className="sync-hint" style={{ cursor: "pointer" }}>
                  {sec.key === "ok" ? "展开/收起（都不需要处理）" : "展开/收起"}
                </summary>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
                  {sec.clusters.map((c) => (
                    <ClusterCard key={c.key} cluster={c} onSyncNow={onSyncNow} />
                  ))}
                </div>
              </details>
            </section>
          ))}
        </div>

        {/* ⭐ 2026-12-01（本机统计，**不出网**）：两个北极星的本地计数（owner 拍板只做本机） */}
        {(() => {
          const m = readLocalMetrics();
          return (
            <p className="sync-hint" data-testid="mesh-diagnose-local-metrics" style={{ marginTop: "10px" }}>
              本机统计（不出网）：成功导出 <b>{m.exportOk}</b> 次 · 冲突已裁决 <b>{m.conflictResolved}</b> 次
            </p>
          );
        })()}

        <div className="confirm-actions">
          <button
            className="confirm-cancel"
            data-testid="mesh-diagnose-reload"
            disabled={busy}
            onClick={() => void reload()}
          >
            {busy ? "读取中…" : "重新读取"}
          </button>
          <button
            className="confirm-cancel"
            data-testid="mesh-diagnose-copy"
            onClick={() => void copy()}
          >
            复制诊断包
          </button>
          <button className="confirm-ok" data-testid="mesh-diagnose-close" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
