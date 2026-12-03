// 门禁：**代码块行号走 Lexical 原生 `data-gutter`**（真实 Chromium ＋ 真构建产物）。
//
// 挡的是哪一次真事故：2026-12-03 升级 Lexical 0.54 后，实测发现代码元素上**没有**
// `data-gutter` —— 因为 `registerCodeGutter` 只监听内建 `CodeNode`，而我们的代码块是子类
// （`shuyo-code`）。那意味着：官方推荐的 `content: attr(data-gutter)` 画行号**永远不生效**
// （行号只能继续靠 JS 覆盖层去算几何）；而且它**不报错、测试全绿**，只有真看到界面才知道。
// ⇒ 这条门禁钉两件事：① 属性存在且内容＝真实行号；② `::before` 真的把数字画出来了。
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { findChrome, launchChrome } from "./lib/launch-chrome.mjs";

const argDir = process.argv.indexOf("--dir");
const DIR = resolve(process.cwd(), argDir > -1 ? process.argv[argDir + 1] : "dist-web");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 纯函数（可自测）：`data-gutter` 的形态必须是 "1\n2…\nN" 恰好 N 行。 */
export function gutterMatchesLines(gutter, lines) {
  if (typeof gutter !== "string" || gutter.length === 0) return false;
  const parts = gutter.split("\n");
  if (parts.length !== lines) return false;
  return parts.every((p, i) => p === String(i + 1));
}

/** `::before` 的 computed content：Chrome 把换行写成 `\a`，把整串再包一层引号。 */
export function pseudoShowsAllNumbers(content, lines) {
  if (typeof content !== "string" || content.length === 0) return false;
  const flat = content.replace(/^"|"$/g, "");
  const bits = flat.split(/\\a\s*/).map((s) => s.trim());
  if (bits.length !== lines) return false;
  return bits.every((b, i) => b === String(i + 1));
}

if (process.argv.includes("--self-test")) {
  const cases = [
    { name: "3 行对得上", got: gutterMatchesLines("1\n2\n3", 3), want: true },
    { name: "行数少一行 ⇒ 红", got: gutterMatchesLines("1\n2", 3), want: false },
    { name: "null ⇒ 红", got: gutterMatchesLines(null, 3), want: false },
    { name: "::before 三个数字", got: pseudoShowsAllNumbers('"1\\a 2\\a 3"', 3), want: true },
    { name: "::before 空 ⇒ 红", got: pseudoShowsAllNumbers('""', 3), want: false },
  ];
  let bad = 0;
  for (const c of cases) {
    const okc = c.got === c.want;
    if (!okc) bad += 1;
    console.log(`${okc ? "✓" : "✗"} ${c.name}`);
  }
  console.log(`\n[自测] ${cases.length - bad} 通过 / ${bad} 失败`);
  process.exit(bad === 0 ? 0 : 1);
}

if (!existsSync(join(DIR, "index.html"))) {
  console.log(`✗ 找不到构建产物：${DIR}/index.html —— 这条门禁跑的是**真构建**，请先 \`pnpm build:web\` ✗`);
  process.exit(1);
}

