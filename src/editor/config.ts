// Shared Lexical editor configuration: node registry, theme, and the allowed
// node-type set. Both the page editor (Editor.tsx) and Route-B per-column nested
// editors reuse this so they use the SAME node types and visual theme.
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { CodeHighlightNode } from "@lexical/code";
import { SafeCodeNode } from "./nodes/SafeCodeNode";
import { LinkNode } from "@lexical/link";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { TableNode, TableCellNode, TableRowNode } from "@lexical/table";
import type { Klass, LexicalNode } from "lexical";
import { CalloutNode } from "./nodes/CalloutNode";
import { ColumnsNode } from "./nodes/ColumnsNode";
import { ColumnNode } from "./nodes/ColumnNode";
import { ColumnsBlockNode } from "./nodes/ColumnsBlockNode";
import { ImageNode } from "./nodes/ImageNode";
import { ImageRowNode } from "./nodes/ImageRowNode";
import { VideoNode } from "./nodes/VideoNode";
import { BlockRefNode } from "./nodes/BlockRefNode";
import { PdfRefNode } from "./nodes/PdfRefNode";
import { BlockEmbedNode } from "./nodes/BlockEmbedNode";
import { WebBookmarkNode } from "./nodes/WebBookmarkNode";
import { AttachmentRefNode } from "./nodes/AttachmentRefNode";
import { DrawingNode } from "./nodes/DrawingNode";
import { MermaidNode } from "./nodes/MermaidNode";
import { PageLinkNode } from "./nodes/PageLinkNode";
import { FormulaNode } from "./nodes/FormulaNode";
import { InlineFormulaNode } from "./nodes/InlineFormulaNode";
import { BlockParagraphNode } from "./nodes/BlockParagraphNode";
import { BlockHeadingNode } from "./nodes/BlockHeadingNode";
import { BlockQuoteNode } from "./nodes/BlockQuoteNode";
import { BlockListNode } from "./nodes/BlockListNode";
import { BlockCodeNode } from "./nodes/BlockCodeNode";
import { BlockHorizontalRuleNode } from "./nodes/BlockHorizontalRuleNode";
import { BlockTableNode } from "./nodes/BlockTableNode";

// All node types this editor can deserialize. A serialized node whose `type` is
// outside this set (e.g. a stray/unregistered type) is dropped by lexicalStateValid
// so it can't crash the editor or spam the console with "type ... not found".
//
// ⚠️ `BlockParagraphNode`（模型 type `shuyo-paragraph`）**只服务于内存模型**：
// 块 ID 要成为**声明的节点属性**，CRDT 绑定才会同步它。**它绝不该出现在落盘/同步的 JSON 里** ——
// 旧版本客户端会把未注册类型**整块丢掉**（`lexicalStateValid` 的 sanitize），那等于段落全丢。
// ⇒ 写出去之前一律经 `blockIdentity.toLegacyDoc()`。背景：`docs/plans/2026-09-18-crdt-block-id-ownership.md`。
export const EDITOR_NODES: Klass<LexicalNode>[] = [
  BlockParagraphNode,
  BlockHeadingNode,
  BlockQuoteNode,
  BlockListNode,
  BlockCodeNode,
  BlockHorizontalRuleNode,
  BlockTableNode,
  HeadingNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  SafeCodeNode,
  CodeHighlightNode,
  LinkNode,
  CalloutNode,
  ColumnsNode,
  ColumnNode,
  ColumnsBlockNode,
  HorizontalRuleNode,
  ImageNode,
  ImageRowNode,
  VideoNode,
  BlockRefNode,
  PdfRefNode,
  BlockEmbedNode,
  WebBookmarkNode,
  AttachmentRefNode,
  DrawingNode,
  MermaidNode,
  PageLinkNode,
  FormulaNode,
  InlineFormulaNode,
  TableNode,
  TableCellNode,
  TableRowNode,
];

// Lexical's always-core types plus the registered ones above.
const CORE_NODE_TYPES = ["root", "paragraph", "text", "linebreak", "tab"];
export const ALLOWED_NODE_TYPES = new Set<string>([
  ...CORE_NODE_TYPES,
  ...EDITOR_NODES.map((n) => (n as { getType?: () => string }).getType?.()).filter((t): t is string => typeof t === "string"),
]);

// Theme tokens shared by the page editor and per-column editors.
export const editorTheme = {
  heading: {
    h1: "editor-h1",
    h2: "editor-h2",
    h3: "editor-h3",
  },
  quote: "editor-quote",
  callout: "editor-callout",
  columns: "editor-columns",
  column: "editor-column",
  list: {
    ul: "editor-ul",
    ol: "editor-ol",
    listitem: "editor-listitem",
    checklist: "editor-checklist",
    listitemChecked: "editor-listitem-checked",
    listitemUnchecked: "editor-listitem-unchecked",
    nested: {
      listitem: "editor-nested-listitem",
    },
  },
  text: {
    bold: "editor-bold",
    italic: "editor-italic",
    underline: "editor-underline",
    strikethrough: "editor-strikethrough",
    code: "editor-code",
  },
  link: "editor-link",
  code: "editor-codeblock",
  hr: "editor-hr",
  table: "editor-table",
  tableScrollableWrapper: "editor-table-scrollable-wrapper",
  tableSelection: "table-selecting",
  tableCell: "editor-table-cell",
  tableCellHeader: "editor-table-cell-header",
  tableCellSelected: "editor-table-cell-selected",
  tableRow: "editor-table-row",
  /**
   * ⭐ 2026-12-03（实测：语言切 javascript 后 prism token 一个类名都没有 ⇒ 代码块一直没颜色）：
   * Prism tokenizer 把 token 类型放进 `__highlightType`，Lexical 再按**主题**给类名；
   * 本仓主题一直没有 `codeHighlight` 这一项 ⇒ span 没有类名 ⇒
   * `src/styles/editor.css` 里那批 `.editor-codeblock .token.*` 一条都命中不了。
   * 这里把 prism 的类型映射成 `token <type>`，与既有样式表对齐（⛔ 不改 CSS）。
   */
  codeHighlight: {
    "comment": "token comment",
    "prolog": "token prolog",
    "doctype": "token doctype",
    "cdata": "token cdata",
    "punctuation": "token punctuation",
    "namespace": "token namespace",
    "property": "token property",
    "tag": "token tag",
    "boolean": "token boolean",
    "number": "token number",
    "constant": "token constant",
    "symbol": "token symbol",
    "deleted": "token deleted",
    "selector": "token selector",
    "attr-name": "token attr-name",
    "string": "token string",
    "char": "token char",
    "builtin": "token builtin",
    "inserted": "token inserted",
    "operator": "token operator",
    "entity": "token entity",
    "url": "token url",
    "atrule": "token atrule",
    "attr-value": "token attr-value",
    "keyword": "token keyword",
    "function": "token function",
    "class-name": "token class-name",
    "regex": "token regex",
    "important": "token important",
    "variable": "token variable",
  },
};
