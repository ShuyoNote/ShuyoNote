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

  const info = await page.evaluate(() => {
    const el = document.querySelector(".editor-codeblock");
    if (!el) return null;
    const before = getComputedStyle(el, "::before");
    const r = el.getBoundingClientRect();
    return {
      gutter: el.getAttribute("data-gutter"),
      content: before.content,
      pointerEvents: before.pointerEvents,
      lines: ((el.innerText || "").match(/\n/g) || []).length + 1,
      // ⭐ 2026-12-03（owner 截图"行号没对齐"）：行号与正文**行高必须逐像素相等**，
      //   否则 0.85em×1.5 会让数字每行上漂 3.24px（18.36 vs 21.6）。
      codeLineHeight: getComputedStyle(el).lineHeight,
      gutterLineHeight: before.lineHeight,
      rect: { x: Math.round(r.left), y: Math.round(r.top) },
    };
  });
  ok(!!info, "拿到了代码块元素");
  if (info) {
    ok(
      gutterMatchesLines(info.gutter, info.lines),
      `原生 data-gutter 与真实行数一致（实测 ${JSON.stringify(info.gutter)}，${info.lines} 行）`,
    );
    ok(
      pseudoShowsAllNumbers(info.content, info.lines),
      `::before 真的把每一行数字画出来了（实测 ${JSON.stringify(info.content)}）`,
    );
    ok(info.pointerEvents === "none", `行号层不吃点击（pointer-events=${info.pointerEvents}）`);
    ok(
      info.gutterLineHeight === info.codeLineHeight,
      `行号与正文的行高逐像素相等（行号 ${info.gutterLineHeight} / 正文 ${info.codeLineHeight}）`,
    );

    // 点行号列：不许把整块文字选中（伪元素在 contenteditable 里，最怕"点一下就全选"）
    await page.mouse.click(info.rect.x + 8, info.rect.y + 30);
    await sleep(400);
    const sel = await page.evaluate(() => {
      const s = window.getSelection();
      if (!s || s.rangeCount === 0) return { collapsed: true, text: "" };
      return { collapsed: s.getRangeAt(0).collapsed, text: String(s).slice(0, 20) };
    });
    ok(sel.collapsed, `点行号列不会选中文字（collapsed=${sel.collapsed}）`);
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
