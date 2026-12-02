// ② 从编辑器读"当前多选的块"（Lexical 节点 key → 文本 ＋ blockId）
//
// 为什么读**多选模式**的 keys 而不是拖选文本：
//  · 运营的用法是"选中若干块 → 生成草稿"，块多选（`useBlockSelection`）本来就是这个语义，
//    而且它带着**块身份**（`readBlockId`）⇒ 每一条要点都能真的回跳；
//  · 拖选文本拿不到块边界，回链会退化成"页面级"，那就不是运营要的那件事了。
import { readBlockId } from "./blockIdentity";
import { useBlockSelection } from "../store/blockSelection";
import { useEditorStore } from "../store/editor";
import { useNotes } from "../store/notes";
import type { DraftBlock } from "./contentDraft";

/**
 * 读当前多选块（按**文档顺序**给，不是点击顺序 —— 写草稿要顺着读）。
 *
 * 读不到编辑器 / 没选块 ⇒ 返回空数组（⛔ 不抛错：这个函数只服务一个按钮）。
 */
export function readSelectedDraftBlocks(): DraftBlock[] {
  const editor = useEditorStore.getState().editor;
  const keys = useBlockSelection.getState().keys;
  if (!editor || keys.length === 0) return [];
  const picked = new Set(keys);
  const out: DraftBlock[] = [];
  try {
    editor.getEditorState().read(() => {
      // 顶层块按文档顺序遍历；只收被选中的那些
      for (const node of editor.getEditorState()._nodeMap.values()) {
        if (!picked.has(node.getKey())) continue;
        const text = (node.getTextContent?.() ?? "").trim();
        if (!text) continue;
        out.push({ blockId: readBlockId(node) || "", text });
      }
    });
  } catch {
    return [];
  }
  return out;
}

/** 当前页标题（草稿标题用；缺 ⇒ 空串，由纯函数兜底成「未命名」）。 */
export function readCurrentPageTitle(): string {
  const cur = useNotes.getState().current as { title?: string } | null;
  return (cur?.title ?? "").trim();
}

/** 当前页 id（回链与元信息用）。 */
export function readCurrentPageId(): string {
  return (useNotes.getState().currentId ?? "").trim();
}
