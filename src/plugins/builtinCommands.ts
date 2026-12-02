import { api } from "../lib/api";
import { isDesktopPlatform } from "../lib/platform";
import { useNotes } from "../store/notes";
import { useViewStore } from "../store/view";

import { usePlugins } from "../store/plugins";
import { useTemplates } from "../store/templates";
import { useAiStore } from "../store/ai";
import { useRightPanel } from "../store/rightPanel";
import { useActivity } from "../store/activity";
import { useEditorStore } from "../store/editor";
import { openGuide, guideText } from "../lib/guide";
import { buildContentDraft } from "../lib/contentDraft";
import {
  readCurrentPageId,
  readCurrentPageTitle,
  readSelectedDraftBlocks,
} from "../lib/contentDraftFromEditor";
import { useContentDraft } from "../store/contentDraft";
import { buildHelpSite } from "../lib/helpSite";
import { buildWikiExport, type WikiPageInput } from "../lib/wikiExport";
import { usePdfReader } from "../store/pdfReader";
import { useCommunitySave } from "../store/communitySave";
// ⭐ 2026-10-18（C 弹窗）：两个新入口只负责**打开浮层**；勾选项与执行全在同一条链上 ✓
import { useExportDialog } from "../store/exportDialog";
import { exportWorkspaceToMarkdown, exportPageToMarkdown } from "../lib/exportMarkdown";
import {
  exportPageBundleToZip,
  exportWorkspaceBundleToZip,
} from "../lib/exportMarkdownBundle";
import { docJsonOfPage } from "../lib/docContent";
import type { PageMeta } from "../types";

// **内置命令组**——不是插件。
//
// 这里注册的是应用自身的功能在命令面板（Ctrl+K）里的分组入口（统计/导出/数据库/
// 模板/插件/AI/设置/帮助/PDF/视图）。它们与「磁盘插件」是两套东西：
//   · 内置命令组：编译进应用、跑在渲染进程、与应用同权限、装不了也卸不掉；
//   · 磁盘插件：manifest + main.js、跑在受限沙箱里、有权限模型、可装可卸。
// 二者共用命令面板与「命令」这个词，但生命周期/信任级别/持久化都不同——历史上
// 正是这个命名混淆导致插件面板误把内置分组当成可开关插件展示（见 CHANGELOG）。
// 所以：本文件与相关类型一律叫 Builtin*，「插件」一词专指磁盘插件。

export interface CommandContext {
  pages: PageMeta[];
  currentId: string | null;
}

export interface BuiltinCommand {
  id: string;
  title: string;
  description?: string;
  /** Close the command palette after running (e.g. view switches). */
  closeOnRun?: boolean;
  /** Optional gate: return false to hide this command (e.g. AI disabled). */
  when?: () => boolean;
  run: (ctx: CommandContext) => Promise<string> | string;
}

export interface BuiltinCommandGroup {
  id: string;
  name: string;
  commands: BuiltinCommand[];
}

const registry: BuiltinCommandGroup[] = [];

export function registerCommandGroup(group: BuiltinCommandGroup) {
  registry.push(group);
}

/**
 * 命令面板要展示的全部内置命令（按 `when` 过滤）。
 *
 * 说明：这里曾经有一套「内置插件启停」机制（`usePluginState` / `togglePlugin` /
 * `getEnabledPlugins` / `usePluginRevision`）。面板改成管理真正的磁盘插件后它就没有
 * 调用方了，属于死代码，已删除——留着只会让人以为内置分组可以像插件一样装/卸。
 */
export function getBuiltinCommands(): BuiltinCommand[] {
  return registry.flatMap((g) => g.commands).filter((c) => c.when?.() ?? true);
}

// ---- 内置命令组 ----

