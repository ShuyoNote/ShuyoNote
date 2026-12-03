# Lexical 0.54 升级实测记录（2026-12-03）

状态：**已实现**（分支 `feat/lexical-054`；全量测试 4305 条通过、67 条门禁全绿、真 Chromium 5/5）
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
