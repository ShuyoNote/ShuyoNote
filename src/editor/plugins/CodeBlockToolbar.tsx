import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { toast } from "../../store/toast";

const LANGS = [
  "plain", "javascript", "typescript", "python", "java", "c", "cpp", "csharp",
  "go", "rust", "json", "html", "css", "sql", "bash", "markdown", "yaml", "xml",
];

interface Item {
  key: string;
  el: HTMLElement;
  left: number;
  top: number;
  width: number;
  height: number;
  lines: number;
  lang: string;
  lineHeight: number; /* px, from computed style */
  padTop: number;
  /** ⭐ 2026-12-03：有没有 Lexical 原生 `data-gutter`（有 ⇒ 行号文本用它，兜底才自己数）。 */
  nativeGutter: boolean;
  /** 行号文本（原生优先）。 */
  gutter: string;
}

// Code-block overlay: line numbers + language/copy toolbar rendered OUTSIDE the
// Lexical-owned <code> DOM (which Lexical rewrites on update, clearing anything
// injected inside). Positions from getBoundingClientRect and re-syncs on update /
// scroll / resize, so it survives and never breaks the editor.
export function CodeBlockToolbar() {
  const [editor] = useLexicalComposerContext();
  const [items, setItems] = useState<Item[]>([]);
  const itemsRef = useRef<Item[]>([]);
  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const recompute = () => {
    const root = editor.getRootElement();
    if (!root) return;
    const out: Item[] = [];
    root.querySelectorAll(".editor-codeblock").forEach((el, i) => {
      if (!(el instanceof HTMLElement)) return;
      // ⭐ 2026-11-26：**嵌套的代码块不画行号栏**（外层已有一列；嵌套那两个各画一列 = 两列行号）。
      //   结构上的嵌套由 `NestedCodeFlattenPlugin` 拍平；这里是防御（历史数据/极端粘贴）。
      if (el.parentElement?.closest(".editor-codeblock")) return;
      const rect = el.getBoundingClientRect();
      // ⚠️ 覆盖层是 `position: fixed`（见下面容器的样式）⇒ 这里用**视口坐标**，
      const text = el.innerText ?? el.textContent ?? "";
      // 空内容(仅换行/空白)算 1 行；否则按换行数。
      const lines = text.trim() === "" ? 1 : (text.match(/\n/g)?.length ?? 0) + 1;
      const lang = el.getAttribute("data-language") || "javascript";
      const cs = el.ownerDocument.defaultView?.getComputedStyle(el);
      const lineHeight = parseFloat(cs?.lineHeight ?? "0") || 0;
      const padTop = parseFloat(cs?.paddingTop ?? "0") || 12;
      // 原生行号数据：@lexical/code-core 的 registerCodeGutter 写 "1\n2\n3…"
      const nativeGutter = el.getAttribute("data-gutter") != null;
      const gutterText = el.getAttribute("data-gutter") ?? Array.from({ length: lines }, (_, i) => i + 1).join("\n");
      out.push({
        key: `${i}`,
        el,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        lines,
        lang,
        lineHeight,
        padTop,
        nativeGutter,
        gutter: gutterText,
      });
    });
    // ⭐ 2026-12-03（owner："行号有时会错位"）：位置变化不一定伴随 update/scroll，
    //   所以下面还有一个低频轮询兜底；这里先做"没变化就不 setState"的短路，避免白重渲染。
    const prev = itemsRef.current;
    const same =
      prev.length === out.length &&
      out.every((it, i) => {
        const p = prev[i];
        return (
          p.el === it.el &&
          p.left === it.left &&
          p.top === it.top &&
          p.width === it.width &&
          p.height === it.height &&
          p.lines === it.lines &&
          p.lang === it.lang &&
          p.gutter === it.gutter &&
          p.padTop === it.padTop &&
          p.lineHeight === it.lineHeight
        );
      });
    if (same) return;
    itemsRef.current = out;
    setItems(out);
  };

  useEffect(() => {
    recompute();
    const unreg = editor.registerUpdateListener(() => recompute());
    // 120ms 兜底轮询：布局变化（上面插段落 / 属性区展开 / 提示条出现）也能跟上；有变化才重渲染
    const pollTimer = window.setInterval(() => recompute(), 120);
    const onScroll = () => recompute();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    // 折叠/展开属性区、切换工具栏等纯 DOM 布局变化不会触发 editor.update/scroll：
    // 用 ResizeObserver 监听内容区尺寸变化来重算行号位置。
    const ro = new ResizeObserver(() => recompute());
    const root = editor.getRootElement();
    // ⭐ 2026-12-03：本应用的滚动在**内层容器**上（不是 window）⇒ 把可滚动祖先都挂上 scroll，
    //   否则滚完行号/工具条还停在旧位置（实测差 393px）。
    const scrollers: HTMLElement[] = [];
    for (let n: HTMLElement | null = root; n; n = n.parentElement) {
      const style = n.ownerDocument.defaultView?.getComputedStyle(n);
      const oy = style?.overflowY ?? "";
      if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight) scrollers.push(n);
    }
    scrollers.forEach((el) => el.addEventListener("scroll", onScroll, { passive: true }));
    const hosts = [root, root?.parentElement, root?.parentElement?.parentElement].filter(
      (x): x is HTMLElement => !!x,
    );
    hosts.forEach((h) => ro.observe(h));
    return () => {
      unreg();
      window.clearInterval(pollTimer);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      scrollers.forEach((el) => el.removeEventListener("scroll", onScroll));
      ro.disconnect();
    };
  }, [editor]);

  // hover 代码块时显示右上角工具条，离开隐藏。
  useEffect(() => {
    const root = editor.getRootElement();
    if (!root) return;
    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.(".editor-codeblock") as HTMLElement | null;
      if (el) {
        const it = itemsRef.current.find((i) => i.el === el);
        setHoverKey(it ? it.key : null);
      } else {
        setHoverKey(null);
      }
    };
    root.addEventListener("mouseover", onOver);
    /**
     * ⭐ 2026-12-03（owner 实机："代码块中间不能鼠标光标定位"）：
     *   Lexical 会覆盖点击落点（实测：点第 2 行右侧空白 ⇒ 光标落到第 1 行；而浏览器自己的
     *   caretRangeFromPoint 对同一坐标给的是第 2 行 offset 11 ⇒ **命中是准的，只是被覆盖**）。
     * 这里在 mouseup 之后、只对「代码块内的一次折叠点击」做一次纠正：
     *   · 点在左内边距（行号/最左侧）⇒ x 夹到文字起点，按 y 落到那一行行首；
     *   · 拖选（!isCollapsed）一律不动。
     */
    const onUp = (e: MouseEvent) => {
      const codeEl = (e.target as Element | null)?.closest?.(".editor-codeblock") as HTMLElement | null;
      if (!codeEl) return;
      const x = e.clientX;
      const y = e.clientY;
      setTimeout(() => {
        const doc = codeEl.ownerDocument;
        const view = doc.defaultView;
        if (!view || typeof doc.caretRangeFromPoint !== "function") return;
        const sel = view.getSelection();
        if (!sel || !sel.isCollapsed) return; // 拖选不碰
        const cs = view.getComputedStyle(codeEl);
        const padLeft = parseFloat(cs.paddingLeft ?? "0") || 0;
        const rect = codeEl.getBoundingClientRect();
        const hitX = x < rect.left + padLeft ? rect.left + padLeft + 2 : x;
        const range = doc.caretRangeFromPoint(hitX, y);
        if (!range) return;
        sel.removeAllRanges();
        sel.addRange(range);
      }, 0);
    };
    root.addEventListener("mouseup", onUp, true);
    return () => root.removeEventListener("mouseover", onOver);
  }, [editor]);


  if (items.length === 0) return null;

  return createPortal(
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 40 }}>
      {items.map((it) => {
        const lh = it.lineHeight || (it.lines > 0 ? it.height / it.lines : 24);
        return (
          <div
            key={it.key}
            style={{ position: "absolute", left: it.left, top: it.top, width: it.width, height: it.height, pointerEvents: "none" }}
          >
            {/* 行号 —— ⭐ 2026-12-03（B 方案）：**真元素、可点击**；点第 N 行 ⇒ 光标到第 N 行行首。
                数字来源＝Lexical 原生 `data-gutter`（兜底才自己数），所以行数口径仍由上游决定。 */}
            {/* 行号 —— ⭐ 2026-12-03：真元素（不吃点击）；数字来源＝Lexical 原生 data-gutter。
                ⚠️ "点第 N 行 ⇒ 光标到第 N 行行首"这一半**尚未实现**（见升级记录），
                   所以这里明确 pointer-events:none，避免半成品把光标丢到块首。 */}
            <div
              data-testid="code-gutter"
              style={{
                position: "absolute", left: 0, top: 0, width: 52, height: it.height,
                paddingTop: it.padTop, paddingRight: 8, textAlign: "right",
                color: "var(--text-faint)", fontSize: "inherit", lineHeight: `${lh}px`,
                fontVariantNumeric: "tabular-nums", userSelect: "none", whiteSpace: "pre",
                cursor: "text", pointerEvents: "none", boxSizing: "border-box",
              }}
            >
              {it.gutter}
            </div>
            {/* 工具条 */}
            <div
              style={{
                position: "absolute", right: 8, top: 4, display: "flex", gap: 6,
                opacity: it.key === hoverKey ? 1 : 0,
                pointerEvents: it.key === hoverKey ? "auto" : "none",
                transition: "opacity 0.12s ease",
              }}
            >
              <select
                className="editor-code-lang"
                value={it.lang}
                style={{ background: "var(--codeblock-bg)", color: "var(--text-dim)", border: "1px solid var(--border)", fontSize: 11, borderRadius: 4, padding: "2px 4px", outline: "none" }}
                title="切换语言"
                onChange={(e) => {
                  const next = e.target.value;
                  editor.update(() => {
                    const map = (editor.getEditorState() as any)?._nodeMap as Map<string, any> | undefined;
                    if (!map) return;
                    for (const n of map.values()) {
                      if (!n || typeof n.setLanguage !== "function") continue;
                      // ⚠️ 2026-12-03（owner："代码块不能切换语言"）：**别按 getType 过滤** ——
                      //   本仓的代码块是模型类（type = `shuyo-code`），写死 "code" 永远匹配不上
                      //   ⇒ 下拉选了也不生效。这里按 **DOM 身份**匹配，type 无关。
                      const dom = editor.getElementByKey(n.getKey());
                      if (dom === it.el) {
                        n.setLanguage(next);
                        break;
                      }
                    }
                  });
                }}
              >
                {LANGS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <button
                className="editor-code-copy"
                style={{ background: "var(--codeblock-bg)", color: "var(--text-dim)", border: "1px solid var(--border)", fontSize: 11, borderRadius: 4, padding: "2px 6px", cursor: "pointer" }}
                onClick={() => {
                  const txt = it.el.querySelector("code")?.textContent ?? it.el.textContent ?? "";
                  navigator.clipboard
                    .writeText(txt)
                    .then(() => toast("已复制代码", "success"))
                    .catch(() => toast("复制失败", "error"));
                }}
              >
                复制
              </button>
            </div>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