registerCommandGroup({
  id: "draft",
  name: "内容草稿",
  commands: [
    {
      // ⭐ 2026-12-02（运营 C 项「知识 → 内容草稿」的半步，owner 拍「模板版」）：
      //   选中若干块 ⇒ 生成"标题 ＋ 三条要点（每条带 `b:<块id>` 回链）＋ 口播稿" ⇒ 预览/复制/存 .md。
      //   ⛔ 不调模型、不写回笔记本体；视频/配音留在 MCP 外部（用户自己的工具调）。
      id: "draft.from-selection",
      title: "把选中的块整理成草稿",
      description: "多选模式里选中几块 ⇒ 生成「标题＋三条要点＋口播稿」，每条要点带回链（可复制/存 .md）",
      run: async () => {
        const blocks = readSelectedDraftBlocks();
        if (blocks.length === 0) {
          return "还没选中块：先按工具条上的「多选模式」，点选 2–5 块，再执行这一条";
        }
        const draft = buildContentDraft({
          pageTitle: readCurrentPageTitle(),
          pageId: readCurrentPageId(),
          blocks,
          maxPoints: 3,
        });
        useContentDraft.getState().show(draft);
        return `已生成草稿：${draft.points.length} 条要点（选中 ${blocks.length} 块）`;
      },
    },
  ],
});

registerCommandGroup({
  id: "stats",
  name: "统计",
  commands: [
    {
      id: "stats.word-count",
      title: "统计当前页字数",
      description: "统计当前打开页面的字符数",
      run: async (ctx) => {
        if (!ctx.currentId) return "未打开页面";
        const page = await api.getPage(ctx.currentId);
        return `「${page.title || "未命名"}」共 ${page.content_text.length} 个字符`;
      },
    },
    {
      id: "stats.page-count",
      title: "统计页面总数",
      description: "统计全部页面数量",
      run: (ctx) => `共 ${ctx.pages.length} 个页面`,
    },
  ],
});

