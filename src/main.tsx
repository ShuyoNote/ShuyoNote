import "./lib/polyfills";
import { APP_VERSION } from "./lib/links";   // ⭐ 阶段 3：启动页那格版号的事实源（与关于屏同一个 ✓）
import "./i18n"; // 初始化 i18next（zh/en）
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppCrashScreen } from "./components/AppCrashScreen";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { version } from "../package.json";
import { installViewportInsets } from "./lib/viewportInsets";
import { installBackBridge } from "./lib/overlayStack";
import { setCrdtRemoteApplier } from "./lib/crdt/plane";
import { setCrdtMergeLogSink } from "./lib/crdt/mergeLog";
import { isDesktopPlatform } from "./lib/platform";
import { api } from "./lib/api";
import { mergeRemotePageState } from "./lib/crdt/pageBinding";
import { a1AutoMergeEnabled } from "./lib/crdt/a1Gate";
import { spaceAutoMergeEnabled } from "./lib/crdt/pageBinding";
// ⚠️ `lineageNotice` 刻意是**零依赖的纯模块**（不 import 任何东西）⇒ 拉它进来不会把编辑器节点表
//    或别的实现拖进启动路径（这正是上面那条"同步路径只认签名"的约束要防的事）。
import { lineageRefusalNotice } from "./lib/crdt/lineageNotice";
import { toast } from "./store/toast";

// 移动端壳（Android）的两条桥。**必须在 React 挂载之前装好**：
//   · `installViewportInsets()` 定义 `window.__SHUYONOTE_INSETS__`——壳层在页面
//     刚加载完就会推送窗口 inset（状态栏 / 手势条 / 软键盘）。晚一步装，
//     第一次推送就丢了，而"丢了"的表现正是"顶部被状态栏压住、且点不动"。
//   · `installBackBridge()` 定义 `window.__SHUYONOTE_BACK__`——返回键可能在
//     任何时刻被按下：栈空时它返回 false，壳层才会退出应用。
// 两者在浏览器 / 桌面上都是**空转**（没有任何东西调用它们），行为与改动前一致。
installViewportInsets();
installBackBridge();

// S4b-1b：**远端来的状态怎么落地**在启动时注册（同步路径只认签名、不 import 实现：
// `web.ts` 会被 Node 侧脚本加载，它一 import `pageBinding` 就会把编辑器节点表拖进去）。
// ⚠️ 第 47 轮：这里**曾经**还有一行 `setCrdtPlaneImpl(roundTripContentJson)` —— 那是**磁盘边界**的
//    平面开关（构建期 `VITE_CRDT_PLANE=1`）。按边界决策 §6.2 已撤出（存盘这一步只有单版本 ⇒
//    开着也合并不了任何东西，只会把已落盘 JSON 归一化改写一次）。
//    连带的收益：**生产入口不再 import 带编辑器节点表的 `yDocBridge`**（上面那行已删）——
//    它在生产里另有正当入口（`pageBinding` ⇒ `openPageSession`），但少一条无谓的依赖线总是好的。
// ⭐ 2026-11-30：把 CRDT 合并的**可读日志**接到磁盘（`mcp/apply.log`）——
//   `console.warn` 只进 WebView 控制台，真机排查时一条都看不到（U4-FINAL-5/6/7 三轮就是这么盲的）。
// ⚠️ **只在有 Rust 内核的一侧接**（`isTauri`）：Web 平台**没有** `mcp_log_apply_result` 这个命令，
//   无条件接会在浏览器里抛"未实现命令" —— 2026-11-30 CI 的 `check-web-build` 就是这么红的。
if (isDesktopPlatform()) {
  setCrdtMergeLogSink((line) => {
    void api.mcpLogApplyResult("crdt " + line).catch(() => {});
  });
}
setCrdtRemoteApplier((db, pageId, state) => {
  const res = mergeRemotePageState(db, pageId, state, Date.now(), a1AutoMergeEnabled() && spaceAutoMergeEnabled(db));
  // ★ S8：**血统冲突必须报出去**（不许静默）—— 那意味着这一页出现了两条互不相关的编辑历史：
  //   本机那一版**原样保留、没有合并**（合了就会"一块变两块"，见 `mergeability.test.ts` ①）。
  //   护栏本身已经 console.warn 过一次；这里再给用户可见的一次提示。
  //   ★ 第 49 轮：措辞改从 `lineageRefusalNotice` 取 —— **与"打开页面"那条路
  //   （`Editor.tsx` 的 `pendingSkipped`）共用一处实现**，两条路不许各自长一句话。
  const refusal = res.lineageConflict
    ? lineageRefusalNotice({ pageId, mine: res.lineageConflict.mine, remote: res.lineageConflict.remote })
    : null;
  if (refusal) {
    console.error(refusal.log);
    toast(refusal.message, "error");
  }
  // A1 G0：合并失败也必须让人看见（⛔ 不静默吞）；本机版本已保留，可重试。
  if (res.mergeFailed || res.staleState) {
    toast(
      res.staleState
        ? "这一页的本机历史与内容不一致，已保留本机版本（未自动合并）；请先保存一次或改用「另存为新页」。"
        : "这一页的自动合并没有完成，已保留本机版本；可重试，或改用「另存为新页 / 保留本地」。",
      "error",
    );
  }
  // 返回是否真的合并/采用：false ⇒ 平台层会把远端那一版继续留在待并队列（⛔ 不静默丢）。
  return !res.mergeFailed && !res.disabled;
});

