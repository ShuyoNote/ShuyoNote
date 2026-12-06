# 体检与索引（一页说明）

> 给三类人看：**owner**（判断"现在能不能发"）、**运营**（判断"通道有没有跟上"）、**后来的 AI/人**（判断"这条规则为什么在"）。
> 这件事的两个入口：`pnpm health`（跑起来健不健康）与 [`INDEX.md`](INDEX.md)（现在都有什么）。
> 它们与 `pnpm verify` 的分工见下表 —— 三个入口，一套数字，都从同一处真源算出来。

## 1. 三个入口，别混用

| 入口 | 回答的问题 | 什么时候跑 | 产物 |
| :-- | :-- | :-- | :-- |
| `pnpm verify` | **代码对不对**（89 条门禁里的默认 68 条） | 每次提交前 / CI | 终端一行结论 + `test-report-*.json` |
| `pnpm health` | **这台机器现在健不健康**（真实库 / 真实通道 / 日志 / 用户旅程） | 发版前、用户报障时、每周一次 | `_tmp/doctor/<时间戳>/summary.md`（人看）+ `report.json`（机器看） |
| [`INDEX.md`](INDEX.md) | **现在都有什么**（门禁/方案/生成物/债务） | 想查东西时；它是**生成物**，`check-inventory` 守新鲜度 | 生成物本身（⛔ 不手改） |

## 2. `pnpm health` 四档

```bash
pnpm health            # ~5 秒：库完整性 / 附件登记 / 通道三处版本 / 日志异常
pnpm health:journey    # 再加「用户旅程」：MCP 当手驱动真机 App（零副作用）
pnpm health:fast       # 再加 68 条默认门禁（约 3 分钟）
pnpm health:full       # 再加 browser + mobile（约 30 分钟；周体检用，需要 dev server + Chromium）
```

**--full 的前置条件**（不满足时它会是「环境不具备」，⛔ 不是通过）：

`	ext
① 先起 dev server：pnpm dev（127.0.0.1:1420）；若用 pnpm dev:web（:5173）请显式 APP_URL=http://127.0.0.1:5173
② App 要开着（旅程那一层靠 MCP 通道；App 没开时该层直接报「环境不具备」而不是六条红）
`

**四层各自回答什么：**

| 层 | 查什么 | 怎么判 |
| :-- | :-- | :-- |
| 数据 | 每个空间库 `PRAGMA quick_check`；附件登记数 | 明文库必须全 `ok`；**加密库裸 sqlite3 打不开是正常的**，记为跳过 |
| 通道 | 运营 `version.json`、运营 `latest.json`、GitHub Pages 三处版本 + 清单三平台 | 三处不一致 ⇒ 报"谁落后"（2.1.18/2.1.19「发了但用户收不到」就是这个症状） |
| 运行期 | 日志里 `panic` / `ERROR` / `FAIL` 的条数 | **只记基线，不判红**（判红就会天天吵） |
| 旅程 | 读 → 搜 → 写（dryRun）→ 审计 → 页数不变 | 零副作用；`page.current` 没打开页时如实返回，不算失败 |

**三条口径（跳过了就别说"通过"）：**

1. **跳过 ≠ 通过**：报告末行单独列"这次没查过什么"。
2. `pages.create dryRun` 按设计**不写审计**（响应里明写「审计也不加」）⇒ 审计核对只看读调用。
3. 删除是破坏性写、会弹应用内确认框（AI 不能替用户点）⇒ 旅程**不建页再删**，改用 dryRun + 页数核验。

## 3. 债务预算：整理只能让这条曲线往下走

`scripts/debt-budget.json` 是**上限**，当前值由 `node scripts/gen-inventory.mjs --debt-json` 算，两者都印在 `INDEX.md` §4。

| 债务 | 含义 | 现在 |
| :-- | :-- | --: |
| 方案「待复核」 | `docs/plans/*.md` 没有可判定状态 | 0（原 51） |
| 报了收口但没证据 | 状态写"已完成"却没有可核 `证据：` | 0（原 12） |
| 门禁缺来由 | `gates.mjs` 里没有 `incident`（它挡的是哪次事故） | 0（原 16） |
| 只被索引列着 | 除了目录，没有任何文档引用它（且未了结） | 0（原 92） |

- 任何一项**超过上限** ⇒ `check-inventory` 判红（挡住提交），不是"提醒"。
- 变小了 ⇒ 只提示"可以把预算收紧"；收紧后那个数字就再也不能涨回来。
- 新增一种债务：先在 `debt-budget.json` 加 `max`，再在 `gen-inventory.mjs` 加计算 —— 顺序反过来会得到"没有分母的指标"。

## 4. 常见问题

**Q：`pnpm health` 报了一个 403，是不是坏了？**
A：多半是**能力 id 写错**（工具名 `page_current` ↔ 能力 id `page.current`）。旅程里 403 记为"跳过并报出原因"，只有真异常才红。

**Q：为什么加密空间在体检里是"跳过"？**
A：SQLCipher 加密库用裸 sqlite3 打不开，属正常。体检按文件头判断（不是 `SQLite format 3` 就算加密），不冤枉成坏库。

**Q：`INDEX.md` 能直接改吗？**
A：不能。改源头（`gates.mjs` / `INVARIANTS.md` / `docs/plans/*.md` / 生成器清单），再 `node scripts/gen-inventory.mjs`。直接改会被 `check-inventory` 判红。

**Q：加了门禁为什么要改文档数字？**
A：`docs/TESTING.md` 的机器事实块由 `check-doc-facts` 逐字校验 —— 数字是"自动核过的"，不是手写声明。

## 5. 维护口令

```bash
node scripts/gen-inventory.mjs          # 重新生成 INDEX.md（改完源头就跑它）
node scripts/check-inventory.mjs        # 四条判据：索引新鲜 / 生成物带标记 / 债务不超预算 / AI 提交带证据
node scripts/suggest-plan-status.mjs    # 给方案算"实现迹象分"并建议状态（不写文件）
pnpm health && pnpm health:journey      # 发版前必跑；上传后再跑一次 pnpm health 核通道
```

> 这套东西的设计原则只有一句：**让"整理"变成一条只能下降的曲线** —— 一处真源、派生所有视图、债务进预算、人只看分歧。