registerCommandGroup({
  id: "export",
  name: "导出",
  commands: [
    // ⭐ 2026-10-18（C 弹窗）：先给**两个统一入口** —— 点开同一个对话框（预估 ＋ 三个勾选项），
    //   执行在 `lib/exportMarkdownDialog.ts` ✓。
    //   ⛔ 下面四条旧命令**一条不删** ✗ —— owner 真机验过新入口再收（不做"先删后补" ✓）。
    {
      id: "export.entry-page",
      title: "导出当前页…",
      description: "打开导出对话框：附件 zip ／ 元数据 YAML ／ 纯 .md 平铺，先给预估（新入口）",
      closeOnRun: true,
      run: (ctx) => {
        if (!ctx.currentId) return "未打开页面";
        useExportDialog.getState().openFor("page", ctx.currentId);
        return "已打开导出对话框";
      },
    },
    {
      id: "export.entry-space",
      title: "导出本空间…",
      description: "打开导出对话框（本空间的页 ＋ 全部附件）：选项与预估同上（新入口）",
      closeOnRun: true,
      run: () => {
        useExportDialog.getState().openFor("space");
        return "已打开导出对话框";
      },
    },
    {
      id: "export.current-json",
      title: "导出当前页 JSON",
      description: "复制当前页面的完整 JSON 到剪贴板",
      run: async (ctx) => {
        if (!ctx.currentId) return "未打开页面";
        const page = await api.getPage(ctx.currentId);
        await navigator.clipboard.writeText(JSON.stringify(page, null, 2));
        return "已复制当前页 JSON 到剪贴板";
      },
    },
    {
      id: "export.current-markdown",
      title: "导出当前页为 .md 单文件（不含附件）",
      description: "把当前这一页存成 .md 文件（自选存到哪）",
      // ⭐ 2026-10-15（owner：「添加一个直接导出 Markdown 文件的功能」）：
      //   命令面板这一格与编辑器工具栏那格**调同一个** `exportPageToMarkdown` ✓ ——
      //   ⛔ 不在命令里另写一份转换 ✗（列块展开只在 `lib/exportMarkdown.ts` 那一份里）。
      closeOnRun: true,
      run: async (ctx) => {
        // ⚠️ 用 `ctx.currentId`（这次命令**是对着哪一页**发起的 ✓），不是"现在打开的那一页"——
        //    后者会在后台开着的窗口上导出别人（`PluginMenuItems.tsx` 那条注释记的就是这个坑）。
        if (!ctx.currentId) return "未打开页面";
        const page = await api.getPage(ctx.currentId);
        // 正文经 `docContent.ts` 那一层取 ✓（⛔ 不在这里写那个存储列名 ✗ —— 门禁只减不增）
        return exportPageToMarkdown({ id: page.id, title: page.title, docJson: docJsonOfPage(page) });
      },
    },
    {
      id: "export.workspace-markdown",
      title: "导出本空间为多个 .md 文件（平铺，不含附件）",
      description: "把本工作空间所有页面导出为 .md 文件到所选目录",
      closeOnRun: true,
      run: () => exportWorkspaceToMarkdown(),
    },
    {
      id: "export.current-markdown-zip",
      title: "导出当前页为 .md ＋ 附件（打包 zip）",
      description: "把这一页的 .md 与它引用的附件打成一个 zip；正文里的 attachment://<hash> 换成 assets/ 相对路径",
      // ⭐ V1.1：与上面那格**并存** —— 纯 .md 那条路不碰附件、也不改引用（判据在
      //   `exportMarkdown.test.ts` 里钉着）。这一格只多"打包 ＋ 重写路径"，转换仍是同一份 ✓。
      closeOnRun: true,
      run: async (ctx) => {
        if (!ctx.currentId) return "未打开页面";
        const page = await api.getPage(ctx.currentId);
        return exportPageBundleToZip({ id: page.id, title: page.title, docJson: docJsonOfPage(page) });
      },
    },
    {
      id: "export.workspace-markdown-zip",
      title: "导出本空间为 .md ＋ 附件（打包 zip）",
      description: "全部页面 ＋ 它们引用的附件打成一个 zip（同 hash 只放一份，引用换成 assets/ 相对路径）",
      closeOnRun: true,
      run: () => exportWorkspaceBundleToZip(),
    },
    {
      id: "export.workspace-wiki",
      title: "导出当前空间为 wiki",
      description: "把当前空间导出为可独立浏览的静态 HTML wiki（双链/反链/索引页）",
      // ⚠️ **2026-10-05 更新**：这条命令原来**只在 web 平台出现**（Rust 侧没有 `export_wiki`，
      // 桌面端点下去只会得到 "command export_wiki not found"）。现在 Rust 侧已经补上
      // （`src-tauri/src/wiki_export.rs` 的 `wiki_export_pages` + `export_wiki`）⇒ 两侧都能用。
      // ⚠️ 渲染仍然**只有 TS 一份**（`buildWikiExport`）：Rust 只查库与打包，免得两套实现漂移。
      closeOnRun: true,
      run: async () => {
        const rows = await api.wikiExportPages();
        const pages: WikiPageInput[] = rows;
        const wiki = buildWikiExport(pages, { space: "" });
        const result = await api.exportWiki(
          "wiki-export.zip",
          wiki.files.map((f) => ({ name: f.name, content: f.content })),
        );
        return `已导出 ${result.pages} 个页面（${result.files} 个文件）为 wiki：${result.path}`;
      },
    },
  ],
});

registerCommandGroup({
  id: "database",
  name: "数据库",
  commands: [
    {
      id: "database.create",
      title: "新建数据库",
      description: "创建一个数据库表格视图页面",
      closeOnRun: true,
      run: async () => {
        await useNotes.getState().createDatabase(null);
        return "已创建数据库";
      },
    },
  ],
});

registerCommandGroup({
  id: "template",
  name: "模板",
  commands: [
    {
      id: "template.save-current",
      title: "保存当前页为模板",
      description: "把当前页面结构保存到「我的模板」",
      run: async (ctx) => {
        if (!ctx.currentId) return "未打开页面";
        const page = await api.getPage(ctx.currentId);
        if (!page || (page.kind !== "page" && page.kind !== "database")) {
          return "当前不是可保存为模板的页面";
        }
        const ok = await useTemplates
          .getState()
          .saveAs({
            name: page.title || "未命名",
            content_json: page.content_json,
            content_text: page.content_text,
            cover: page.cover,
            icon: page.icon,
            kind: page.kind === "database" ? "database" : "page",
            // 数据库模板：列定义(database_json)。此处若无可先存 {}；EditorToolbar 会补全。
            database_json: page.kind === "database" ? await (async () => {
              try {
                const q = await api.queryDatabase(page.id);
                return JSON.stringify({ columns: (q?.columns ?? []).map((c) => ({ name: c.name, type: c.attr_type, options: c.options ?? [] })) });
              } catch { return "{}"; }
            })() : "{}",
          });
        return ok ? `已保存为模板「${page.title || "未命名"}」` : "保存失败";
      },
    },
  ],
});

