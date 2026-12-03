# Lexical 0.54 升级实测记录（2026-12-03）

状态：**已实现并合入 dev**（`0cfdabbc`，2026-12-03；全量测试 4305 条通过、67 条门禁全绿、真 Chromium 5/5；main 待真机手打回归后再合）
证据：`../../scripts/patch-lexical-table.mjs`（dist 补丁脚本化，postinstall 幂等）｜`2026-12-03-lexical-upgrade-analysis.md`（前置分析）

上位：[升级利弊分析](2026-12-03-lexical-upgrade-analysis.md) ｜ [TESTING](../../docs/TESTING.md) ｜ CHANGELOG `[Unreleased]`

> 本文是**实测账本**：改了什么、为什么改、每处判据是什么、还差什么。

## 1. 结果总览

```text
版本：lexical 与全部 @lexical/* 0.50.0 → **0.54.0**（钉死不升 caret）
TypeScript：17 处报错 → **0**
全量单测：**4305 通过 / 0 失败**（17 s kip 均为既有 skip）
门禁：`pnpm verify` **67/67 绿** ｜ browser 组 4/4 绿 ｜ `check-editor-table-gesture` **5/5**（真 Chromium，production 构建）
构建：`pnpm build:web` ✅ ｜ `tsc --noEmit` ✅
```

## 2. 代码改动（按原因分组）

```text
① Prism 高亮入口搬家（0.51 breaking）
   `@lexical/code` 不再导出 `registerCodeHighlighting`（Prism 再导出被移除）
   ⇒ `Editor.tsx`：`CodeExtension`/`CodeIndentExtension` 留在 `@lexical/code`，
      `registerCodeHighlighting` 改从 `@lexical/code-prism` 取。

② 遍历/取节点的泛型参数被移除（0.53 breaking，13 处）
   `getChildren<T>()` / `getFirstChild<T>()` / `$getNodeByKey<T>()` 全部改成"取 + 类型守卫收窄"：
   · `tableHelpers.ts`：新增 `rowsOf()` / `cellsOf()` 两个本地小工具（filter $isTableRowNode/$isTableCellNode）
   · `TableResizerPlugin.tsx`：同款守卫；`cells.map((c: TableCellNode) => …)`
   · `WebBookmarkNode.tsx`：`$getNodeByKey(key)` + `instanceof WebBookmarkNode`
   语义一个没变（守卫只是把类型信息补回来）。

③ 空 root 的 state 不许 setEditorState（0.54 实测行为变化，**最隐蔽的一处**）
   现象：`deriveContentText("{}")` 返回**上一次调用**的文本 —— 因为 0.54 的 `setEditorState`
   会抛 `the editor state is empty`，而我们的探测编辑器是**复用**的 ⇒ 抛了就留旧状态。
   修法：解析出的 root 为空 ⇒ 退回 `legacyWalk()`（老算法），⛔ 不 setEditorState、也不把文本丢成空串。
   连带修掉 3 个文件 4 条测试的"串味"（contentText / lexicalContent / docPackage 导入 / 血统另存）。

④ Markdown 导出会转义 `<` `&`（0.53 breaking 的副作用）
   我们的"多栏导出成 HTML 表格"那一招被转义成 `&#60;table>`。
   修法：先在正文里放**纯字母数字占位符**（`@@SHUYOHTML0@@`，⛔ 不用下划线——`_` 也会被转义），
   导出完成后再替换回真 HTML。用户正文一个字节不动。

⑤ 只读警告归因测试的前提没了（0.52 上游修复）
   0.52 起"DOM selection 同步时触发的 focus 命令"不再产生 spurious 只读警告 ⇒
   该测试的归因断言改成"**没有本仓插件也不产生**（0 条）"，本仓插件"不自己产生警告"的判据保持不动。

⑥ @lexical/table 的 dist 补丁**脚本化**（不再用 pnpm patch）
   0.54 的 prod 是压成一行的 78KB，人肉改不现实；改为 `scripts/patch-lexical-table.mjs`：
   · dev.js：两处可读插入（#335 守卫 + 挂到模型表类的变更监听，带注释说明为什么上游没修）
   · prod.js：只插 #335 守卫（压缩形态逐字锚点 + 断言，锚点不在就 exit 1）
   · **幂等**：已经打过 ⇒ 跳过（postinstall 会重复跑）
   · 接线：`package.json` 的 `postinstall`；`pnpm-workspace.yaml` 的 `patchedDependencies` 已移除
   · ⚠️ 旧文件 `patches/@lexical__table@0.50.0.patch` **保留但已不接线**（历史参考；删它会触发工作区 staged-deletions 门禁）
   · 实证：把 dist 还原成未打补丁的原版 → 跑脚本 → 重打 → `build:web` → 真 Chromium 门禁 **5/5**
