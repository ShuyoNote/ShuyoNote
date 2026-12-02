// ② 「内容草稿」预览对话框（2026-12-02，运营 C 项的"半步"、owner 拍「模板版」）
//
// 口径：
// · **只在预览里改**没有 —— 草稿是**纯函数生成的文本**，用户可以复制走或存成 .md，⛔ 不写回笔记本体；
// · 存盘走既有 `platform.dialog.save` ＋ `api.writeTextFile`（与导出对话框同一条路，⛔ 不新开写盘通道）；
// · 浮层纪律：复用 `.confirm-overlay`，登记返回栈 `useOverlayLayer("contentDraft")`。
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/api";
import { platform } from "../lib/platform";
import { useContentDraft } from "../store/contentDraft";
import { useOverlayScrollLock } from "../hooks/useOverlayScrollLock";
import { useOverlayLayer } from "../hooks/useOverlayLayer";
import { toast } from "../store/toast";

export function ContentDraftDialog() {
  const open = useContentDraft((s) => s.open);
  const draft = useContentDraft((s) => s.draft);
  const close = useContentDraft((s) => s.close);
  useOverlayScrollLock(open);
  useOverlayLayer("contentDraft", open, close);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open || !draft) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft.markdown);
      toast("草稿已复制（每条要点带着块回链 b:<id>）", "success");
    } catch (e) {
      toast(`复制失败：${e}`, "error");
    }
  };

  const save = async () => {
    try {
      const path = await platform.dialog.save({
        title: "草稿存为 .md",
        defaultPath: `${draft.title || "草稿"}.md`,
        filters: [{ name: "Markdown", extensions: ["md"] }],
      });
      if (!path) return;
      await api.writeTextFile(path, draft.markdown);
      toast(`已保存到 ${path}`, "success");
    } catch (e) {
      toast(`保存失败：${e}`, "error");
    }
  };

  return createPortal(
    <div
      className="confirm-overlay"
      data-testid="content-draft-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="confirm-box"
        role="dialog"
        aria-label="内容草稿"
        aria-modal="true"
        data-testid="content-draft-dialog"
        style={{ width: "min(680px, calc(100vw - 48px))", maxHeight: "84vh", overflowY: "auto" }}
      >
        <div className="confirm-head">
          <span className="confirm-icon">✓</span>
          <span className="confirm-title">内容草稿</span>
        </div>

        <p className="sync-hint" style={{ marginTop: "4px" }}>
          标题 ＋ {draft.points.length} 条要点（每条带 <code>b:&lt;块id&gt;</code> 回链）＋ 口播稿；
          不会写回笔记本体，复制或存成 .md 即可。
        </p>

        <pre
          data-testid="content-draft-text"
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            background: "var(--bg-sub)",
            borderRadius: "8px",
            padding: "10px",
            marginTop: "8px",
            maxHeight: "46vh",
            overflowY: "auto",
            fontSize: "var(--fs-13)",
            lineHeight: 1.6,
          }}
        >
          {draft.markdown}
        </pre>

        <div className="confirm-actions">
          <button className="confirm-cancel" data-testid="content-draft-copy" onClick={() => void copy()}>
            复制
          </button>
          <button className="confirm-cancel" data-testid="content-draft-save" onClick={() => void save()}>
            存为 .md
          </button>
          <button className="confirm-ok" data-testid="content-draft-close" onClick={close}>
            关闭
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