registerCommandGroup({
  id: "plugin",
  name: "插件",
  commands: [
    {
      id: "plugin.manage",
      title: "管理插件",
      description: "打开插件管理面板（安装/启停/卸载）",
      closeOnRun: true,
      run: () => {
        usePlugins.getState().setManagerOpen(true);
        return "已打开插件管理";
      },
    },
  ],
});

registerCommandGroup({
  id: "ai",
  name: "AI 助手",
  commands: [
    {
      id: "ai.open",
      title: "AI 助手",
      description: "打开 AI 助手面板",
      closeOnRun: true,
      when: () => useAiStore.getState().config.enabled,
      run: () => {
        useRightPanel.getState().openAi(true);
        return "已打开 AI 助手";
      },
    },
    {
      // ⚠️ **2026-10-05 加**（owner：「我要能用的 LLM Wiki」）：
      // 库地图此前**只**藏在 AI 设置面板里，而且要先手动点「检查索引覆盖」才算 ——
      // 命令面板里搜不到它（那条 `export.workspace-wiki` 是**静态导出**，不是这个）。
      // ⭐ 这一条把入口挪到显眼处：Ctrl+K 搜「库地图 / wiki / 知识地图」都能找到。
      // ⚠️ 只**打开面板**、不自动跑扫描 —— 全库扫描是 O(页面数) 的调用，
      // 需求 §4 明确不要「全库定时重跑」，所以这一步留给用户点。
      id: "ai.libraryMap",
      title: "库地图（LLM Wiki）",
      description: "AI 面板里的库地图：主题分区 + 来源回链 + 覆盖率（只读派生，可重算）",
      closeOnRun: true,
      when: () => useAiStore.getState().config.enabled,
      run: () => {
        useEditorStore.getState().openSettings("ai");
        return "已打开 AI 设置 —— 点「检查索引覆盖」就会算出库地图";
      },
    },
  ],
});

registerCommandGroup({
  id: "settings",
  name: "设置",
  commands: [
    {
      id: "settings.open",
      title: "打开设置",
      description: "外观 / 插件 / 安全（空间隐私）/ AI / 关于",
      closeOnRun: true,
      run: () => {
        useEditorStore.getState().openSettings();
        return "已打开设置";
      },
    },
    {
      // ⭐ 2026-10-08 第 4 招（owner 拍板 ✓）：给「外部 AI 接入（MCP）」补一条命令面板入口 ✓。
      //   事实核对：面板里**已经有**「管理插件」（`plugin.manage` ✓）与「AI 助手」（⇒ `openSettings("ai")` ✓）
      //   ⇒ 本招真正缺的只有 MCP 这一条 ✗（Ctrl+K 搜不到 ⇒ 用户以为没这功能 ✓）。
      //   ⚠️ **Web 版必须拦住** ✗：那一格在 Web 版**整个不出现**（`SettingsDialog.tsx` 按
      //      `isDesktopPlatform()` 过滤 ✓）⇒ 直接 `openSettings("mcp")` 会把用户丢进**空白页** ✗
      //      （与"浮层不登记 ⇒ 安卓返回键退出应用"同族：⛔ 都不许开出死路 ✓）。
      id: "settings.mcp",
      title: "外部 AI 接入（MCP）",
      description: "谁能连我的库：本机通道默认关闭、只绑回环",
      closeOnRun: true,
      run: () => {
        if (!isDesktopPlatform()) {
          return "Web 版没有本机通道，这一项只在桌面版可用";
        }
        useEditorStore.getState().openSettings("mcp");
        return "已打开「外部 AI 接入」";
      },
    },
    {
      id: "settings.security",
      title: "加密与安全设置",
      // ★ owner 第三轮拍板（2026-09-24）：那一页不再有"开启/关闭端到端加密"（应用级）——
      //   加密**按空间**（每个空间各加各的密），那一页是"空间隐私 ＋ 会话锁定"。
      description: "按空间开启/关闭加密、锁定与解锁",
      closeOnRun: true,
      run: () => {
        useEditorStore.getState().openSettings("security");
        return "已打开安全设置";
      },
    },
    {
      // 锁定是高频动作（等同锁屏），值得一个不用翻面板的入口。
      id: "settings.lock",
      title: "锁定笔记（加密）",
      description: "立即锁定会话；下次打开或同步前需输入口令",
      closeOnRun: true,
      run: async () => {
        try {
          const st = await api.encryptionStatus();
          if (!st.enabled) {
            useEditorStore.getState().openSettings("security");
            return "本机还没有加密空间，已打开安全设置（加密是按空间做的）";
          }
          if (st.locked) return "已经处于锁定状态";
          await api.lockEncryption();
          return "已锁定（下次同步前需解锁）";
        } catch (e) {
          return `锁定失败：${e}`;
        }
      },
    },
  ],
});