// The lazily-loaded @excalidraw/excalidraw bundle reads `process.env.NODE_ENV` at
// module top-level; define `process` in the browser so it doesn't throw
// "process is not defined", and keep NODE_ENV as "production" (never "development").
// NOTE: use a NORMAL object (not `Object.create(null)`): a prototype-less object has
// no toString/valueOf, so pdf.js's `process + ''` coercion throws "Cannot convert
// object to primitive value". A plain object literal keeps Object.prototype, so
// `process + ''` → "[object Object]" and the Node-detection short-circuits fine.
(globalThis as any).process = (globalThis as any).process ?? { env: { NODE_ENV: "production" } };

// Browser tab / window title carries the live build version (mirrors the desktop
// window title set in src-tauri/src/lib.rs).
document.title = `ShuyoNote 数友笔记 · v${version}`;

// 平台标识：给 <html> 加 data-platform，供 CSS 按平台做差别（如 Windows 标题栏下的分隔线）。
try {
  const p = (navigator.platform || "").toLowerCase();
  const plat = /win/.test(p) ? "win" : /mac|iphone|ipad/.test(p) ? "mac" : /linux/.test(p) ? "linux" : "other";
  document.documentElement.setAttribute("data-platform", plat);
} catch { /* ignore */ }
// Marker so we can confirm which bundle the browser is actually running (stale
// module caches otherwise make the console/behaviour lag behind the code).
console.info(`[ShuyoNote] bootstrap v${version}`);

/** 可编辑 / 可选文字的区域：原生菜单在这些地方**有用** ✓（复制、粘贴、拼写检查、查词）⇒ 一律放行 ✓。 */
const SELECTABLE_TEXT =
  'input, textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';

