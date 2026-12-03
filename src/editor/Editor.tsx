import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { shortEditorError } from "../lib/editorErrorText";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import "./prismSetup";
import { CodeExtension, CodeIndentExtension } from "@lexical/code";
// 0.51 起 Prism 高亮注册搬到 @lexical/code-prism（@lexical/code 只留 Prism 无关的核心）
import { registerCodeHighlighting } from "@lexical/code-prism";
import { SHUYONOTE_TRANSFORMERS } from "./markdownTransformers";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getRoot, $createParagraphNode, $isElementNode, createEditor, ParagraphNode, type EditorState, type LexicalEditor, type LexicalNode } from "lexical";
// 块身份那一层：内存模型 ⇄ 落盘/同步形态（见 docs/plans/2026-09-18-crdt-block-id-ownership.md）
import { newBlockId, readBlockId, toLegacyDoc, toModelDoc, topLevelBlockIds } from "../lib/blockIdentity";
import { applyConflictBadges, installConflictBadges } from "./blockConflictBadge";
import { lazy, Suspense, useEffect, useMemo, useRef, memo } from "react";
import { toast } from "../store/toast";
import { useNotes } from "../store/notes";
import { shouldDropPendingSave } from "../lib/pendingSave";
import {
  bindPageToEditorViaPort,
  lineageClientIds,
  lineageFingerprint,
  type AsyncPageBinding,
  type PageStatePort,
} from "../lib/crdt/pageBinding";
import type { PageClaimPort } from "../lib/crdt/bootstrap";
import { lineageRefusalNotice } from "../lib/crdt/lineageNotice";
import { useEditorStore } from "../store/editor";
import { SlashMenuPlugin } from "./plugins/SlashMenuPlugin";import { InsertShortcutPlugin } from "./plugins/InsertShortcutPlugin";
import { ClickToEditPlugin } from "./plugins/ClickToEditPlugin";
import { AiSpaceTriggerPlugin } from "./plugins/AiSpaceTriggerPlugin";
import { PageLinkSuggestPlugin } from "./plugins/PageLinkSuggestPlugin";
import { PageLinkPlugin } from "./plugins/PageLinkPlugin";
import { InlineFormulaPlugin } from "./plugins/InlineFormulaPlugin";
import { ImagePastePlugin } from "./plugins/ImagePastePlugin";
import { BookmarkPastePlugin } from "./plugins/BookmarkPastePlugin";
import { CodePasteCleanPlugin } from "./plugins/CodePasteCleanPlugin";
import { SearchHighlightPlugin } from "./plugins/SearchHighlightPlugin";
import { FindPlugin } from "./plugins/FindPlugin";
import { SelectionToolbarPlugin } from "./plugins/SelectionToolbarPlugin";
import { DictionaryLookupPlugin } from "./plugins/DictionaryLookupPlugin";
import { LinkPopoverPlugin } from "./plugins/LinkPopoverPlugin";
import { TableMenuPlugin } from "./plugins/TableMenuPlugin";
import { TableResizerPlugin } from "./plugins/TableResizerPlugin";
// ⭐ owner 2026-10-01：**取消拖拽橡皮筋功能**（拖块时的幽灵 ＋ block-drop-line 指示线）。
// ⭐ owner 2026-10-02（本行下方那次改动的更正）：**手柄要回来** ——「只恢复 ⋮⋮ 手柄与块菜单，
//    不恢复拖拽」✓ ⇒ 组件**重新挂载**（见下方渲染处 ✓），但 `dragEnabled` **保持默认 false** ✗
//    ⇒ 左侧沟槽的 ⋮⋮ 与"点一下出块菜单"回来了 ✓，10-01 取消的橡皮筋**没有**回来 ✓。
import { BlockDragPlugin } from "./plugins/BlockDragPlugin";
import { BlockSelectionPlugin } from "./plugins/BlockSelectionPlugin";
import { api } from "../lib/api";
import { BlockInsertPlugin } from "./plugins/BlockInsertPlugin";
import { BlockRefPlugin } from "./plugins/BlockRefPlugin";
import { PdfRefPlugin } from "./plugins/PdfRefPlugin";
import { BlockSelectorPlugin } from "./plugins/BlockSelectorPlugin";
import { BlockRefSyncPlugin } from "./plugins/BlockRefSyncPlugin";
import {
  ensureBlockIdOnTopLevelNode,
  SELF_OWNED_BLOCK_ID_NODE_TYPES,
  upgradeCodeToBlockNode,
  upgradeMermaidCodeNode,
  upgradeHeadingToBlockNode,
  upgradeHorizontalRuleToBlockNode,
  upgradeListToBlockNode,
  upgradeParagraphToBlockNode,
  upgradeQuoteToBlockNode,
  upgradeTableToBlockNode,
} from "./blockIdTransform";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode } from "@lexical/list";
import { SafeCodeNode } from "./nodes/SafeCodeNode";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { TableNode } from "@lexical/table";
import { CodeBlockToolbar } from "./plugins/CodeBlockToolbar";

import { editorTheme as theme, EDITOR_NODES, ALLOWED_NODE_TYPES } from "./config";
import { collectColumnsText } from "../lib/columnsText";

