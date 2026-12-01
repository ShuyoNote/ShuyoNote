# MCP 深度检查（2026-12-01）：链路 / 工具面 / 授权 / 写路径 实测

状态：**已完成（一条命令可复跑）**

证据：本文件 §1–§2 的实测读数与门禁清单 ＋ `./2026-11-24-2.1.17-release-checklist.md`（发版前置引用本检查）

## 1. 门禁（全绿）

```text
check-mcp-host-channel ✓ ｜ check-mcp-host-authz ✓ ｜ check-mcp-audit-single-ledger ✓（7 通过）
check-mcp-bridge-dumb ✓（9 通过）｜ check-mcp-bridge-stdout ✓（9 通过）｜ check-mcp-bundle-resources ✓
```

## 2. 真机实测（真实 MCP 客户端视角：stdio 桥 → App `/call` → 能力面）

```text
① 握手：initialize ⇒ serverInfo=**shuyonote-bridge**、protocolVersion=2024-11-05 ✓
② 工具面：**61 个**（读 34 ＋ 写 27，与 docs/mcp-external-ai.md 一致）；每条都有描述 ＋ object schema；
   名字唯一；stdout 只有 JSON（无杂讯）；并发 3 个 tools/call 都有响应 ✓
③ 只读能力：pages_list 回真数据（364 字符）✓｜spaces_list 回 10 个空间 ✓｜pages_get 报错带"换空间"提示 ✓
④ 空间作用域：带**有效** spaceId 可跨空间读 ✓；无效 spaceId ⇒ `bad_args: 找不到空间 …（先用 spaces.list 看 id）` ✓
⑤ 档位联动：只读档 tools/list 只暴露 **34** 个（写工具整组隐藏）；可写档恢复 61 个 ✓
⑥ 授权与传输（六关，全部实测）：无 token **401** ｜ 错 token **401** ｜ 坏 Origin **403** ｜ 坏 Host **403**
   ｜ 非 `/call` **404** ｜ GET **404** ｜ 3MB body **413 too_large** ｜ 未知能力 **403 + unknown_capability** ✓
⑦ 权限判定：只读档下 `pages.create` / `pages.update` ⇒ **403 permission_denied**（点名缺哪个权限）✓
⑧ 写路径：`dryRun:true` **不落库** ✓；真写 ⇒ `{drafted:true, draftId, awaiting_confirm:true, summaries}`
   ＋ `audit_tail` 有记录 ✓；**检查后库里零残留**（页面表无测试页、无 draft 表）✓
```

## 3. 发现（2 条已修，2 条待定）

```text
F1【已修】外部接入的拒绝话串了插件概念：原先回
   `permission_denied: … 但 manifest.permissions 未声明它` —— 外部 MCP 客户端**没有 manifest**。
   改成（仅外部路）：「…；外部接入当前档位没有这个权限 ⇒ 请在 ShuyoNote 的「AI 接入」面板把档位切到
   「可写（每次确认）」（跨空间写需要「可写（全部空间）」）」
   判据：`missing_permission_is_denied_by_the_same_judgement` 追加两条（不含 manifest ／ 要指路面板）
   真机：只读档下 403 新文案已验 ✓

F2【已修·文档】手改 `mcp/token` 第二行**不会降权**：授权以面板状态（`mcp/config.json` 的 `granted`）为准。
   docs/mcp-external-ai.md 的 token 说明补了这一句（不写清会让人误以为"改文件就安全降权"）。

F3【待定】`pages_importMarkdown`（1.0.0 的旧 id）与 `pages_import_markdown`（1.12.0 新 id）**同时在 tools/list 里**，
   同一个实现（`cap_pages_import_markdown`）挂两个工具名，且前者是全表**唯一**驼峰名。
   建议：tools/list 隐藏旧名（或标 deprecated 并在描述里指明新名）—— 兼容性判断要 owner 拍。

F4【待定·文档】两层命名/形状不同，排障时容易踩（这次踩了两次）：
   · 工具面：`pages_list` ＋ `{name, arguments}`（MCP 标准）
   · 能力面：`pages.list` ＋ `{method, args}`（`POST /call` 的原始形状）
   建议：在 docs 加一张"两层对照"小表（哪层给 agent、哪层只给桥/排障用）。
```

## 4. 本次探针自身的误报（记下来，免得误当成产品问题）

```text
· `search` 不是工具名（应为 `pages_search`）⇒ 我第一版探针判红，是探针错。
· `space.current` 的字段是 `spaceId`（不是 `id`）⇒ 我按 `id` 判，红了，是探针错。
· 用 `fetch` 发 3MB 会得到 ECONNRESET（客户端不读响应就断）；用 `node:http` 得到正确的 **413**。
· `/call` 只收 `POST /call`，打到 `/` 是 404（不是鉴权失败）—— 正常行为。
```

## 5. 结论

```text
**功能正常、覆盖面完善**：读/写两面齐全（34+27），授权六关都生效，档位联动真实（工具面会收窄），
写路径有 dryRun ＋ 草稿 ＋ 审计三道，错误码稳定且可读（F1 修完对外部更友好）。
待完善的只有两条小的（F3 旧工具名并存、F4 两层命名文档），都不影响正确性与安全。
```

## 6. 2026-12-01 17:2x 全量回归（改完软限流/回执/描述去重之后再跑一遍）

```text
真机（随包 Rust 桥 mcp-bin\shuyonote-mcp.exe → App /call），13 项全过：
  ① 握手 serverInfo=shuyonote-bridge / 2024-11-05
  ② 工具面 **61 个**（读 34 ＋ 写 27）
  ③ 旧名 pages_importMarkdown：描述里 deprecated **只出现 1 次**（今天修掉的重复前缀）
  ③b pages_update 描述同样不再重复
  ④ pages_list 真数据 253 字符 ｜ ④b spaces_list 回 **10 个空间**
  ⑤ 写面 `drafted:true` ＋ draftId，且 `awaiting_confirm` 与 `auto_apply` 恰好互补
  ⑥ 未知工具 → -32602 ｜ ⑦ 缺参 → -32000 bad_args
  ⑧ 并发 3 请求都回
  ⑨ 软限流：连刷 **250 次**全部成功（HTTP 200，**不拒绝**）；
     第 241 次起 App stderr 出现 `[mcp] rate_hint：会话 … 第 N 次调用（阈值 240）`（实测 17 行）；
     对象结果带 `rate_hint`；**工具面的裸数组（pages_list）保持原样**，提示不塞进数组。
运输层（另跑一遍）：坏 Origin 403 ｜ 坏 Host 403 ｜ 无 token 401 ｜ 错 token 401 ｜ 非 /call 404 ｜
  3MB body 被拒（用 fetch 读到 RST，用 node:http 读到 413 too_large —— 是客户端读法差异，不是产品问题）。
草稿状态机：`drafts_status` 能查到 `state:"applied"`（auto_apply 档下异步落库后被读到）。
```
