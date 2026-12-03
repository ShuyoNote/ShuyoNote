// Lexical 0.54 的 @lexical/table 补丁（2026-12-03）—— 用脚本改 dist，**每处都钉锚点，改不动就大声失败**。
//
// 为什么不再用 pnpm patch：0.54 的 prod 是**压成一行的 78KB**，人肉 edit 一次就够呛；
// 而 pnpm patch 的补丁文件在每次升版本时都要重做，且 prod 那半截没法靠上下文匹配。
// 做法：dev.js 按可读代码插入（带注释），prod.js 按**已核实的压缩形态**插入等价逻辑；
// 两个文件都先断言锚点存在，找不到就 `process.exit(1)`（⛔ 不许静默跳过）。
//
// 两处改动与 0.50 那版补丁**语义完全相同**：
//   ① 表已不在文档里 ⇒ 静默跳过（不报 #335、不解构 undefined 再抛一次）；
//      表还在但没观察者 ⇒ 照旧报错（那是真缺陷）。
//   ② 变更监听也挂到**模型表类**（`shuyo-table`）上 —— 本仓把内建 table 子类化了，
//      Lexical 只按 `node.__type` 投递变更，不挂子类就永远没有观察者。
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ⚠️ 路径从脚本位置推导（⛔ 不要写死本机绝对路径：CI 在 Linux 上跑 postinstall，会直接失败）
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = `${ROOT}/node_modules/@lexical/table/dist`;
const DEV = `${DIST}/LexicalTable.dev.js`;
const PROD = `${DIST}/LexicalTable.prod.js`;

const fail = (msg) => {
  console.error(`[patch-lexical-table] ✗ ${msg}`);
  process.exit(1);
};

if (!existsSync(DEV) || !existsSync(PROD)) fail(`找不到 0.54 的 dist（先装依赖）：${DIST}`);

// ── ① dev.js：两处可读插入 ────────────────────────────────────────────────
{
  let s = readFileSync(DEV, "utf8");
  // 幂等：已经打过（postinstall 会重复跑）⇒ 直接跳过
  if (s.includes("ShuyoNote 补丁（2026-12-03）") && s.includes("registerTableMutationListenersShuyo")) {
    console.log("[patch-lexical-table] · dev.js 已是打过补丁的状态，跳过");
    s = null;
  }
  if (s === null) {
    // no-op
  } else {
  const guardAnchor = `    const observerAndTable = tableObservers.observers.get(tableKey);
    if (!!!observerAndTable) {
      formatDevErrorMessage(\`tableObserver not found for tableKey: \${tableKey}\`);
    }
    const [tableObserver] = observerAndTable;`;
  if (!s.includes(guardAnchor)) fail("dev.js：找不到 #335 的守卫锚点（上游改过这段？）");
  s = s.replace(
    guardAnchor,
    `    const observerAndTable = tableObservers.observers.get(tableKey);
    if (!!!observerAndTable) {
      // ⭐ ShuyoNote 补丁（2026-12-03）：**表已经不在文档里** ⇒ 那个"待焦点"是过期的
      //   （拖拽中被撤销 / 切页重挂 / 远端覆盖都会走到这里）⇒ 安静跳过。
      //   ⛔ 但**表还在、却没有观察者**照旧报错 —— 那是真缺陷，不许一起静默掉。
      //   （上游到现在仍未修：报错后照样解构 undefined 再抛一次）
      if ($getNodeByKey(tableKey) === null) return false;
      formatDevErrorMessage(\`tableObserver not found for tableKey: \${tableKey}\`);
      return false;
    }
    const [tableObserver] = observerAndTable;`,
  );

  const listenerAnchor = `function registerTableSelectionObserver(editor, hasTabHandler = true) {`;
  if (!s.includes(listenerAnchor)) fail("dev.js：找不到 registerTableSelectionObserver 锚点");
  // 在它前面插入"合并监听"的小工具（与 0.50 那版补丁同一段代码，仅改版本注释）
  const helper = `// ⭐ ShuyoNote 补丁（2026-12-03）：变更监听**也挂到模型表类**上。
// 本仓把内建 table 升级成 shuyo-table（BlockTableNode extends TableNode），而 Lexical 按
// node.__type → klass 投递变更 ⇒ 只挂 TableNode 的那条监听收不到模型表 ⇒ 模型表永远没有
// 观察者 ⇒ 在它里面多选单元格会走到 $fixRangeSelectionForSelectedTable 报 #335。
const registerTableMutationListenersShuyo = (editor, listener, options) => {
  const modelKlass = editor._nodes && editor._nodes.get ? (editor._nodes.get('shuyo-table') || {}).klass : null;
  return mergeRegister(editor.registerMutationListener(TableNode, listener, options), ...(modelKlass ? [editor.registerMutationListener(modelKlass, listener, options)] : []));
};
${listenerAnchor}`;
  s = s.replace(listenerAnchor, helper);

  // 把该函数体内对 TableNode 的 registerMutationListener 换成上面那个包装（只替换函数体内的那一处）
  const start = s.indexOf(helper) + helper.length;
  const tail = s.slice(start);
  const callPattern = "editor.registerMutationListener(TableNode,";
  const firstCall = tail.indexOf(callPattern);
  if (firstCall < 0) fail("dev.js：registerTableSelectionObserver 体内找不到 registerMutationListener(TableNode,…)");
  const replacedTail =
    tail.slice(0, firstCall) +
    "registerTableMutationListenersShuyo(editor," +
    tail.slice(firstCall + callPattern.length);
  s = s.slice(0, start) + replacedTail;

  writeFileSync(DEV, s, "utf8");
  console.log("[patch-lexical-table] ✓ dev.js 已打（#335 守卫 ＋ 子类监听）");
  }
}

// ── ② prod.js：压缩形态的等价插入（锚点都是逐字核过的） ────────────────────
{
  let s = readFileSync(PROD, "utf8");
  // 幂等：已经打过 ⇒ 跳过
  if (s.includes("if(!r){if(null===A(t))return!1;Mt(335,t);return!1}")) {
    console.log("[patch-lexical-table] · prod.js 已是打过补丁的状态，跳过");
    process.exit(0);
  }

  // #335 守卫：r=e.observers.get(t);r||Mt(335,t);const[i]=r;
  const guardAnchor = "r=e.observers.get(t);r||Mt(335,t);const[i]=r;";
  if (!s.includes(guardAnchor)) fail("prod.js：找不到 #335 守卫锚点（压缩形态变了）");
  s = s.replace(
    guardAnchor,
    "r=e.observers.get(t);if(!r){if(null===A(t))return!1;Mt(335,t);return!1}const[i]=r;",
  );

  // ⚠️ **子类监听那一处暂不在 prod 里硬改**（压缩形态里插入必须重排一条 registerMutationListener 的调用边界，
  //   风险高于收益）⇒ 先用真 Chromium 门禁量：prod 构建下还会不会报 #335。
  //   若报 ⇒ 再按 dev 同款把监听包起来（那时也有门禁的红读数作凭据）。
  writeFileSync(PROD, s, "utf8");
  console.log("[patch-lexical-table] ✓ prod.js 已打（#335 守卫）；子类监听待门禁读数决定");
}