interface EditorProps {
  contentJson: string;
  onSave: (contentJson: string, contentText: string) => void;
  autoFocus?: boolean;
  pageId: string;
  searchQuery?: string;
}

import { lexicalStateValid } from "../lib/lexicalValidate";

// A throwaway editor with the same node registry, used to PRE-PARSE a saved
// content string. If any node is malformed, Lexical catches the error internally
// and routes it to `editor._onError` — by default `console.error` (which spams the
// console). We install a handler that records the reason so we can surface WHY a
// page fell back to empty, without flooding the console on every keystroke.
let lastProbeError: unknown = null;
const probeEditor = createEditor({
  nodes: EDITOR_NODES,
  onError: (e) => {
    lastProbeError = e;
  },
});

/** Rebuild the doc from only the top-level blocks that Lexical can parse. A block
 *  that fails (bad node in `children` or `$slots`) is dropped; good blocks are
 *  kept so a mostly-valid page still renders instead of showing blank. */
function salvageByBlock(contentJson: string | null | undefined): EditorState | null {
  if (!contentJson) return null;
  try {
    const parsed = JSON.parse(contentJson);
    const root = parsed?.root;
    if (!root || !Array.isArray(root.children) || root.children.length === 0) return null;
    const origError = console.error;
    const kept: unknown[] = [];
    for (const block of root.children) {
      const probeDoc = JSON.stringify({ type: "root", version: 1, children: [block] });
      console.error = () => {};
      let ok = false;
      try {
        const st = probeEditor.parseEditorState(probeDoc);
        ok = !!st && !st.isEmpty();
      } catch {
        ok = false;
      } finally {
        console.error = origError;
      }
      if (ok) kept.push(block);
    }
    if (kept.length === 0) return null;
    root.children = kept;
    console.error = () => {};
    try {
      const st = probeEditor.parseEditorState(JSON.stringify(parsed));
      return st && !st.isEmpty() ? st : null;
    } catch {
      return null;
    } finally {
      console.error = origError;
    }
  } catch {
    return null;
  }
}

/** Walk a content doc (children + $slots) and return the FIRST node that would
 *  make Lexical throw — a missing/blank/`"undefined"`/unregistered `type`. Returns
 *  a short JSON snippet of that node so the exact offender is identifiable. */
function scanBadNode(contentJson: string | null | undefined, allowed: Set<string>): string | null {
  if (!contentJson) return null;
  try {
    const parsed = JSON.parse(contentJson);
    const root = parsed?.root;
    if (!root || typeof root !== "object") return null;
    const bad = (n: unknown): string | null => {
      if (!n || typeof n !== "object" || Array.isArray(n)) return null;
      const node = n as Record<string, unknown>;
      const t = node.type;
      if (typeof t !== "string" || !t || t === "undefined" || t === "null" || !allowed.has(t)) {
        return JSON.stringify(node).slice(0, 200);
      }
      if (Array.isArray(node.children)) {
        for (const c of node.children) {
          const r = bad(c);
          if (r) return r;
        }
      }
      if (node.$slots && typeof node.$slots === "object") {
        for (const k of Object.keys(node.$slots)) {
          const r = bad((node.$slots as Record<string, unknown>)[k]);
          if (r) return r;
        }
      }
      return null;
    };
    return bad(root);
  } catch {
    return null;
  }
}

/** @returns a parsed EditorState if the content parses cleanly, else null (empty). */
function isEmptyRootDoc(json: string): boolean {
  try {
    const parsed = JSON.parse(json);
    const root = parsed?.root;
    return !!root && Array.isArray(root.children) && root.children.length === 0;
  } catch {
    return false;
  }
}

/** @returns a parsed EditorState if the content parses cleanly, else null (empty). */
function parseEditorState(contentJson: string): EditorState | null {
  if (contentJson) {
    // lexicalStateValid now SANITIZES: it drops malformed children (e.g. nodes
    // missing `type`) and keeps the good block content, so a mostly-valid page
    // still renders. It returns null only when nothing usable remains or the doc
    // isn't parseable. Log a clear marker when we have to fall back to empty so
    // we can confirm which build the browser is running and capture the raw JSON.
    const valid = lexicalStateValid(contentJson, ALLOWED_NODE_TYPES);
    if (!valid) {
      console.warn("[ShuyoNote] 页面内容不可用(打开空白)。content_json 长度:", contentJson.length, "片段:", contentJson.slice(0, 300));
      return null;
    }
    // ★ 老形态（落盘/同步）→ **内存模型**：`paragraph` 换成 `shuyo-paragraph`，顶层块补齐块 ID。
    // 顺序有意如此：**先按老形态校验/净化**（wire 格式才是我们承诺稳定的那一种），再换模型类型。
    contentJson = toModelDoc(valid, newBlockId);
  }
  // Lexical catches a malformed node internally and routes it to the editor's
  // onError (a no-op here), returning an EMPTY state — so `probeEditor` never
  // throws; we decide the outcome by whether the parsed state is empty.
  const origError = console.error;
  console.error = () => {};
  try {
    lastProbeError = null;
    const state = probeEditor.parseEditorState(contentJson ?? "");
    if (!state || state.isEmpty()) {
      // 合法空 root（children 为空）就是正常的空白页——返回 null，让 LexicalComposer
      // 用默认空根(非空)初始化，而不是空 EditorState(会报 "editor state is empty")。
      if (isEmptyRootDoc(contentJson)) {
        return null;
      }
      const wholeDocErr = lastProbeError;
      // Some node survived sanitization in a non-`children` spot (e.g. `$slots`);
      // rescue the good top-level blocks rather than showing a blank page.
      const salvaged = salvageByBlock(contentJson);
      if (!salvaged && contentJson) {
        console.warn(
          "[ShuyoNote] 页面整页/逐块均失败(确定为空白)。parse error:",
          String((wholeDocErr as Error)?.message ?? wholeDocErr),
          "| offending node:",
          scanBadNode(contentJson, ALLOWED_NODE_TYPES) ?? "(none found)",
          "| content_json:",
          contentJson.slice(0, 600),
        );
      }
      return salvaged;
    }
    return state;
  } catch {
    return salvageByBlock(contentJson);
  } finally {
    console.error = origError;
  }
}