// ⭐ **2026-10-08（owner 截图实测）**：**桌面应用不该露出浏览器/WebView 的原生右键菜单** ✗ ——
//   现象＝我们自己那份菜单出来了 ✓，而 WebView 的「返回／刷新／另存为／打印／更多工具／检查」**也一起出来** ✓。
//   来由：为了让"窗口未激活时第一次右键就能开菜单"（owner 另一条：「要点两下才出来」✗），
//   各行的右键改成在 `mousedown`（button 2）就开菜单 ✓ ⇒ 那一击里 `contextmenu` 的 `preventDefault`
//   不再可靠地跑在原生菜单之前 ✗ ⇒ 原生菜单漏了出来 ✓。
//   ⇒ 修法＝**一处全局守卫** ✓（capture 阶段拦 `contextmenu` ✓），**输入框里放行** ✓
//   （不然文本框里复制/粘贴/拼写检查的原生菜单也没了 ✗）。⚠️ 只拦默认行为、不阻止传播 ✗：
//   我们自己那些行的 `contextmenu` 处理照旧要能跑（它们负责开菜单 ✓）。
{
  // ⭐ **2026-10-08（owner 第二次订正）**：「**系统的右键菜单不能完全关掉，其他地方还有用**」✓
  //   ⇒ 上一版是"**除了输入框全拦**" ✗ —— 太宽了 ✓（它把整个应用的原生菜单都拿掉了 ✓）。
  //   本版改成**白名单制**：**默认放行** ✓，只在我们**自己画菜单的那些元素**上拦 ✓。
  //   名单＝我们真正挂了 onContextMenu／自绘菜单的地方 ✓（侧栏行与它自己的菜单、文件视图的行/卡与它的菜单 ✓）。
  const OUR_MENU_SUBJECTS = [
    ".tree-row", // 侧栏：页面行 / 文件行（右键菜单 ✓）
    ".tree-node-menu", // 我们自己那份菜单本体（在它上面右键也不该出原生 ✓）
    ".fm-ctx", // 文件视图自己的右键菜单 ✓
    ".fm-ctx-title",
    ".fm-ctx-list",
    ".fm-ctx-item",
    ".fm-name", // 文件名（我们把右键挂在它上面 ✓）
    ".fm-row", // 文件视图：列表行 ✓
    ".fm-row-selected",
    ".fm-card", // 文件视图：网格卡片 ✓
    ".fm-grid",
    ".fm-grid-checkwrap",
  ].join(", ");
  document.addEventListener(
    "contextmenu",
    (e) => {
      const n = e.target as HTMLElement | null;
      if (!n || typeof n.closest !== "function") return; // 认不出来 ⇒ **放行** ✓（不猜 ✓）
      if (n.closest(SELECTABLE_TEXT)) return; // 可编辑/可选文字 ⇒ **放行** ✓（复制 / 粘贴 / 拼写检查）
      if (n.closest(OUR_MENU_SUBJECTS)) e.preventDefault(); // 我们自己有菜单的地方 ⇒ **拦** ✓
      // ⭐ 其余一律**放行** ✓ —— 这正是 owner 说的「其他地方还有用」✓
    },
    true // capture：比任何冒泡处理都早 ✓（React 的合成事件挂在 #root 上 ✓）
  );
}

// Surface uncaught runtime errors for diagnosis (production-safe: console only).
window.addEventListener("error", (e) => {
  console.error("[ShuyoNote]", e.error || e.message);
});
window.addEventListener("unhandledrejection", (e) => {
  console.error("[ShuyoNote] unhandled rejection:", e.reason);
});

// Register the offline Service Worker in production builds only. In dev it would
// fight the Vite dev server's module/HMR caching, so we gate it on PROD. We also
// skip it on localhost (the `pnpm preview` / dev host) AND inside the Tauri
// desktop app: there the SW caches an app shell + hashed assets that go stale
// across rebuilds/updates, showing an old version and "Failed to load resource"
// errors after each update. A real production WEB domain keeps the offline PWA;
// localhost & desktop stay cache-fresh.
//
// NOTE: the desktop WebView2 origin is `tauri.localhost` (NOT `localhost`), so a
// naive `hostname === "localhost"` check would miss it and register a SW on
// desktop — the very cause of "must hard-refresh after update". We therefore
// also treat any Tauri environment (`__TAURI_INTERNALS__`) as a no-SW host.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const host = window.location.hostname;
  const isTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
  const isLocalhost = host === "localhost" || host === "127.0.0.1" || host === "tauri.localhost";
  if (isLocalhost || isTauri) {
    // A previous build may have registered a SW here; it still controls this
    // page and serves a stale cached shell + old hashed assets. Unregister it,
    // clear the caches, and reload once so the user lands on the fresh bundle.
    window.addEventListener("load", () => {
      (async () => {
        const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
        const hadSw = regs.length > 0 || !!navigator.serviceWorker.controller;
        await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
        if (window.caches?.keys) {
          const keys = await window.caches.keys().catch(() => []);
          await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
        }
        if (hadSw && !window.location.search.includes("swreload")) {
          const u = new URL(window.location.href);
          u.searchParams.set("swreload", "1");
          window.location.replace(u.toString());
        }
      })();
    });
  } else {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .catch((e) => console.error("[ShuyoNote] SW register failed", e));
    });
  }
}