registerCommandGroup({
  id: "help",
  name: "帮助",
  commands: [
    {
      id: "help.shortcuts",
      title: "快捷键",
      description: "查看全部键盘快捷键（Ctrl+/ 或 ?）",
      closeOnRun: true,
      run: () => {
        useEditorStore.getState().openShortcuts();
        return "已打开快捷键";
      },
    },
    {
      id: "help.open-guide",
      title: "打开使用指南",
      description: "打开/新建「使用指南」帮助页",
      closeOnRun: true,
      run: () => {
        void openGuide();
        return "正在打开使用指南";
      },
    },
    {
      id: "help.about",
      title: "关于",
      description: "版本、许可与项目网站（开源与反馈）",
      closeOnRun: true,
      run: () => {
        useEditorStore.getState().openAbout();
        return "已打开关于";
      },
    },
    {
      id: "help.export-site",
      title: "导出帮助站点",
      description: "把「使用指南」导出为可托管的静态 HTML 帮助站（zip）",
      closeOnRun: true,
      run: async () => {
        const { files } = buildHelpSite(guideText());
        const { zipSync, strToU8 } = await import("fflate");
        const zi: Record<string, Uint8Array> = {};
        for (const f of files) zi[f.name] = strToU8(f.content);
        const blob = new Blob([zipSync(zi)], { type: "application/zip" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "shuyonote-help-site.zip";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        return `已导出帮助站点（${files.length} 个文件：index.html + 指南页）`;
      },
    },
  ],
});

registerCommandGroup({
  id: "pdf",
  name: "PDF 批注",
  commands: [
    {
      id: "pdf.open-annotations",
      title: "打开最近批注的 PDF",
      description: "打开最近做过批注的 PDF（回到对应页）",
      closeOnRun: true,
      run: async () => {
        const rows = await api.listAllPdfAnnotations();
        if (!rows || rows.length === 0) return "暂无批注";
        const r = rows[0];
        usePdfReader.getState().openPdf(r.attachment_id, "", r.page_index);
        return "已打开最近批注的 PDF";
      },
    },
    {
      id: "pdf.open-files",
      title: "打开 PDF 文件",
      description: "打开最近添加/导入的一个 PDF 附件",
      closeOnRun: true,
      run: async () => {
        const files = await api.listAllPdfAttachments().catch(() => []);
        if (!files || files.length === 0) return "暂无 PDF 附件";
        const f = files[0];
        usePdfReader.getState().openPdf(f.id, f.name || "");
        return `已打开「${f.name || "PDF"}」`;
      },
    },
  ],
});

registerCommandGroup({
  id: "view",
  name: "视图",
  commands: [
    {
      // 侧栏收起后只剩左侧竖条可以点开，触屏上尤其不好发现；命令面板给一条
      // 明路，也顺带让 Ctrl+B 这个组合在面板里可查。
      id: "view.toggle-sidebar",
      title: "切换侧栏",
      description: "展开 / 收起左侧侧栏（Ctrl+B / ⌘B）",
      closeOnRun: true,
      run: () => {
        useActivity.getState().toggleSidebar();
        return useActivity.getState().sidebarOpen ? "已展开侧栏" : "已收起侧栏";
      },
    },
    {
      id: "view.graph",
      title: "打开关系图",
      description: "切换到关系图视图",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("graph");
        return "已切换到关系图";
      },
    },
    {
      id: "view.board",
      title: "打开看板",
      description: "切换到看板视图",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("board");
        return "已切换到看板";
      },
    },
    // ⚠️ **2026-10-04 补**（owner：「如何让模板中心、知识地图、时间线、关系图、看板、文件夹、页面随时能切换？」）
    //   ⭐ 真因不是"入口不够" ✗ —— 活动栏里 7 个入口都有 ✓；⭐ 缺的是**"随时"** ✗：
    //   窄屏时活动栏是**抽屉**（⭐ 要先开抽屉才看得见 ✓）／ ⭐ 全屏视图里竖条还可能被盖住 ✓。
    //   ⇒ ⭐ 命令面板是**最"随时"**的那条路 ✓（⭐ `Ctrl+K` 一按就能切 ✓）——
    //   而它此前**只有 关系图／看板 两条** ✗ ⇒ ⭐ 另外 5 个切不到 ✓ ⇒ ⭐ 这一批把 7 个补齐 ✓。
    //   ⚠️ 顺序刻意与活动栏的 `ITEMS` 一致（⭐ notes → files → board → graph → timeline → map ✓）
    //   ⭐ **2026-10-08 更新**：竖条上**「系统看板」那颗一级入口已按 owner 要求去掉** ✓
    //   ⇒ 现在竖条是 **6 颗**，而看板**只能从命令面板打开**（`view.board`，就是下面这一条 ✓）——
    //   ⇒ ⭐ 这一条从此不只是"更随时的那条路"，它是**唯一入口**了 ⇒ ⛔ 更不许删 ✗。
    //      ＋ ⭐ 模板中心跟在最后 ✓ ⇒ ⭐ 面板里读起来就是竖条从上到下那一路 ✓。
    {
      id: "view.notes",
      title: "打开页面",
      description: "切换到页面视图（笔记正文）",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("notes");
        return "已切换到页面";
      },
    },
    {
      id: "view.files",
      title: "打开文件夹",
      description: "切换到文件视图",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("files");
        return "已切换到文件夹";
      },
    },
    {
      id: "view.timeline",
      title: "打开时间线",
      description: "切换到时间线视图",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("timeline");
        return "已切换到时间线";
      },
    },
    {
      id: "view.map",
      title: "打开知识地图",
      description: "切换到知识地图视图（按标签聚类）",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("map");
        return "已切换到知识地图";
      },
    },
    {
      // ⚠️ **2026-10-04**：模板中心已并进 `view` ✓（`AppView` 加了 `"templates"` ✓，
      //   ⭐ 那个光杆布尔 `store/templateCenter` 已删 ✓）⇒ ⭐ 这条现在与上面 6 条**完全同形** ✓。
      id: "view.templates",
      title: "打开模板中心",
      description: "打开模板画廊（新建页面时可套用）",
      closeOnRun: true,
      run: () => {
        useViewStore.getState().setView("templates");
        return "已打开模板中心";
      },
    },
  ],
});

// 「社区」——把外面的东西拿进来。目前只有一条：从社区链接存一篇笔记。
//
// 为什么先做成命令面板里的一条：深链要等操作系统把链接交进来（Windows 侧在做），
// 而"粘贴一条链接 → 预览 → 存进笔记"这条路**今天就能走完整条**，
// 并且把解析、抓取、预览、确认、幂等、落库六个环节全部串起来练一遍。
// 等深链接好，只要把同一个对话框从"粘贴"改成"被唤起时带上链接"即可。
registerCommandGroup({
  id: "community",
  name: "社区",
  commands: [
    {
      id: "community.save-post",
      title: "从社区链接存一篇笔记",
      description: "粘贴社区帖子链接（或 shuyonote://save?url=…），先预览再存进笔记",
      run: () => {
        useCommunitySave.getState().openDialog();
        return "已打开「从社区链接存一篇笔记」";
      },
    },
  ],
});
