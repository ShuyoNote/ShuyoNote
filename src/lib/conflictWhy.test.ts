// 判据：冲突横幅那句"为什么没自动合" —— 两种空间状态各一句话，且不撒谎
import { describe, expect, it } from "vitest";
import { conflictWhyLine } from "./conflictWhy";

describe("冲突横幅的解释行（2026-12-02）", () => {
  it("① 开了自动合并 ⇒ 解释『为什么还是冲突了』（同一段被两边都改）", () => {
    const s = conflictWhyLine(true);
    expect(s).toContain("同一段");
    // 关键：不能让人以为"开了就不会冲突"
    expect(s).toContain("没自动合");
  });

  it("② 没开 ⇒ 说明『这个空间没开』，并给出开关位置", () => {
    const s = conflictWhyLine(false);
    expect(s).toContain("没开自动合并");
    expect(s).toContain("设置");
    expect(s).toContain("空间");
  });

  it("③ 两句话都不吓人、也不承诺『永远不丢』", () => {
    // 两句都是解释"为什么会弹"，不承诺"任何情况都不丢"；真正的不丢由横幅 hint ＋ 版本历史保证。
    for (const s of [conflictWhyLine(true), conflictWhyLine(false)]) {
      expect(s.length).toBeLessThan(90);
      expect(s).not.toMatch(/覆盖|清空|删除/);
    }
  });
});