// Fade out and remove the static splash screen once the app has mounted, so the
// initial white/blank window is replaced by a branded animation. The splash is a
// sibling of #root in index.html and renders before the JS bundle loads; here we
// only hide it after React has committed the first paint.
//
// Robustness: rely on `DOMContentLoaded` (fires as soon as the doc is parsed,
// without waiting for every sub-resource) plus a hard timeout, so the splash can
// never stay forever even if the browser `window.load` is blocked by a pending
// resource or a stale cache. On a fatal module error we also force-hide it.
// ⭐ 2026-10-14 阶段 3（R204 走乙）：**启动页那格版号运行时填** ✓ ——
//    ⛔ 不引入第二份事实源 ✗：来源就是 `links.ts` 的 `APP_VERSION` ✓（与关于屏／设置页同一个 ✓）。
//    ⚠️ 必须在摘掉 splash **之前**填 —— 之后再写就没人看得见了 ✓。
{
  const sv = document.querySelector(".splash-version");
  if (sv) sv.textContent = `版本 ${APP_VERSION}`;
}

function hideSplash() {
  const el = document.getElementById("app-splash");
  if (!el || el.classList.contains("is-hide")) return;
  // Wait one frame so the freshly-rendered app is visible before we fade out.
  requestAnimationFrame(() => el.classList.add("is-hide"));
  // Remove the node after the CSS transition finishes.
  window.setTimeout(() => el.remove(), 500);
}

// DOMContentLoaded is more dependable than window.load for showing the app (it
// doesn't wait for all assets, so it can't be blocked by a hung resource).
document.addEventListener("DOMContentLoaded", () => {
  window.setTimeout(hideSplash, 60);
});
// Safety net: always hide after a short timeout, even if load events never fire.
window.setTimeout(hideSplash, 1500);

// On a resource / module / runtime failure, surface the real error ON the splash
// so the user can screenshot the diagnostic without DevTools. This distinguishes
// "a hashed asset 404'd (stale shell)" from "the bundle threw at startup".
function showStartupError(label: string, detail: unknown) {
  const el = document.getElementById("app-splash");
  if (!el) return;
  el.classList.add("is-hide");
  requestAnimationFrame(() => {
    // Rebuild a small diagnostic panel in place of the splash.
    el.classList.remove("is-hide");
    el.innerHTML =
      '<div style="max-width:560px;margin:24px;padding:20px 22px;border-radius:12px;background:#1c2340;border:1px solid rgba(255,255,255,.18);text-align:left;font-family:Segoe UI,system-ui,sans-serif;color:#fff">' +
      `<div style="font-weight:700;margin-bottom:10px;color:#ffb3b3">启动失败：${escapeHtml(label)}</div>` +
      `<div style="font-size:12px;line-height:1.6;white-space:pre-wrap;word-break:break-all;color:rgba(255,255,255,.85)">${escapeHtml(String(detail ?? ""))}</div>` +
      '<div style="margin-top:14px;font-size:12px;color:rgba(255,255,255,.6)">请截图此信息反馈；或重装/清缓存后重试。</div>' +
      "</div>";
  });
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Resource load failures (404 of a hashed asset) fire `error` on window with
// the failing resource in `e.target`.
window.addEventListener("error", (e) => {
  const t = e.target as HTMLElement | HTMLScriptElement | HTMLLinkElement;
  const src = (t as HTMLScriptElement)?.src || (t as HTMLLinkElement)?.href;
  const msg = src ? `资源加载失败（可能为缓存/旧版本残留）：${src}` : (e.error?.message ?? e.message ?? String(e.error ?? ""));
  window.setTimeout(() => showStartupError("资源加载失败", msg), 30);
});
window.addEventListener("unhandledrejection", (e) => {
  window.setTimeout(() => showStartupError("运行时错误", e.reason), 30);
});

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {/* 最外层兜底：App 自身（或任何没有自己边界的子树）渲染期抛错时，给的是**能看懂的错误 + 重新加载**，
        而不是一整屏白。1.85.1 的白屏事故就是这么来的——根部原先一处边界都没有。
        浮层级的隔离见 components/PanelBoundary.tsx。 */}
    <ErrorBoundary label="应用" fallback={(error) => <AppCrashScreen error={error} />}>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);