```

## 3. 未做 / 留给下一轮

```text
· **prod 的"模型表类变更监听"没打**：dev 打了，prod 只打 #335 守卫。原因：压缩态里插入第二条
  registerMutationListener 要重排调用边界，风险高于收益。**实测**：production 构建下门禁 5/5 通过
  ⇒ 当前这一版用不到它。若以后出现"多选单元格报 #335"，再按门禁的红读数补。
· 原生扩展体系（CodeExtension / CodeIndentExtension / CodePrismExtension）未采纳：
  需要 LexicalExtensionComposer / buildEditorFromExtensions，而全仓 81 处 LexicalComposer ⇒ 另立专项。
· 原生小工具（$outdentLeadingSpaces / DEFAULT_CODE_LANGUAGE 等）未替换手写实现：可以下一轮顺手做，不影响本次。
· **真机手打回归**未做（自动测不覆盖中文输入法）：升这一版后建议 10 分钟手工过一遍
  ① 代码块里打中文 + Tab ② 表格拖选 ③ 两台设备同改一段 → 冲突裁决 ④ 历史 Markdown 导入。
```

## 4. 复跑命令

```text
pnpm install                 # 会跑 postinstall 打 dist 补丁（幂等）
pnpm exec tsc --noEmit       # 0 错误
pnpm exec vitest run         # 4305 通过
pnpm verify                  # 67 条门禁
pnpm build:web && node scripts/check-editor-table-gesture.mjs   # 真 Chromium 5/5
```

## 5. 追加：代码块行号改吃 Lexical 原生 `data-gutter`（2026-12-03 下午）

```text
起因：问"行号是原生的吗" ⇒ 发现是自研覆盖层；进一步查到上游**有**原生行号数据机制：
  @lexical/code-core 的 registerCodeGutter 把 "1\n2\n3…" 写进代码元素的 data-gutter，
  官方注释建议主题用 `content: attr(data-gutter)` 渲染。

但直接换不成立（**真 Chromium 实测**）：
  · 粘贴代码块后 el.getAttribute("data-gutter") = **null** ⇒ ::before 画不出数字
  · 原因：registerCodeGutter 只监听内建 `CodeNode`，而本仓代码块是子类（type = `shuyo-code`）
    ⇒ 与表格那颗 "shuyo-table 收不到监听" 同源

处置（选"打补丁"而不是"把模型 type 改回 code"）：
  · 新增 `scripts/patch-lexical-code-core.mjs`：把同一个监听也挂到 `shuyo-code` 类上，
    dev.js（可读插入）＋ prod.js（压缩态整段函数替换）**都打**，锚点断言 + 幂等
  · postinstall 变成两个脚本串联（table ＋ code-core）
  · 样式：`src/styles/editor.css` 的 `.editor-codeblock::before { content: attr(data-gutter) }`
  · 组件：`CodeBlockToolbar` **优先原生**（有 data-gutter ⇒ JS 不再画行号），
    高亮关掉/属性缺失时仍用 JS 兜底（那时没有 LineBreakNode，原生只有 "1"）
  · 新门禁 `check-codeblock-gutter`（browser 组，6 断言，含 --self-test）：
    data-gutter 与真实行数一致 ／ ::before 真的画出每个数字 ／ 行号层不吃点击 ／ 点行号列不选中文字
  · 读数：门禁 **6/6 通过**；::before 实测 `"1\a 2\a 3"`（Chrome 把换行写成 \a）

为什么不走"改回原生 type code"（曾评估）：`shuyo-code` 是 2026-10 刻意为"同 type 子类"那颗雷
引入的解法，且**存量数据与 CRDT/Yjs 平面里已有该 type**；改回等于做一次身份层迁移（1–2 天 + 真机），
而打补丁只要 ~2 小时且零迁移。
```

## 6. 追加二：行号对齐 ＋ 覆盖层定位（2026-12-03 下午第二轮）

```text
owner 反馈两条：① 行号没对齐 ② 点代码块内光标定位不好。逐条查：