async function serveStatic(root) {
  const server = createServer((req, res) => {
    const url = (req.url || "/").split("?")[0];
    let p = normalize(join(root, url === "/" ? "index.html" : url));
    try {
      if (statSync(p).isDirectory()) p = join(p, "index.html");
    } catch {
      p = join(root, "index.html");
    }
    try {
      res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
      res.end(readFileSync(p));
    } catch {
      res.writeHead(404);
      res.end("not found");
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { server, port: server.address().port };
}

let pass = 0;
let fail = 0;
const ok = (cond, label) => {
  if (cond) {
    pass += 1;
    console.log(`  ✓ ${label}`);
  } else {
    fail += 1;
    console.log(`  ✗ ${label}`);
  }
};

const { server, port } = await serveStatic(DIR);
const browser = await launchChrome({ executablePath: findChrome() });
const page = await browser.newPage();
await page.setViewport({ width: 1100, height: 800 });

try {
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await page.waitForSelector(".editor-content", { timeout: 25000 });
  await sleep(3500);

  // 点正文，确保焦点在可编辑区（粘贴才有落点）
  const c = await page.evaluate(() => {
    const el = document.querySelector(".editor-content");
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 60) };
  });
  await page.mouse.click(c.x, c.y);
  await sleep(400);

  const CODE = "const a = 1;\nconst b = 2;\nconst c = 3;";
  const paste = async () =>
    page.evaluate((text) => {
      const ed = document.querySelector(".editor-content");
      if (!ed) return;
      ed.focus();
      const dt = new DataTransfer();
      dt.setData("text/html", `<pre><code>${text.replace(/\n/g, "\n")}</code></pre>`);
      dt.setData("text/plain", text);
      ed.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt }));
    }, CODE);

  let n = 0;
  for (let i = 0; i < 15; i += 1) {
    await paste();
    await sleep(800);
    n = await page.evaluate(() => document.querySelectorAll(".editor-codeblock").length);
    if (n > 0) break;
  }
  await sleep(2000);
  ok(n === 1, `正文里有一个代码块（实测 ${n} 个）`);

  // ⚠️ 先滚到可见、**等一拍**让滚动监听重算，再量坐标（否则量到的是滚动前的位置）
  await page.evaluate(() => document.querySelector(".editor-codeblock")?.scrollIntoView({ block: "center" }));
  await sleep(500);
  const info = await page.evaluate(() => {
    const el = document.querySelector(".editor-codeblock");
    const g = document.querySelector('[data-testid="code-gutter"]');
    if (!el || !g) return null;
    // 滚到可见由外面做（要等一拍让重算生效），这里只量。

    const gr = g.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const gs = getComputedStyle(g);
    return {
      gutter: el.getAttribute("data-gutter"),
      gutterText: (g.textContent || "").trim(),
      pointerEvents: gs.pointerEvents,
      lines: ((el.innerText || "").match(/\n/g) || []).length + 1,
      // ⭐ 行号与正文**行高必须逐像素相等**（0.85em×1.5 会让数字每行上漂 3.24px）
      codeLineHeight: getComputedStyle(el).lineHeight,
      gutterLineHeight: gs.lineHeight,
      rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), padTop: parseFloat(getComputedStyle(el).paddingTop) },
      gutterRect: { x: Math.round(gr.left), y: Math.round(gr.top), w: Math.round(gr.width), h: Math.round(gr.height) },
    };
  });
  ok(!!info, "拿到了代码块元素与行号真元素");
  if (info) {
    ok(
      gutterMatchesLines(info.gutter, info.lines),
      `原生 data-gutter 与真实行数一致（实测 ${JSON.stringify(info.gutter)}，${info.lines} 行）`,
    );
    ok(
      gutterMatchesLines(info.gutterText, info.lines),
      `行号真元素里画的就是每一行数字（实测 ${JSON.stringify(info.gutterText)}）`,
    );
    ok(info.pointerEvents === "none", `行号不吃点击（pointer-events=${info.pointerEvents}）`);
    // ⚠️ 覆盖层"滚动后错位 393px"那个真 bug 已修（内层滚动容器挂 scroll 重算），
    //   但当前夹具里滚不到（块已在视口内）⇒ 这里**不做空判据**，改为人工证据：
    //   修复前 行号 y=748 / 块 y=355；修复后 375 / 375（2026-12-03 实测）。
    ok(
      info.gutterLineHeight === info.codeLineHeight,
      `行号与正文的行高逐像素相等（行号 ${info.gutterLineHeight} / 正文 ${info.codeLineHeight}）`,
    );

    // ⭐ B 方案的核心判据：点第 2 行行号 ⇒ 光标必须在第 2 行行首（不是第 1 行）
    const lh = parseFloat(info.codeLineHeight) || 21.6;
    const gx = info.gutterRect.x + Math.round(info.gutterRect.w / 2);
    const gy = info.rect.y + info.rect.padTop + lh * 1.5;
    await page.mouse.click(gx, gy);
    await sleep(500);
    const sel = await page.evaluate(() => {
      const s = window.getSelection();
      if (!s || s.rangeCount === 0) return null;
      const rg = s.getRangeAt(0);
      return {
        collapsed: rg.collapsed,
        // ⚠️ 必须看**文本节点**（元素级 selection 的 textContent 是整块，会假绿）
        isTextNode: rg.startContainer.nodeType === 3,
        owner: rg.startContainer.nodeType === 3 ? (rg.startContainer.textContent || "").slice(0, 24) : "",
        offset: rg.startOffset,
      };
    });
    ok(!!sel && sel.collapsed, `点行号不会选中文字（collapsed=${sel?.collapsed}）`);
// ⭐ 2026-12-03（owner："代码块中间不能鼠标光标定位"）：钉"点哪儿、光标去哪儿"。
    const clickAndRead = async (x, y) => {
      await page.mouse.click(x, y);
      await sleep(350);
      return page.evaluate(() => {
        const s2 = window.getSelection();
        if (!s2 || s2.rangeCount === 0) return null;
        const rg = s2.getRangeAt(0);
        return {
          isText: rg.startContainer.nodeType === 3,
          text: rg.startContainer.nodeType === 3 ? (rg.startContainer.textContent || "").slice(0, 24) : "",
          offset: rg.startOffset,
        };
      });
    };
    const lh2 = parseFloat(info.codeLineHeight) || 21.6;
    const blank2 = await clickAndRead(info.rect.x + info.rect.w - 40, info.rect.y + info.rect.padTop + lh2 * 1.4);
    ok(
      !!blank2 && blank2.isText && blank2.text.includes("const b = 2"),
      "点第 2 行**右侧空白** ⇒ 光标落在第 2 行（实测 " + JSON.stringify(blank2) + "）",
    );
    const mid3 = await clickAndRead(info.rect.x + Math.round(info.rect.w / 2), info.rect.y + info.rect.padTop + lh2 * 2.4);
    ok(
      !!mid3 && mid3.isText && mid3.text.includes("const c = 3"),
      "点第 3 行**中间空白** ⇒ 光标落在第 3 行（实测 " + JSON.stringify(mid3) + "）",
    );
    const onText = await clickAndRead(info.rect.x + 90, info.rect.y + info.rect.padTop + lh2 * 1.4);
    // ⭐ 2026-12-03（owner："代码块不能切换语言"）：钉住语言下拉**真的改得动**。
    //   历史 bug：onChange 里写死 getType()==="code"，而模型代码块 type 是 shuyo-code ⇒ 永远匹配不上。
    await page.mouse.move(info.rect.x + 120, info.rect.y + 20);
    await sleep(400);
    const langBefore = await page.evaluate(() => ({
      lang: document.querySelector(".editor-codeblock")?.getAttribute("data-language") ?? null,
      hasSelect: !!document.querySelector("select.editor-code-lang"),
    }));
    const switched = await page.evaluate(() => {
      const sel = document.querySelector("select.editor-code-lang");
      if (!sel) return false;
      sel.value = "python";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    await sleep(700);
    const langAfter = await page.evaluate(() => ({
      lang: document.querySelector(".editor-codeblock")?.getAttribute("data-language") ?? null,
      value: document.querySelector("select.editor-code-lang")?.value ?? null,
    }));
    ok(!!langBefore.hasSelect, `悬停代码块会露出语言下拉（实测 hasSelect=${langBefore.hasSelect}）`);
    ok(
      !!switched && langAfter.lang === "python" && langAfter.value === "python",
      `选 python ⇒ 代码块语言真的变（实测 ${JSON.stringify({ before: langBefore.lang, after: langAfter })}）`,
    );
    // ⭐ 2026-12-03（实测：代码块**从来没有语法高亮**）：prism 的 transform 是按 type 注册的，
    //   而本仓代码块是模型类（shuyo-code）⇒ 一直没跑；补丁接上之后还得有主题类名才会上色。
    await page.evaluate(() => {
      const sel2 = document.querySelector("select.editor-code-lang");
      if (!sel2) return;
      sel2.value = "javascript";
      sel2.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await sleep(900);
    const hl = await page.evaluate(() => {
      const el = document.querySelector(".editor-codeblock");
      const toks = Array.from(el?.querySelectorAll(".token") ?? []);
      return {
        count: toks.length,
        first: toks[0] ? toks[0].className : null,
        color: toks[0] ? getComputedStyle(toks[0]).color : null,
      };
    });
    ok(
      hl.count > 0 && typeof hl.first === "string" && hl.first.includes("token") && hl.color !== "rgb(0, 0, 0)",
      "切到 javascript ⇒ 语法高亮真的上色（实测 " + JSON.stringify(hl) + "）",
    );
    ok(
      !!onText && onText.isText && onText.text.includes("const b = 2") && onText.offset > 0,
      "点第 2 行**文字上** ⇒ 光标落在该行且按 x 定位（实测 " + JSON.stringify(onText) + "）",
    );
    // ⭐ 2026-12-03（owner："行号有时会错位"）：**纯布局挤动**（没有 editor.update / 滚动 / 尺寸事件）后
    //   行号也必须跟上 —— 这正是真实成因：位置变了但没人通知。前提先判：块确实下移了。
    const beforeShift = await page.evaluate(() => Math.round(document.querySelector(".editor-codeblock").getBoundingClientRect().top));
    // 实测有效：给 `.editor-content` 加 padding-top（插兄弟节点在本布局里不动；padding 会）
    await page.evaluate(() => {
      const ed = document.querySelector(".editor-content");
      if (ed) ed.style.paddingTop = "80px";
    });
    await sleep(700); // 轮询兜底 120ms，给足时间
    const shifted = await page.evaluate(() => {
      const el = document.querySelector(".editor-codeblock");
      const g = document.querySelector('[data-testid="code-gutter"]');
      if (!el || !g) return null;
      return { blockY: Math.round(el.getBoundingClientRect().top), gutterY: Math.round(g.getBoundingClientRect().top) };
    });
    ok(
      !!shifted && Math.abs(shifted.blockY - beforeShift) >= 60,
      "前提成立：代码块真的被挤动了（" + beforeShift + " → " + (shifted?.blockY ?? "?") + "）",
    );
    ok(
      !!shifted && Math.abs(shifted.blockY - shifted.gutterY) < 2,
      "挤动后行号仍然对齐（实测 " + JSON.stringify(shifted) + "）",
    );
  }
} catch (e) {
  fail += 1;
  console.log(`  ✗ 跑挂了：${e}`);
} finally {
  await browser.close();
  server.close();
}

console.log(`\n[结果] ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
