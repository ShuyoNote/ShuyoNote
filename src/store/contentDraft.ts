import { create } from "zustand";
import type { ContentDraft } from "../lib/contentDraft";

// ② 「知识 → 内容草稿」（模板版，2026-12-02）：
//   命令面板生成草稿 ⇒ 存到这里 ⇒ `ContentDraftDialog` 打开预览（复制/保存 .md）。
//   为什么用 store：命令跑在 `lib/plugins` 那层（拿不到组件状态），而对话框挂在 App 上 ——
//   两边只通过这个 store 交接，⛔ 不互相 import。
interface ContentDraftState {
  open: boolean;
  draft: ContentDraft | null;
  show: (draft: ContentDraft) => void;
  close: () => void;
}

export const useContentDraft = create<ContentDraftState>((set) => ({
  open: false,
  draft: null,
  show: (draft) => set({ open: true, draft }),
  close: () => set({ open: false, draft: null }),
}));