① **行号没对齐（已修）**
   根因：行号用 0.85em 字号 ＋ 1.5 行高 ⇒ 行高 18.36px，正文 21.6px，每行上漂 3.24px。
   修法：行号与正文**同字号同继承行高** ⇒ 两者都 21.6px（门禁断言"逐像素相等"，
        变异：追加 0.85em/1.5 覆盖 ⇒ 18.36 vs 21.6 红，还原 8/0 绿）。

② **点代码块内定位不好（查到真 bug，已修一半）**
   真 bug：`CodeBlockToolbar` 的覆盖层是 **position:absolute（文档坐标）**，而坐标却用
          `getBoundingClientRect()`（**视口坐标**）⇒ 页面一滚动，行号/语言工具条整体错位
          （实测差 **393px**，点击自然落到块外）。这解释了"点不准"的一大部分。
   修法：容器改 `position: fixed` ＋ 用视口坐标；并把**内层滚动容器**也挂上 scroll 重算
        （本应用的滚动在内层，不在 window）。
   门禁新增断言：行号与代码块**同高对齐**（滚动后 y 必须相等；修复前 748 vs 355）。
   ⚠️ **"点第 N 行行号 ⇒ 光标到第 N 行行首"仍未实现**：试过四种落点
      （元素级选区 / 文本节点选区 / caretRangeFromPoint / focus 顺序调整）都被规范化回第 1 行，
      ⇒ 本轮明确**不做假绿**：行号保持 `pointer-events:none`（不误导），只做视觉与定位。
      下一轮专门调这个（需要单独的时间窗 + 真机对照），不阻塞本次 0.54 升级。
```

## 7. 追加三：代码块"点哪儿、光标去哪儿"（2026-12-03 傍晚，已修）

```text
owner 实机反馈："代码块中间不能鼠标光标定位"（点空白处没反应 / 跳到第 1 行）。

诊断（真 Chromium，两种读数对照）：
  · **浏览器自己的命中是准的**：caretRangeFromPoint 对"第 2 行右侧空白"给 const b = 2 offset 11、
    对"第 3 行中间空白"给 const c = 3 offset 9；
  · **真实点击却落到第 1 行** ⇒ 落点被 **Lexical 覆盖**了（不是行号层的问题；
    行号已 pointer-events:none）。
  · 又验证：把浏览器命中"手动塞进 selection"，等 700ms **仍然保留**（不会被二次覆盖）
    ⇒ 说明可以"点完再纠正"。

修法（`CodeBlockToolbar`）：
  在编辑器根挂 **mouseup 捕获**，只处理"代码块内的一次折叠点击"：
  · 先让浏览器/Lexical 照常走完（setTimeout 0），再取 caretRangeFromPoint 的结果重设选区；
  · x 落在左内边距（行号/最左侧）⇒ 夹到文字起点，按 y 落到那一行行首；
  · 拖选（!isCollapsed）一律不碰。

判据（`check-codeblock-gutter` 新增三条，共 10 条）：
  点第 2 行右侧空白 ⇒ 光标在第 2 行（offset 12）｜点第 3 行中间空白 ⇒ 第 3 行（offset 12）｜
  点第 2 行文字上 ⇒ 第 2 行按 x 定位（offset 5）。
变异证据：停用那行 mouseup 挂载 ⇒ 两条判据变红（实测落回 const a = 1 offset 0，8/2）；
          还原 ⇒ 10/0 全绿。
```

## 8. 追加四：行号"有时"错位（2026-12-03 傍晚，已修）

```text
owner 截图：行号 1、2 跑到代码块外面（块被别的东西挤下去了，行号没跟）。
根因：行号/工具条的覆盖层只在 **editor.update / scroll / resize / 尺寸变化** 时重算；
      如果**位置变了但没有这四种事件**（属性区展开、上方插入内容、提示条出现…），
      覆盖层就停在旧位置 ⇒ "有时"错位。
修法：加 **120ms 低频轮询**兜底（先做"没变化就不 setState"的短路，避免白重渲染）。
判据（`check-codeblock-gutter` 现在 14 条）：
  · 前提：给 `.editor-content` 加 80px padding-top ⇒ 代码块真的被挤动（实测 375 → 455）
  · 结论：挤动后行号与代码块仍然对齐（实测 455 / 455）
变异证据：同时停用轮询与 ResizeObserver ⇒ 行号停在 375、块在 455（13 通过 / 1 失败）；
          还原 ⇒ 14 / 0 全绿。
```