// ⛔ 为什么需要这个补丁（2026-12-03 实测，真 Chromium）：
//
// `@lexical/code-prism` 的高亮是**按 type 注册的 node transform**：
//   registerCodeHighlighting → registerHighlightingOnly → editor.registerNodeTransform(CodeNode, $codeNodeTransform)
// 而本仓的代码块是**模型类** `BlockCodeNode`（`getType()` = "shuyo-code"，为了块身份特意换的新 type）。
// Lexical 的 transform 表**以 type 为键** ⇒ 注册在 `code` 上的 transform **永远不会跑在我们的节点上**。
// 实测读数（语言切成 javascript、内容 `const a = 1;`）：`.token` 数量 = **0**（高亮从来没生效过）。
//
// 修法与 code-core 那个补丁同一套：让 `registerHighlightingOnly` **也给模型类挂一份同样的 transform**。
// 幂等：已是补丁态就跳过；锚点找不到就**报错退出**（不静默跳过 —— 升级 Lexical 后这里必须被看见）。
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PNPM = join(ROOT, "node_modules/.pnpm");

function findDists() {
  if (!existsSync(PNPM)) return [];
  // ⚠️ 只认 package.json 里声明的那一版：.pnpm 里可能还躺着旧版本目录（0.50.0），
  //    照着它们去断言锚点只会报假错（锚点本来就该不一样）。
  const declared = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).dependencies?.["@lexical/code-prism"];
  const want = String(declared ?? "").replace(/^[^0-9]*/, "");
  const dirs = readdirSync(PNPM).filter(
    (d) => d.startsWith("@lexical+code-prism@") && (!want || d.startsWith(`@lexical+code-prism@${want}_`)),
  );
  const out = [];
  for (const d of dirs) {
    const dist = join(PNPM, d, "node_modules/@lexical/code-prism/dist");
    if (!existsSync(dist)) continue;
    for (const f of ["LexicalCodePrism.dev.js", "LexicalCodePrism.prod.js"]) {
      const p = join(dist, f);
      if (existsSync(p)) out.push(p);
    }
  }
  return out;
}

// dev 锚点：registerHighlightingOnly 里那一句 push（三份 transform 在一行）
const DEV_ANCHOR =
  "  registrations.push(editor.registerNodeTransform(CodeNode, $codeNodeTransform.bind(null, editor, tokenizer, transformState)), editor.registerNodeTransform(TextNode, $textNodeTransform.bind(null, editor, tokenizer, transformState)), editor.registerNodeTransform(CodeHighlightNode, $textNodeTransform.bind(null, editor, tokenizer, transformState)));";
const DEV_ADD = `${DEV_ANCHOR}
  // ★ ShuyoNote 补丁：模型代码块（type = shuyo-code）也要跑同一个 transform —— 否则永远不高亮。
  {
    const model = editor._nodes ? editor._nodes.get("shuyo-code") : null;
    if (model && model.klass && model.klass !== CodeNode) {
      registrations.push(
        editor.registerNodeTransform(model.klass, $codeNodeTransform.bind(null, editor, tokenizer, transformState)),
      );
    }
  }`;

// prod 锚点：压缩后的同一句（c=CodeNode, T=TextNode, p=CodeHighlightNode, U=$codeNodeTransform, K=$textNodeTransform）
const PROD_ANCHOR =
  "n.push(e.registerNodeTransform(c,U.bind(null,e,t,o)),e.registerNodeTransform(T,K.bind(null,e,t,o)),e.registerNodeTransform(p,K.bind(null,e,t,o)))";
const PROD_ADD =
  PROD_ANCHOR +
  ',function(){const m=e._nodes?e._nodes.get("shuyo-code"):null;if(m&&m.klass&&m.klass!==c){n.push(e.registerNodeTransform(m.klass,U.bind(null,e,t,o)))}}()';

let patched = 0;
let skipped = 0;

for (const p of findDists()) {
  let s = readFileSync(p, "utf8");
  if (s.includes('shuyo-code') && (s.includes("model.klass") || s.includes('"shuyo-code"):null'))) {
    skipped += 1;
    continue;
  }
  if (p.endsWith(".dev.js")) {
    if (!s.includes(DEV_ANCHOR)) {
      console.error(`[patch-lexical-code-prism] ✗ dev 锚点找不到：${p}`);
      process.exit(1);
    }
    s = s.replace(DEV_ANCHOR, DEV_ADD);
  } else {
    if (!s.includes(PROD_ANCHOR)) {
      console.error(`[patch-lexical-code-prism] ✗ prod 锚点找不到：${p}`);
      process.exit(1);
    }
    s = s.replace(PROD_ANCHOR, PROD_ADD);
  }
  writeFileSync(p, s, "utf8");
  patched += 1;
}

console.log(
  `[patch-lexical-code-prism] · ${patched > 0 ? `已补丁 ${patched} 份` : "已是打过补丁的状态，跳过"}（${skipped} 份已补丁，共 ${patched + skipped} 份 code-prism）`,
);