// Generate a stable block id (UUID v4). 实现在 `lib/blockIdentity.ts`（全应用只留一份）。
// 这一层还要用它做**两形态互转**：内存用 `shuyo-paragraph`（块 ID 是声明属性，CRDT 才同步得到），
// 落盘/同步一律还原成 `paragraph` + `blockId` 字段。见 docs/plans/2026-09-18-crdt-block-id-ownership.md。

// Read the persisted block ids from a serialized editor state, in top-level
// child order (null where a block has no id yet, e.g. legacy documents).
// ⚠️ 老形态（落盘/同步）里 `blockId` 是**注入的字段**，所以要在这里读出来 → 种进内存模型的节点上。
function extractSeedIds(contentJson: string): (string | null)[] {
  return topLevelBlockIds(contentJson).map((id) => (id.length > 0 ? id : null));
}

// Serialize an editor state, injecting a stable `blockId` into every top-level
// block. Ids are memoized by Lexical node key so reordering/copy-paste keeps
// each block's identity, while pasted/duplicated blocks get fresh ids.
function serializeWithBlockIds(editorState: EditorState, map: Map<string, string>): string {
  const json: any = editorState.toJSON();
  editorState.read(() => {
    const root = $getRoot();
    const children = root.getChildren();
    const rootChildren = json?.root?.children;
    if (Array.isArray(rootChildren)) {
      children.forEach((child, i) => {
        if (i >= rootChildren.length) return;
        // 内存模型里的节点（如 `BlockParagraphNode`）自己就带块 ID（`exportJSON` 已写出）；
        // `map` 仍是**会话内的权威**（跨重排/复制粘贴保持身份，与今天一致），
        // 所以这里：map 没有就优先用模型里的 ID（避免每次保存都把已有 ID 换掉），最后才新造。
        const modelId = readBlockId(json?.root?.children?.[i]);
        let id = map.get(child.getKey());
        if (!id) {
          id = modelId || newBlockId();
          map.set(child.getKey(), id);
        }
        rootChildren[i].blockId = id;
      });
    }
  });
  // ★ 写出去之前**还原成老形态**：`shuyo-paragraph` → `paragraph`。
  // 落盘/同步的 JSON 里不许出现模型 type（旧版本客户端会把未注册类型整块丢掉 = 段落全丢）。
  return toLegacyDoc(JSON.stringify(json));
}

// Tag each top-level block's DOM element with `data-block-id` so block-reference
// jumps can locate and scroll to it.
function tagBlockDoms(editor: LexicalEditor, map: Map<string, string>, editorState: EditorState) {
  const pairs: [string, string][] = [];
  editorState.read(() => {
    const root = $getRoot();
    root.getChildren().forEach((child) => {
      const id = map.get(child.getKey());
      if (id) pairs.push([child.getKey(), id]);
    });
  });
  pairs.forEach(([key, id]) => {
    const dom = editor.getElementByKey(key);
    if (dom) dom.setAttribute("data-block-id", id);
  });
}

