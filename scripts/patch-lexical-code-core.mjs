// Lexical 0.54 的 @lexical/code-core 补丁（2026-12-03）：让**原生行号数据**对我们的模型代码块生效。
//
// 背景（真机实测）：`registerCodeGutter` 只监听 `CodeNode` 这一个类，而我们编辑器里的代码块是
// 子类 `BlockCodeNode`（type=`shuyo-code`）⇒ 那条监听收不到 ⇒ 代码元素上**永远没有**
// `data-gutter` 属性（浏览器实测 getAttribute 为 null）⇒ 官方推荐的 CSS
// `content: attr(data-gutter)` 画行号的做法在我们这里不生效。
//
// 做法：与 @lexical/table 那套补丁**同源** —— 把同一个监听也挂到 `shuyo-code` 类上，
// 两处都返回注销函数（合并成一个）。⛔ 不改任何计数口径：行号内容仍由上游的 `$updateCodeGutter`
// 自己算（`1\n2\n3…`），我们只补一条监听。
//
// 锚点断言 + 幂等：改不动就 exit 1；已改过就跳过（postinstall 会重复跑）。
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ⚠️ 路径从脚本位置推导（⛔ 不要写死本机绝对路径：CI 在 Linux 上跑 postinstall，会直接失败）
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PNPM = join(ROOT, "node_modules/.pnpm");
const VERSION = "0.54.0";

/** 找出所有"真的存在"的 code-core 0.54 目录（pnpm 可能有多份硬链接副本）。 */
function candidateDirs() {
  const out = [];
  if (existsSync(join(ROOT, "node_modules/@lexical/code-core"))) out.push(join(ROOT, "node_modules/@lexical/code-core"));
  for (const d of readdirSync(PNPM)) {
    if (d.startsWith(`@lexical+code-core@${VERSION}`)) {
      const p = join(PNPM, d, "node_modules/@lexical/code-core");
      if (existsSync(p)) out.push(p);
    }
  }
  return [...new Set(out)];
}

const DEV_ANCHOR = `function registerCodeGutter(editor) {
  if (editor._headless) {
    return () => {};
  }
  return editor.registerMutationListener(CodeNode, mutations => {
    editor.read('latest', () => {
      for (const [key, type] of mutations) {
        if (type !== 'destroyed') {
          const node = $getNodeByKey(key);
          if (node !== null) {
            $updateCodeGutter(node);
          }
        }
      }
    });
  }, {
    skipInitialization: false
  });
}`;

const DEV_PATCHED = `function registerCodeGutter(editor) {
  if (editor._headless) {
    return () => {};
  }
  // ⭐ ShuyoNote 补丁（2026-12-03）：同一个监听**也挂到模型代码块类**（type = \`shuyo-code\`）。
  //   本仓的代码块是子类（BlockCodeNode），Lexical 按 node.__type → klass 投递变更 ⇒
  //   只挂 CodeNode 的那条收不到 ⇒ data-gutter 永远不写、行号就画不出来。
  const listener = mutations => {
    editor.read('latest', () => {
      for (const [key, type] of mutations) {
        if (type !== 'destroyed') {
          const node = $getNodeByKey(key);
          if (node !== null) {
            $updateCodeGutter(node);
          }
        }
      }
    });
  };
  const modelKlass = editor._nodes && editor._nodes.get ? (editor._nodes.get('shuyo-code') || {}).klass : null;
  return mergeRegister(editor.registerMutationListener(CodeNode, listener, {
    skipInitialization: false
  }), ...(modelKlass ? [editor.registerMutationListener(modelKlass, listener, {
    skipInitialization: false
  })] : []));
}`;

// prod 是压缩成一行：整段函数精确替换（逐字锚点，来自 0.54.0 的 dist）
const PROD_ANCHOR =
  'function Ce(t){return t._headless?()=>{}:t.registerMutationListener(Dt,e=>{t.read("latest",()=>{for(const[t,n]of e)if("destroyed"!==n){const e=S(t);null!==e&&ve(e)}})},{skipInitialization:!1})}';
const PROD_PATCHED =
  'function Ce(t){if(t._headless)return()=>{};const b=e=>{t.read("latest",()=>{for(const[t,n]of e)if("destroyed"!==n){const e=S(t);null!==e&&ve(e)}})};const u=t.registerMutationListener(Dt,b,{skipInitialization:!1});const K=t._nodes&&t._nodes.get?t._nodes.get("shuyo-code"):null;const v=K&&K.klass?t.registerMutationListener(K.klass,b,{skipInitialization:!1}):null;return()=>{u();v&&v()}}';

const dirs = candidateDirs();
if (dirs.length === 0) {
  console.error(`[patch-lexical-code-core] ✗ 找不到 @lexical/code-core@${VERSION}（先装依赖）`);
  process.exit(1);
}

let touched = 0;
for (const dir of dirs) {
  const dev = join(dir, "dist/LexicalCodeCore.dev.js");
  const prod = join(dir, "dist/LexicalCodeCore.prod.js");
  if (!existsSync(dev) || !existsSync(prod)) {
    console.error(`[patch-lexical-code-core] ✗ 缺 dist 文件：${dir}`);
    process.exit(1);
  }

  let d = readFileSync(dev, "utf8");
  if (d.includes("ShuyoNote 补丁（2026-12-03）") && d.includes("shuyo-code")) {
    // 已打过
  } else if (d.includes(DEV_ANCHOR)) {
    writeFileSync(dev, d.replace(DEV_ANCHOR, DEV_PATCHED), "utf8");
    touched += 1;
  } else {
    console.error(`[patch-lexical-code-core] ✗ dev.js 锚点不匹配（上游改过 registerCodeGutter）：${dir}`);
    process.exit(1);
  }

  let p = readFileSync(prod, "utf8");
  if (p.includes('_nodes.get("shuyo-code")')) {
    // 已打过
  } else if (p.includes(PROD_ANCHOR)) {
    writeFileSync(prod, p.replace(PROD_ANCHOR, PROD_PATCHED), "utf8");
    touched += 1;
  } else {
    console.error(`[patch-lexical-code-core] ✗ prod.js 锚点不匹配（压缩形态变了）：${dir}`);
    process.exit(1);
  }
}

console.log(
  touched > 0
    ? `[patch-lexical-code-core] ✓ 已打 ${touched} 处（dev+prod：行号监听也挂 shuyo-code）`
    : `[patch-lexical-code-core] · 已是打过补丁的状态，跳过（${dirs.length} 份 code-core）`,
);
