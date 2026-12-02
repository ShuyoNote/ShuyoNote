// 判据：内容草稿（模板版）—— 三条要点、文档顺序、块回链、空选择的诚实兜底
import { describe, expect, it } from "vitest";
import { buildContentDraft, condense, backlinkOf, type DraftBlock } from "./contentDraft";

const b = (id: string, text: string): DraftBlock => ({ blockId: id, text });

describe("内容草稿（运营 C 项 · 模板版）", () => {
  it("① 三条要点按文档顺序输出（不是按长度跳）", () => {
    const d = buildContentDraft({
      pageTitle: "会议纪要",
      blocks: [b("b1", "短"), b("b2", "这一块特别长".repeat(10)), b("b3", "中等长度的内容")],
      maxPoints: 3,
    });
    expect(d.points).toHaveLength(3);
    expect(d.points[0].backlink).toBe("（回链：b:b1）");
    expect(d.points[1].backlink).toBe("（回链：b:b2）");
    expect(d.points[2].backlink).toBe("（回链：b:b3）");
  });

  it("② 只取前 N 条（默认 3）—— 按信息量挑，但⛔ 不重复、不凑数", () => {
    const blocks = Array.from({ length: 6 }, (_, i) => b(`b${i}`, `第 ${i} 块${"内容".repeat(i + 1)}`));
    const d = buildContentDraft({ pageTitle: "T", blocks, maxPoints: 3 });
    expect(d.points).toHaveLength(3);
    const ids = d.points.map((p) => p.backlink);
    expect(new Set(ids).size).toBe(3);
    // 块少于 N ⇒ 有几条写几条
    const few = buildContentDraft({ pageTitle: "T", blocks: [b("x", "只有一块")], maxPoints: 3 });
    expect(few.points).toHaveLength(1);
  });

  it("③ 没有块号时回链退到页面级（⛔ 不编一个假 b: 号）", () => {
    const d = buildContentDraft({ pageTitle: "周报", blocks: [b("", "没有块号的段落")] });
    expect(d.points[0].backlink).toBe("（回链：周报）");
    expect(d.markdown).not.toContain("b:undefined");
    expect(backlinkOf(b("abc", "x"), "周报")).toBe("（回链：b:abc）");
  });

  it("④ markdown 三件事齐：标题、要点带回链、口播稿是原文串起来", () => {
    const d = buildContentDraft({
      pageTitle: "提纲",
      pageId: "page-1",
      blocks: [b("b1", "第一段原文"), b("b2", "第二段原文")],
    });
    expect(d.markdown).toContain("# 提纲（草稿）");
    expect(d.markdown).toContain("## 三条要点");
    expect(d.markdown).toContain("（回链：b:b1）");
    expect(d.script).toBe("第一段原文\n\n第二段原文");
    expect(d.markdown).toContain("<!-- shuyonote:page=page-1 -->");
  });

  it("⑤ 空选择不炸：标题兜底成「未命名」，正文写明还没选中内容", () => {
    const d = buildContentDraft({ pageTitle: "   ", blocks: [] });
    expect(d.title).toBe("未命名");
    expect(d.points).toHaveLength(0);
    expect(d.markdown).toContain("（还没有选中内容）");
  });

  it("⑥ 超长行压缩成一句话（不把整段抄进要点）", () => {
    const long = "字".repeat(80);
    expect(condense(long, 10)).toBe(`${"字".repeat(10)}…`);
    expect(condense("  多   空格\n换行  ")).toBe("多 空格 换行");
  });
});
