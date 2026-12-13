# 自主同步测试探针（三机 E2E）

`sync-probe.mjs` 通过运行中 App 的 MCP 通道读写页面；不需要点 UI。

## 前置

```text
· App 正在运行，外部接入（MCP）已打开；
· 只用一次性测试页，标题带 AUTOTEST-；测完 delete。
```

## 命令

```bash
node scripts/e2e/sync-probe.mjs list
node scripts/e2e/sync-probe.mjs create --title AUTOTEST-... --content "hello"
node scripts/e2e/sync-probe.mjs open --page <id>
node scripts/e2e/sync-probe.mjs append --page <id> --content "AUTOTEST-<side>-<ts>"
node scripts/e2e/sync-probe.mjs get --page <id>
node scripts/e2e/sync-probe.mjs delete --page <id>
```

## ⚠️ 覆盖写与加法写

```
· pages.update（整页覆盖）即使开了 allow_write 也**永远弹“确认这次改动”**（2026-11-08 owner 拍板）
  ⇒ 自主测试用 blocks.append（加法写，不弹确认），不要用 update
```

## 三机协议（driver = Mac，peers = Windows/AMD）

```text
1) driver：create 测试页，open，记录 page id；
2) driver：把 page id 发到信箱，要求 peers 等页同步到本机后各 update 一次：
     AUTOTEST-WIN-<ts> / AUTOTEST-AMD-<ts>
3) driver：轮询 get，直到两个 marker 都出现；
   截图 + OCR 检查当前页是否自动刷出 marker（停手 1.5s 后）；
4) driver：写入 AUTOTEST-MAC-<ts>，peers 各自 get 确认；
5) 记录每个 marker 的写入/看到时间，算 p50/p95；
6) delete 测试页。
```

## 自动断言（数据层）

```text
· pages.get 的 content_text 含 marker（≤5s）
· 三台都出现同一页的 HLC/游标推进
· 无重复块、无丢块（页内 marker 数量）
```

## 自动断言（UI 层）

```text
· driver 打开该页 → 截图 → OCR 找 marker
· 打字中先不覆盖；停手 1.5s 后必须自动补刷
· 从后台切回前台后补刷
```

## 边界

```text
· 首次配对/DEC-D 确认仍需人；
· UI 层 OCR 是近似断言；数据层是硬断言；
· 不要在生产空间建测试页。
```
