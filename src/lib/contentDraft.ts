// ② 「知识 → 内容草稿」模板版（运营 C 项的"半步"）：把选中的块整理成一份可用的草稿。
//
// 为什么是**模板版**（owner 2026-12-02 拍）：
//  · 不引入本地模型、不承诺"帮你剪片" —— 这一页只做"知识 → 草稿"这一步；
//  · 每条要点都带**块回链**（`b:<blockId>`），可核、可回跳；
//  · 视频/配音/分发留在 MCP 外部（用户自己的工具调），⛔ 不进个人版主链。
export interface DraftBlock {
  /** 块的稳定 id（`b:<id>` 里的那个 id；没有 ⇒ 空串，回链就退到"页面级"）。 */
  blockId: string;
  /** 块的纯文本（可以多行；空块会被忽略）。 */
  text: string;
}

export interface ContentDraftInput {
  /** 页面标题（缺 ⇒ 「未命名」）。 */
  pageTitle: string;
  /** 页面 id（回链用；缺 ⇒ 只写块号）。 */
  pageId?: string;
  /** 选中的块（顺序＝文档顺序）。 */
  blocks: DraftBlock[];
  /** 最多几条要点（默认 3；运营口径 3 条）。 */
  maxPoints?: number;
}

export interface ContentDraft {
  /** 草稿标题（`## ` 那一行用）。 */
  title: string;
  /** 三条要点（每条一句话 ＋ 块回链）。 */
  points: Array<{ text: string; backlink: string }>;
  /** 口播稿（选中的原文串起来，段落之间空一行）。 */
  script: string;
  /** 完整 markdown（预览、复制、导出都是它）。 */
  markdown: string;
}

/** 一行文字压缩成"一句话要点"：去换行/多空格，超长截断并加省略号。 */
export function condense(text: string, max = 48): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max)}…`;
}

/** 回链字符串：有块号 ⇒ `（回链：b:<id>）`；只有页面 ⇒ `（回链：<页面标题>）`。 */
export function backlinkOf(b: DraftBlock, pageTitle: string): string {
  if (b.blockId) return `（回链：b:${b.blockId}）`;
  return `（回链：${pageTitle}）`;
}

/**
 * 生成草稿（纯函数，无 IO）。
 *
 * 选哪三条要点：**按文字量排序取前 N**（越长的块通常信息越多），
 * 但**输出顺序仍按文档顺序**（写东西的人要顺着说话，不是按长度跳来跳去）。
 * 选中的块少于 N ⇒ 有几条写几条（⛔ 不凑数、不重复）。
 */
export function buildContentDraft(input: ContentDraftInput): ContentDraft {
  const title = (input.pageTitle || "").trim() || "未命名";
  const max = Math.max(1, Math.min(10, input.maxPoints ?? 3));
  const blocks = input.blocks
    .map((b) => ({ blockId: (b.blockId ?? "").trim(), text: (b.text ?? "").trim() }))
    .filter((b) => b.text.length > 0);

  const ranked = blocks
    .map((b, i) => ({ b, i, size: b.text.length }))
    .sort((x, y) => y.size - x.size || x.i - y.i)
    .slice(0, max)
    .sort((x, y) => x.i - y.i);

  const points = ranked.map(({ b }) => ({
    text: condense(b.text),
    backlink: backlinkOf(b, title),
  }));

  const script = blocks.map((b) => b.text).join("\n\n");

  const md = [
    `# ${title}（草稿）`,
    "",
    "## 三条要点",
    ...(points.length > 0
      ? points.map((p) => `- ${p.text} ${p.backlink}`)
      : ["- （还没有选中内容）"]),
    "",
    "## 口播稿",
    "",
    script || "（还没有选中内容）",
    "",
    "## 引用",
    ...(blocks.length > 0
      ? blocks.map((b) => `- ${backlinkOf(b, title).replace(/^（回链：|）$/g, "")}`)
      : ["- （无）"]),
    "",
    input.pageId ? `<!-- shuyonote:page=${input.pageId} -->` : "",
    "",
  ]
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === "" && i === arr.length - 2))
    .join("\n");

  return { title, points, script, markdown: md };
}