// Seed the block-id map on mount (matching persisted order), keep DOM tags in
// sync, and scroll to a pending focus target after block-reference jumps.
function BlockIdPlugin({
  seedIds,
  map,
}: {
  seedIds: (string | null)[];
  map: Map<string, string>;
}) {
  const [editor] = useLexicalComposerContext();
  const focusBlockId = useEditorStore((s) => s.focusBlockId);
  const conflictBlockIds = useEditorStore((s) => s.conflictBlockIds);

  // Seed ids once, matching persisted order.
  useEffect(() => {
    editor.getEditorState().read(() => {
      const root = $getRoot();
      root.getChildren().forEach((child, i) => {
        map.set(child.getKey(), seedIds[i] ?? newBlockId());
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // 新建的段落（粘贴 / markdown 导入 / HTML 导入 / 空编辑器首段，以及 Lexical 内部自己造的）
  // 一律**升级成模型段落**（`shuyo-paragraph` + 声明块 ID）：这样块 ID 来自**模型**，
  // 而不是等到保存时才注入 JSON（那种 ID 在 CRDT 平面里没有稳定身份）。
  // 创建段落的调用点太散，逐个改必漏 ⇒ 用节点变换一处覆盖。理由见 `blockIdTransform.ts`。
  useEffect(
    () => editor.registerNodeTransform(ParagraphNode, upgradeParagraphToBlockNode),
    [editor],
  );
  // 标题同理（第 4 步逐类型加，每加一个类型补一条判据）。
  useEffect(
    () => editor.registerNodeTransform(HeadingNode, upgradeHeadingToBlockNode),
    [editor],
  );
  // 引用（第 4 步第二个类型）。
  useEffect(
    () => editor.registerNodeTransform(QuoteNode, upgradeQuoteToBlockNode),
    [editor],
  );
  // 列表（第 4 步第三个类型）。
  useEffect(
    () => editor.registerNodeTransform(ListNode, upgradeListToBlockNode),
    [editor],
  );
  // 代码块（第 4 步第四个类型）。变换注册在 SafeCodeNode 上（它的 type 是 `"code"`）。
  useEffect(
    () => editor.registerNodeTransform(SafeCodeNode, upgradeCodeToBlockNode),
    [editor],
  );
  // 水平线（第 4 步第五个类型）。
  useEffect(
    () => editor.registerNodeTransform(HorizontalRuleNode, upgradeHorizontalRuleToBlockNode),
    [editor],
  );
  // 表格（第 4 步第六个类型）。
  useEffect(
    () => editor.registerNodeTransform(TableNode, upgradeTableToBlockNode),
    [editor],
  );
  // 自有节点（不需要新 type）：只给**新建的顶层块**补身份。清单在 `SELF_OWNED_BLOCK_ID_NODE_TYPES`，
  // 新增一类自有节点只要往那个数组加一行（注册与判据共用同一份清单，不会漏）。
  useEffect(() => {
    const disposers = SELF_OWNED_BLOCK_ID_NODE_TYPES.map((node) =>
      editor.registerNodeTransform(node, ensureBlockIdOnTopLevelNode),
    );
    return () => {
      for (const dispose of disposers) dispose();
    };
  }, [editor]);

  // Tag DOMs on mount and on every update.
  useEffect(() => {
    tagBlockDoms(editor, map, editor.getEditorState());
    return editor.registerUpdateListener(({ editorState }) => {
      tagBlockDoms(editor, map, editorState);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // 点击「最后一行下方空白」：若最后一行非空则追加空段落并聚焦，可立即输入。
  useEffect(() => {
    const root = editor.getRootElement();
    const host = root?.parentElement ?? root;
    if (!host) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, button, select, a, [contenteditable='false']")) return;
      let lastKey = "";
      try {
        editor.getEditorState().read(() => {
          const last = $getRoot().getLastChild();
          if (!last) return;
          lastKey = last.getKey();
        });
      } catch {
        return;
      }
      if (!lastKey) return;
      const el = editor.getElementByKey(lastKey);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (e.clientY < r.bottom - 4) return; // 不在最后一行下方
      editor.update(() => {
        const last = $getRoot().getLastChild();
        if (!last) return;
        if ((last as any).isEmpty?.()) {
          (last as any).selectStart?.();
        } else {
          const p = $createParagraphNode();
          $getRoot().append(p);
          p.selectStart();
        }
      });
      setTimeout(() => root?.focus(), 0);
    };
    host.addEventListener("mousedown", onDown);
    return () => host.removeEventListener("mousedown", onDown);
  }, [editor]);

  // Enable Prism-based syntax highlighting for code blocks (only tokenizes on
  // code-node updates; does not loop because it doesn't trigger further updates).
  useEffect(() => {
    return registerCodeHighlighting(editor);
  }, [editor]);

  // Scroll to + highlight the focused block. Retries briefly so cross-page jumps
  // land after the new editor mounts (the old editor unmounts and cancels here).
  useEffect(() => {    if (!focusBlockId) return;
    let cancelled = false;
    let attempts = 0;
    const attempt = () => {
      if (cancelled) return;
      tagBlockDoms(editor, map, editor.getEditorState());
      const el = document.querySelector(`[data-block-id="${focusBlockId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("block-flash");
        window.setTimeout(() => el.classList.remove("block-flash"), 1800);
        useEditorStore.getState().clearFocusBlockId();
      } else if (attempts < 30) {
        attempts += 1;
        window.setTimeout(attempt, 100);
      } else {
        useEditorStore.getState().clearFocusBlockId();
      }
    };
    const raf = requestAnimationFrame(attempt);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [focusBlockId, editor, map]);

  // 阶段 1 · **冲突块角标**：提示条把"哪几块有未决冲突"发布到 store，这里把它打到 DOM 上。
  // 每次 editor update 之后再打一遍 —— Lexical 结构一变会重建 DOM，类名会跟着没；
  // 没有冲突（空表）时只清一次，不挂 listener。
  // "打一次 + 每次 update 重打"这段形状抽在 `installConflictBadges` 里（macOS 要的负判据就钉在它上）。
  useEffect(() => {
    if (conflictBlockIds.length === 0) {
      applyConflictBadges([]);
      return;
    }
    return installConflictBadges(editor, () => {
      tagBlockDoms(editor, map, editor.getEditorState());
      applyConflictBadges(conflictBlockIds);
    });
  }, [conflictBlockIds, editor, map]);

  return null;
}

// Lazy-load the drawing editor modal so the (large) Excalidraw bundle is split
// into its own chunk and only fetched when a user actually edits a drawing.
const DrawingEditorModal = lazy(() => import("../components/DrawingEditorModal"));

/**
 * 阶段 1 · **正文文本的本地修复**（见 `lib/pageTextRepair.ts`）。
 *
 * 合并 / 裁决产物的正文仍是页级胜方那一份（那种内容是拼出来的、没有编辑器参与），
 * 于是这里趁**编辑器已经把文档解析好**的时候按编辑器语义算一遍，交给那一层去比、不同才写回 ——
 * 只动正文（不动内容、不动 `dirty`）。**比较在那一层里做**（界面文件读那一列会把收口门禁顶红）。
 */
/**
 * 冲刺 S3b-2d（2026-09-23）：**把这一页绑到真编辑器上**。
 *
 * 它是整条冲刺唯一"真应用侧"的接线点，做四件事（顺序不能变，理由见 `lib/crdt/pageBinding.ts`）：
 *   1. 用编辑器**当前内容**（走保存路径同一个 serializer ⇒ 含块身份）当 seed；
 *   2. `bindPageToEditorViaPort`：**先读状态**（有 ⇒ 载入；没有 ⇒ 由 seed 建一次并立刻落盘）；
 *   3. 订阅 `onLocalEdit` ⇒ 每次**真·本地编辑**把状态存回（远端合并/载入**不**触发，见 S3b-1）；
 *   4. 卸载/换页时 `dispose()`（撤监听）。
 *
 * 三条纪律：
 *   · **不静默**：绑定失败如实 `toast` ＋ 控制台报错；状态存失败也如实报（页面本身仍可编辑）；
 *   · **不挡住编辑器**：绑定是异步的，失败也不让页面打不开；
 *   · 存的失败**不吞**：`persist()` 的 promise 必须 `.catch`（它是 IPC/平台命令）。
 */
function PageCrdtBinding({
  pageId,
  blockIds,
}: {
  pageId: string;
  blockIds: { current: Map<string, string> };
}) {
  const [editor] = useLexicalComposerContext();
  // ⭐ 2026-12-01（U4 尾巴①）：裁决/外部写之后要**强制重绑**（同 id 也要换内容）。
  //   `reloadPage` 会自增它 ⇒ 下面的 effect 重跑 ⇒ 用新的落盘内容重新水合。
  const reloadSeq = useNotes((s) => s.pageReloadSeq ?? 0);

  useEffect(() => {
    if (!pageId) return;
    let disposed = false;
    let binding: AsyncPageBinding | null = null;

    const port: PageStatePort = {
      read: (id) => api.readPageState(id),
      save: async (id, state) => {
        await api.savePageState(id, state);
        // ⭐ **U4-B S1（2026-11-19）**：顺手记下"这一版写在哪条血统上"（前端算 —— Rust 侧解不了 CRDT 二进制）。
        //   推那一侧会把它挂到载荷 `_lineage_fp`；空 ⇒ 载荷逐字节不变。
        //   ⚠️ 失败**不许**把"保存"拖红（它只服务"冲突时能不能判"），但也不许静默。
        try {
          await api.setPageLineageFp(id, lineageFingerprint(lineageClientIds(state)));
        } catch (e) {
          console.warn("[crdt] 血统指纹没记上（下一次保存会再试）", e);
        }
      },
      // §11.4 收口：桌面 pull 收下的**待并远端状态**（Web 平台恒为空 —— 它当场合并）。
      readPending: (id) => api.readPendingPageStates(id),
      clearPending: (id) => api.clearPendingPageStates(id),
      // ★ §13.3 第 1 条（第 49 轮）：合并/承接之后把**投影**也写回落盘那一列 ——
      //   不写它，反链/插件/AI/导出要等**下一次保存**才看到刚并进来的内容
      //   （`json` 由 `pageBinding` 那一层按状态算好；判据与纪律全在文档内容层）。
      writeProjection: (id, json) => api.writePageProjection(id, json),
      // ★ §13.3 第 2 条（第 49 轮）：被拒的远端状态**当场留痕**（含对端那一版的投影快照）——
      //   判定"血统相不相关"只有这一侧做得了（要 Yjs），存到哪是平台的事；去重在存储那一层。
      recordLineageConflict: (args) => api.recordLineageConflict(args),
      // ★ 2026-11-29（U4 缺口）：**CRDT 快捷路径判出的块级冲突**落表 ——
      //   Yjs 直接合是"后写胜"，会把本地那版静默覆盖（真机 U4-FINAL 实测）；
      //   这一层负责把"同块双改"交给同一张 `page_conflicts` 表 ⇒ 现有裁决 UI 原样可用。
      recordBlockConflicts: (id, conflicts) =>
        api.recordPageConflicts(
          id,
          conflicts.map((c) => ({
            block_id: c.blockId,
            reason: c.reason,
            local_json: c.localJson ?? null,
            remote_json: c.remoteJson ?? null,
          })),
        ),
    };

    // S9：**claim 端口**。问同步服务"这一页的首条血统归谁"：
    //   · 拿到 ⇒ 由本机建血统（＝今天的行为）；
    //   · 别人先 claim 过（服务端 **200 ＋ `granted:false`**）⇒ `bindPageToEditorViaPort` 会
    //     **不建并抛出**，由下面那个 catch **如实 toast**（措辞是给用户看的）；
    //   · 问不到（没配置同步／没选空间／离线／401／**403**／5xx）⇒ 归一成"离线"那一支 ⇒ **照旧能写**。
    // ⚠️ **传下去的是本地工作空间 id（页所属那一个）**，不是远端 `space_id` —— 后者由平台层从
    //    该工作空间的档案里取（两套 id，传错必然 403：见 `crdt/claimScope.ts` 文件头）。
    const claim: PageClaimPort = {
      async claim(id) {
        // ★ S9：用**这一页自己的工作空间**（`api.getPage` 回的行里有 `workspace_id`），而不是
        //   "当前工作空间" —— 后者在**跨工作空间**打开页面时会问错地方（服务端按门禁拒掉 ⇒ 只落
        //   "离线临时建"那一支：可用但**未裁定**）。
        //   取不到（页不存在／命令失败）⇒ 如实 `console.warn` 再退回当前工作空间（不静默）。
        let workspaceId = "";
        try {
          const page = (await api.getPage(id)) as { workspace_id?: unknown } | null;
          workspaceId = typeof page?.workspace_id === "string" ? page.workspace_id : "";
        } catch (e) {
          console.warn("[crdt] 取这一页的工作空间失败，退回当前工作空间", e);
        }
        if (!workspaceId) workspaceId = await api.getActiveWorkspaceId();
        const res = await api.claimPageLineage({ workspace_id: workspaceId, page_id: id });
        // ⚠️ "用不了"（没同步配置／没选空间／网络不通）由平台侧用**结果标记**回（不是异常 ——
        //    异常会被平台 invoke 层记成 error，浏览器门禁会红）。这里把它**转成**异常交给上层
        //    `claimVerdict` 归一成 `unavailable` ⇒ 走"离线临时建"那一支（照旧能写）。
        if (res?.unavailable) throw new Error("claim 当前用不了（没有同步配置或网络不通）");
        return res?.granted === true;
      },
    };

    void (async () => {
      try {
        // seed：与保存路径**同一个** serializer（`serializeWithBlockIds`）⇒ 含块身份、不另铸一套
        const seedJson = serializeWithBlockIds(editor.getEditorState(), blockIds.current);
        const b = await bindPageToEditorViaPort({ port, pageId, editor, seedJson, claim });
        if (disposed) {
          b.dispose();
          return;
        }
        binding = b;
        // ⭐ 2026-10-05：**CRDT 平面上的老内容也要迁移**（` ```mermaid ` 的代码块 ⇒ 图）。
        //
        // 为什么"改了 `toModelDoc` 还是看不到图"（owner 实测两次）：
        //   · `toModelDoc` 那条只走 **JSON 落盘形态**的加载路（本文件上面那个 `parseEditorState(…)`，
        //     ⚠️ 这里刻意不写出那个列名 —— `check-doc-content-access` 把**注释里**的列名也算一处直接引用）；
        //   · 页面一旦绑了 CRDT，编辑器内容来自**已经持久化的 Yjs 文档** —— 那份文档是**改之前**
        //     建的。实测判据：那页 `page_crdt` 里有一行、`state` 204,946 B，解出来含
        //     `shuyo-code` ＋ `flowchart LR…` 源文 ⇒ **内容源就是它**，JSON 侧迁移被绕过 ✗；
        //   · 注册在别处的节点变换也指望不上：它在自己的 `useEffect` 里注册，而内容在**绑定这一刻**
        //     才灌进编辑器 —— 顺序上可能先灌内容、后注册 ⇒ 变换看不到那些"早就在"的 code 节点。
        //   ⇒ 绑定完成后**显式走一遍整棵树**（`upgradeMermaidCodeNode` 只认 mermaid、其余不动 ⇒ 幂等）。
        editor.update(
          () => {
            const visit = (node: LexicalNode): void => {
              if (upgradeMermaidCodeNode(node)) return; // 换掉了就别再往下走
              if ($isElementNode(node)) for (const child of node.getChildren()) visit(child);
            };
            for (const child of $getRoot().getChildren()) visit(child);
          },
          { discrete: true },
        );
        // ★ 冲刺 §13.3 第 2 条（第 49 轮）：**`pendingSkipped > 0` 不许再只留在 `console.warn` 里**。
        //   那是"这一页有对端改动因为血统无关被拒、本机那版原样保留"—— 用户必须看得见
        //   （与 `main.tsx` 的 `lineageConflict` **同一个措辞来源**：`lineageRefusalNotice`）。
        //   ⚠️ 仍然**没有**裁决 UI（用户不能选"要哪一条血统"）：那要动 `page_conflicts`/裁决面，
        //   见冲刺 §13.3 的收口口径 —— 这一片只做"可见 + 有痕"这一半。
        const refusal = lineageRefusalNotice({ pageId, skipped: b.pendingSkipped });
        if (refusal) {
          console.error(refusal.log);
          toast(refusal.message, "error");
        }
        b.session.onLocalEdit(() => {
          // ⭐ 2026-10-17（R155 配套）：外部写刚落库的窗口内，**旧会话的一次落盘会把刚播种的状态盖回去**
          //   （现场实测：播种 9021 B 后约 150ms，又被写回 8547 B 的旧状态 ⇒ 打开着的这一页回退）。
          //   这条与 R150 同一个判定（`shouldDropPendingSave`）：窗口内、且是同一页 ⇒ 这次落盘的内容已旧，丢掉。
          if (disposed) return; // 会话已卸载：不许再往库里写
          if (shouldDropPendingSave({ pageId }, useNotes.getState().lastExternalWrite, Date.now())) {
            console.warn("[crdt] 外部写窗口内：跳过这次陈旧状态落盘 page=" + pageId);
            return;
          }
          void b.persist().catch((e) => {
            console.error("[crdt] 状态保存失败", e);
            toast(`CRDT 状态保存失败：${e instanceof Error ? e.message : String(e)}`, "error");
          });
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        // ★ S9（2026-09-23）：**"claim 被拒"不是"绑定失败"** —— 那是**故意的等待**
        //   （这一页的首条血统属于另一台设备，本机**没有**建新的）。把它报成"绑定失败"会让用户
        //   以为编辑器坏了；所以分开报，且用 `info` 而不是 `error`。
        if (/属于另一台设备/.test(msg)) {
          console.warn("[crdt] 未建血统（claim 被拒，等对端同步下来）", pageId);
          toast("这一页正在另一台设备上编辑：等它同步下来再打开（本机没有新建编辑历史）", "info");
        } else {
          console.error("[crdt] 绑定失败", e);
          toast(`CRDT 绑定失败：${msg}`, "error");
        }
      }
    })();

    return () => {
      disposed = true;
      binding?.dispose();
      binding = null;
    };
    // ⚠️ 依赖刻意只有 `pageId` 与 `reloadSeq`：`editor`/`blockIds` 由 composer 与本组件同生命周期持有，
    //    把它们放进依赖会让每次渲染都重绑（那会反复重建血统）；`reloadSeq` 只在
    //    **显式要求重载**（裁决 / 外部写）时变化 ⇒ 那一次重绑是有意的。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId, reloadSeq]);

  return null;
}

function PageTextRepairPlugin({ pageId }: { pageId: string }) {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    if (!pageId) return;
    // 与保存路径**同一句**（`$getRoot().getTextContent()`）—— 所以这不是"第二份派生实现"
    const derived = editor.getEditorState().read(() => $getRoot().getTextContent());
    void api
      .refreshPageText(pageId, derived)
      .then((repaired) => {
        // ★ AMD 2026-09-22：自动修复**不是用户操作** ⇒ 别静默（"我的库什么时候被改过"要查得到），
        //   但也别做成第二个冲突 UI —— 只留一行日志（不写 `page_conflicts`）。
        if (repaired) console.info(`[doc-content] 正文修复：page=${pageId}`);
      })
      .catch(() => {
        /* 修不了不打扰用户：下一次打开这一页会再试一遍 */
      });
  }, [editor, pageId]);
  return null;
}

const EditorImpl = function Editor({ contentJson, onSave, autoFocus, pageId, searchQuery }: EditorProps) {
  // Stable block identity: node key → block id, and the persisted ids (in
  // top-level child order) read from the saved document at mount.
  const blockIdMapRef = useRef<Map<string, string>>(new Map());
  const seedIdsRef = useRef<(string | null)[]>(extractSeedIds(contentJson));

  const initialConfig = useMemo(
    () => ({
      namespace: "shuyonote-editor",
      theme,
      nodes: EDITOR_NODES,
      // CodeNode 0.49+ needs CodeExtension (+ CodeIndentExtension), else
      // insertNewAfter (按 Enter) crashes with getIndexWithinParent undefined.
      extensions: [CodeExtension, CodeIndentExtension],
      onError: (error: Error) => {
        // ⚠️ 完整报错**照旧进控制台**（一个字都不丢 ✓）—— 这里只把**给用户看的那句**缩短 ✓。
        //    为什么（owner 2026-10-06 连发三次同一张截图 ✗）：生产构建把错误正文换成了编号 ✓，
        //    原样塞进 toast 的长句**自己就被截断**了 ✗（`Minified Lexical error #335; visit …` ✓），
        //    用户既看不到原因、也没法照它说的做 ✓。
        console.error(error);
        toast(`编辑器错误：${shortEditorError(error)}`, "error");
      },
      editorState: parseEditorState(contentJson),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const onChange = (_editorState: EditorState, _editor: LexicalEditor, tags: Set<string>) => {
    // Internal block-reference text sync should not trigger a save.
    if (tags.has("blockref-sync")) return;
    const json = serializeWithBlockIds(_editorState, blockIdMapRef.current);
    const text = _editorState.read(() => $getRoot().getTextContent());
    onSave(json, text + collectColumnsText(json));
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="editor-shell">
        <RichTextPlugin
          contentEditable={<ContentEditable className="editor-content" autoFocus={autoFocus} />}
          placeholder={<div className="editor-placeholder">输入 '/' 选择，按 '空格' 打开 AI...</div>}
          ErrorBoundary={(props) => <div className="editor-error">{props.children}</div>}
        />
        <HistoryPlugin />
        <ListPlugin />
        <CheckListPlugin />
        <HorizontalRulePlugin />
        <TablePlugin hasHorizontalScroll />
        <OnChangePlugin onChange={onChange} />
        <BlockIdPlugin seedIds={seedIdsRef.current} map={blockIdMapRef.current} />
        <PageTextRepairPlugin pageId={pageId} />
        <BlockRefPlugin pageId={pageId} />
        <PdfRefPlugin />
        <BlockRefSyncPlugin />
      {/* 块身份那一层的模型节点升级（见下方 BlockIdPlugin 里的 registerNodeTransform） */}
        <BlockSelectorPlugin />
        <CodeBlockToolbar />
        <MarkdownShortcutPlugin transformers={SHUYONOTE_TRANSFORMERS} />
        <SlashMenuPlugin pageId={pageId} />
        <PageLinkSuggestPlugin />
        <PageLinkPlugin />
        <InlineFormulaPlugin />
        <AiSpaceTriggerPlugin />
        <ImagePastePlugin pageId={pageId} />
        <BookmarkPastePlugin />
        <CodePasteCleanPlugin />
        {/* ⭐⭐ **2026-10-12（owner：「打开」）**：⭐ **恢复块拖拽** ✗ —— 推翻 2026-10-02 那句
            「只恢复手柄与菜单、不恢复拖拽」✓（⛔ 旧那行注释不删 ✗，它是"曾经关过、为什么关"的记录 ✓）。
            ⚠️ 拖拽的**唯一入口**仍是 `BlockDragPlugin` 里的 `beginDrag()` ✓（⛔ 没有第二条路 ✗）——
              它现在**开着** ✓；⭐ 判据在 `blockDragWiring.test.ts`（接线 ✓）与
              `blockGestures.test.ts`（手势不误关 ✓）两处钉着 ✓。
            ⚠️ ⭐ **该补的四条（拖拽真正的验收）现在还没有判据兜住** ✗ ——
              ① >5px 才起拖 ② 落点线画对块位 ③ 松手**顺序真的落库**（⛔ 不是只动 DOM ✗）
              ④ 点一下 ≠ 拖（块菜单照旧 ✓）。
              ⛔ 别把上面那两条接线／手势判据读成"拖拽已被验收" ✗。 */}
        {/* ⚠️⚠️ **2026-10-12 事故记录（⛔ 不删 ✗）**：owner 报「**Markdown 语法失效**」✗，
            当时的 A/B（把这一行改回不传 `dragEnabled` ⇒ owner 回「好了」✓）**曾被当成结论** ✗ ——
            ⭐ 但随后补的判据**重现不出来**（挂 `dragEnabled` 时行首 `## ` 仍真变 `<h2>` ✓；
               已逐条排除 只挂载／悬停／完整拖一次／卡住的拖拽／`#` 的 keydown ✓）
            ⇒ ⚠️ **那次 A/B 有混淆变量**（改行 ⇒ 重建 ⇒ **重载**，而重载本身会清会话态 ✗）
            ⇒ ⭐ **"拖拽吃 Markdown"这条真因未定** ✓（⛔ 不许当成结论写进代码或提交 ✗）。
            ⭐ 同期**已确证并修掉**的是另一个缺陷：`BlockDragPlugin` 的 `setEditable(false)`
            **丢 `mouseup` 时会永久卡住**（`contenteditable="false"` ＋ `body.is-dragging-block`
            带 `user-select:none` ✓）—— 形状正是 owner 截图里的"**高亮卡住**" ✓
            （判据 `dragVsMarkdown.test.ts` 第④条 ✓）。 */}
        <BlockDragPlugin dragEnabled />
        <BlockInsertPlugin pageId={pageId} />
        <BlockSelectionPlugin />
        <InsertShortcutPlugin />
        <ClickToEditPlugin />
        {searchQuery && <SearchHighlightPlugin query={searchQuery} />}
        <FindPlugin />
        <SelectionToolbarPlugin />
        <DictionaryLookupPlugin />
        <LinkPopoverPlugin />
        <TableMenuPlugin />
        <TableResizerPlugin />
        <EditorStoreSync />
        <PageCrdtBinding pageId={pageId} blockIds={blockIdMapRef} />
        <Suspense fallback={null}>
          <DrawingEditorModal />
        </Suspense>
      </div>
    </LexicalComposer>
  );
}

// The editor's Lexical state is authoritative; a page autosave only rewrites
// `contentJson`/`onSave`, which the editor ignores after mount. Skip those
// re-renders so the whole decorator tree (e.g. embedded Excalidraw drawings)
// doesn't remount/re-init on every save — that was the visible "刷新" jitter.
export const Editor = memo(
  EditorImpl,
  (prev, next) =>
    prev.pageId === next.pageId &&
    prev.searchQuery === next.searchQuery &&
    prev.autoFocus === next.autoFocus,
);

// Expose the active editor instance to the top toolbar (outside the editor tree).
function EditorStoreSync() {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    useEditorStore.getState().setEditor(editor);
    return () => {
      useEditorStore.getState().setEditor(null);
      // Closing the editor (page switch) should also collapse the inline AI bar.
      useEditorStore.getState().setAiBarOpen(false);
    };
  }, [editor]);
  return null;
}
