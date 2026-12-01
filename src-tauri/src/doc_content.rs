//! 「文档内容」那一层：**read / write / merge / derive**（阶段 0「接口收口」）。
//!
//! 上位文档：`docs/plans/2026-09-18-doc-content-layer-inventory.md`（API 草案在它 §3、边界规则在 §4）。
//!
//! **要做的事**：让 `content_json` / `content_text` 的直接访问**只经这一层**，
//! 将来换 CRDT（或做块级 LWW）时**只改这个文件**，调用方一行不改。
//!
//! ## v1 的纪律：**纯搬运，行为完全不变**
//!
//! 本文件里的 SQL 与分支顺序是从原处**逐字搬过来**的（`commands::save_page`、
//! `blocks::resolve_block` / `blocks::get_page_blocks`、`sync::apply_upsert`），
//! 只把"散落的直接访问"换成"一次调用"。
//! ⇒ **任何行为改动都必须另开一次提交**，并在提交信息里写清它是"顺手修的 bug"还是"收口的一部分"；
//! 混在一起之后，一旦回归就再也分不出是谁带来的。
//!
//! ## 门禁
//!
//! `scripts/check-doc-content-access.mjs` 把本文件列在豁免名单（`LAYER_FILES`）里：
//! 它是**允许**直接访问那两个字段的地方，其它文件的计数**只许减不许增**。
//! ⇒ 每搬进来一处，别处的白名单就**单调下降**一格。
//!
//! ## 还没搬的（诚实清单，别以为收口做完了）
//!
//! - **远端写路径**：`sync::apply_upsert` 的 `INSERT … ON CONFLICT` 仍写在 `sync.rs`
//!   （它要 `PageDetail` 的 11 个字段，值得单独一次提交；本轮只把它的**判定**搬了进来）；
//! - **`fetch_page` 的整行 SELECT**：它要 `cover/icon/kind/…`，属于"页面元数据"而不是"内容"，
//!   等元数据那一层有着落再说；
//! - **SQL 层的内联子查询**（如 `blocks::list_block_backlinks` 的 `(SELECT content_json …)`）：
//!   要在 SQL 里改，不是加一层函数能收的。

use rusqlite::{params, Connection, OptionalExtension};

/// `pages.get` 返回载荷里**正文那一格**的键名（对外契约见 `docs/plugin-api.md`：
/// `{id, title, content_text, kind, chars_total, offset, limit, rev?}`）。
///
/// 为什么这个字符串归这一层：它与落盘列名**逐字相同**，而 `check-doc-content-access`
/// 数的是**标识符** —— 落盘形态的名字只该出现在「那一层」里（同
/// `commands.rs::create_node` 那两条形参故意不叫 `content_json` / `content_text` 的理由）。
/// 能力层（`plugins.rs`）从这个常量**取名**，不再自己写一遍 ⇒
/// 将来落盘形态或契约名要变，只改这一处（其余调用方一行不改）。
pub const PAGE_TEXT_KEY: &str = "content_text";

/// ⭐ **这一笔远端材料是从哪来的** —— 由**调用方显式说**，⛔ 不许靠"有没有某个键"去猜。
///
/// - `Server`：**服务器同步**（`sync::do_pull` ⇒ 同一账号/空间那条路）
/// - `Peer`：**设备直连**（网格；`mesh::absorb_peer_batch` ⇒ 两台设备之间那条路）
///
/// ⚠️ **第一轮（task-25）只穿参、⛔ 不改行为**：两支**逐字走同一条老路** ⇒ 全量判据应当一个不红。
/// ⭐ **按名融合只该发生在 `Peer` 那条路上**（⛔ 不含服务器同步）——
/// 口径与理由见 `docs/specs/2026-10-09-multidevice-merge-semantics.md` §2「作用范围」；
/// 那一步是**第二轮**（它会把范围写进共用入口 ⇒ 上一次那样做实测 `752 passed / 22 failed`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Ingest {
    /// 服务器同步那条路。
    Server,
    /// 设备直连（网格）那条路。
    Peer,
}

/// 一页的**内容** —— 那一层的单位。
///
/// 为什么带 `title`：现有三个读调用方（`resolve_block` / `get_page_blocks` / `save_page` 的现状回读）
/// 都需要它，而它和内容在**同一行**；拆成两次查询会多一次 I/O，也多一个"读到两代数据"的窗口。
pub struct DocContent {
    pub title: String,
    pub json: String,
    pub text: String,
}

/// **唯一读出口**。页面不存在或已软删 ⇒ `Ok(None)`（**不**在这里报错：是"没有"还是"出错"由调用方决定）。
/// ⭐ v3-A1：按内容片段找**活页**（附件引用扫描用；唯一合法入口）。
/// 返回 (page_id, title)；正文读取走本层 `read`，⛔ 调用方不要直接摸存储键名。
pub(crate) fn pages_referencing_attachment(
    c: &rusqlite::Connection,
    needle: &str,
) -> Result<Vec<(String, String)>, String> {
    let ids: Vec<String> = c
        .prepare("SELECT id FROM pages WHERE deleted_at IS NULL")
        .map_err(|e| e.to_string())?
        .query_map([], |r| r.get::<_, String>(0))
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();
    let mut hits = Vec::new();
    for id in ids {
        if let Some(doc) = read(c, &id)? {
            if doc.json.contains(needle) {
                hits.push((id, doc.title));
            }
        }
    }
    Ok(hits)
}

pub fn read(c: &Connection, page_id: &str) -> Result<Option<DocContent>, String> {
    c.query_row(
        "SELECT title, content_json, content_text FROM pages WHERE id = ?1 AND deleted_at IS NULL",
        params![page_id],
        |row| {
            Ok(DocContent {
                title: row.get(0)?,
                json: row.get(1)?,
                text: row.get(2)?,
            })
        },
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 一页内容 ＋ 读面要的两个**标量**（`kind` / `updated_at`）—— 一次查询出来。
///
/// 为什么读面非得走这一层而不是自己再拼一条 SQL：落盘两列的直接访问**只减不增**
/// （门禁 `check-doc-content-access` 按文件计数），读面的 `rev` 又**必须**让
/// 「更新时间」与「正文指纹」来自**同一行**（分两次查就有读到两代数据的窗口 ⇒ 令牌是假的）。
///
/// 为什么另立一个结构而不往 [`DocContent`] 里加字段：`DocContent` 是写路径的单位
/// （`write` 只吃 title/json/text），给它加两个只有读面用的标量，会让**所有**构造点
/// 都跟着改（同步/合并/测试夹具十几处）；读面自己的标量放读面自己的结构里。
pub struct DocContentWithMeta {
    pub content: DocContent,
    pub kind: String,
    pub updated_at: i64,
}

/// 读面的**唯一读出口**：页面不存在或已软删 ⇒ `Ok(None)`（与 [`read`] 同一支）。
pub fn read_with_meta(c: &Connection, page_id: &str) -> Result<Option<DocContentWithMeta>, String> {
    c.query_row(
        "SELECT title, content_json, content_text, kind, updated_at
         FROM pages WHERE id = ?1 AND deleted_at IS NULL",
        params![page_id],
        |row| {
            Ok(DocContentWithMeta {
                content: DocContent {
                    title: row.get(0)?,
                    json: row.get(1)?,
                    text: row.get(2)?,
                },
                kind: row.get(3)?,
                updated_at: row.get(4)?,
            })
        },
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 读一版**历史版本**的正文（`title / doc_json / text / created_at`）；版本不存在 ⇒ `Ok(None)`。
///
/// 为什么放在这一层（2026-10-29，B3 顺带收口）：`version.get` 原先在 `plugins.rs` 里直接
/// `SELECT title, content_json, content_text, created_at` —— 那是**第三处**直接摸存储列名的地方，
/// 而 `check-doc-content-access` 的纪律是"只减不增"。历史版本与页面正文是**同一份**文档内容，
/// 换 CRDT 时两者一起变 ⇒ 读出口也只能在这一层。
pub fn version_body(
    c: &Connection,
    page_id: &str,
    version_id: &str,
) -> Result<Option<(String, String, String, i64)>, String> {
    c.query_row(
        "SELECT title, content_json, content_text, created_at
         FROM page_versions WHERE page_id = ?1 AND id = ?2",
        params![page_id, version_id],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
    )
    .optional()
    .map_err(|e| format!("db_error: {e}"))
}

/// **唯一写入口**（本地保存那条路）。
///
/// `dirty = 1` 是**同步契约**的一部分，不是随手写的：`sync::apply_upsert` 的
/// "dirty 优先本地"就靠它保护"本地改了还没推"的内容。搬动时**必须**连它一起搬。
///
/// ⚠️ **版本快照**（`versions::snapshot_before_save`）**不在这里**：它是"版本历史策略"，
/// 不是"内容形态"。换 CRDT 后它的输入会变成 CRDT 快照，但**调用时机仍由 `save_page` 决定**。
///
/// ⚠️ 影响 0 行时**不在这里报错**（与搬运前逐字一致）：那意味着页面在读与写之间被删了，
/// 调用方随后的 `fetch_page` 会报"页面不存在"——同一个结果，不同的报错点，不为它改行为。
pub fn write(c: &Connection, page_id: &str, content: &DocContent, now: i64) -> Result<(), String> {
    c.execute(
        "UPDATE pages SET title = ?1, content_json = ?2, content_text = ?3, updated_at = ?4, dirty = 1 WHERE id = ?5",
        params![content.title, content.json, content.text, now, page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// **正文文本的本地修复**（阶段 1 · "正文待重建"那条边界的收口）。
///
/// 什么时候需要它：合并 / 裁决产物是**服务端或本地拼出来**的，正文文本仍是页级胜方那一份
/// ⇒ 那一页的 FTS 会有一段时间"搜不到刚合并进来的字"，要等下一次保存才重建。
/// 修法（不用第二份派生实现）：**有编辑器的那一侧**（前端）在打开页面时按编辑器语义算一遍，
/// 与库里那份不同就用这个函数写回去 —— **只动正文文本**，① 不动 `content_json`、② **不动 `dirty`**。
///
/// ⚠️ 为什么 `dirty` 必须不动：这次修复不是"用户改了内容"，标脏会把它当成一笔本地编辑推上去
/// （正文文本确实会因此同步给别的设备，但那不是这一层的职责 —— 这里只修本地索引的输入）。
pub fn write_text(c: &Connection, page_id: &str, text: &str) -> Result<(), String> {
    c.execute(
        "UPDATE pages SET content_text = ?1 WHERE id = ?2",
        params![text, page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// **正文文本的本地修复（带判据的那一个）**：拿库里那一份与算出来的比，**不同才写回**
/// （相同 ⇒ 一次写库都没有）。返回**是否修了**。
///
/// ⚠️ 比较放在**这一层**而不是调用方（前端编辑器插件）：那类界面文件读这一列会把收口门禁顶红。
/// ⚠️ **正文文本与 FTS 索引必须一起动**（macOS 2026-09-22）：只改列不改索引 ⇒ 那一页在搜索结果里
/// 仍是旧正文 —— 正是这次修复要消灭的东西，而且更隐蔽（列看着对、搜索不对）。
/// ⚠️ 两条出口都要**清掉"待重建"标记**（B1）：① 真的修了；② 算出来与库里那份**相同**
/// （合并可能并没有改动这一页的正文 ⇒ 它本来就不该留在队列里）。
pub fn refresh_page_text_if_stale(
    c: &Connection,
    page_id: &str,
    derived: &str,
) -> Result<bool, String> {
    let Some(cur) = read(c, page_id)? else {
        return Ok(false);
    };
    if cur.text == derived {
        clear_text_stale(c, page_id)?;
        return Ok(false);
    }
    write_text(c, page_id, derived)?;
    derive_fts(c, page_id, &cur.title, derived)?;
    clear_text_stale(c, page_id)?;
    // ★ AMD 2026-09-22：自动修复**不是用户操作** ⇒ 不许完全静默（"我的库什么时候被改过"要查得到）。
    //   但也不许做成第二个冲突 UI：**不写 `page_conflicts`**（那是"要人裁决"的表，塞进去会让
    //   "未决数量"失去意义），只留一行日志（与 `[sync]` 那几条同一形态）。
    eprintln!("[doc-content] 正文修复：page={page_id}（按编辑器语义重算，索引同步刷新）");
    Ok(true)
}

// =====================================================================================
// 「投影写回」（冲刺 §13.3 第 1 条，2026-09-23 第 49 轮）：**状态 ⇒ 落盘列**的那一步
//
// 背景：桌面的"打开页面"那条路（读 `page_crdt` ＋ 界面侧合并）原先**只写状态**，
// 而 `pages` 那一列（反链、插件、AI、导出读的**投影**）要等**下一次保存**才跟上 ⇒
// 在那之前这一台"看不到刚并进来的字"。Web 侧当场合并那条路**会**写这一列 ⇒ 这里补的是
// "桌面少走的那一步"，语义与 `writeContentProjection` 逐字一致。
// =====================================================================================

/// 把**状态重新序列化**出来的那一份写回落盘列（**只动那一列 ＋ 派生**）。返回**是否真的写了**。
///
/// 三条纪律（与 `mergeRemotePageState` / TS `writeContentProjection` 同一口径）：
///   ① **不是保存**：不动 `dirty`、不盖章、不快照（`page_versions` 一条都不加）——
///      它是**采用/合并**的收尾，不是用户编辑；
///   ② **没变就不写**：内容与库里那份相同 ⇒ **一次写库都不做**（否则是假账，还会白重建一次块图）；
///   ③ **数据库页排除**：那类页的内容 ＝ 列名 ＋ 行 ＋ 规则（在别的表/视图侧）⇒ 拿它当"这一页的内容"
///      写回是**有损**的（与 `mark_text_stale` 同一条理由，实测撞过）。
///
/// ⚠️ 派生分两半（与 Web 侧同一分工）：**块图/反链当场重建**（桌面是**物化表**，Web 是**按需扫列**
/// ⇒ 这一步只有桌面需要）；**正文文本那一半仍然只打「待重建」标记** —— 正文要编辑器语义，
/// 补算器在打开页面时算（`refresh_page_text_if_stale`）。⇒ "依赖正文的引用（`[[标题]]`）"仍可能
/// 滞后到补算器跑完；**块级引用（来自 JSON）当场就对**。
/// ⭐ **2026-11-26**：这份投影里**有没有一个字的正文**（纯函数 ⇒ 判据够得着）。
///
/// 用途：`write_page_projection` 的"空投影不许覆盖非空正文"守卫（见那处的真实现场）。
/// 口径：递归找 `text` 字段，**trim 后非空**就算有；解析不了 ⇒ `false`（拿不准就当"没有"，
/// 配合"库里正文非空才拦"的与门，最坏结果只是不覆盖 —— 不会误删）。
pub fn projection_has_text(json: &str) -> bool {
    fn walk(v: &serde_json::Value) -> bool {
        match v {
            serde_json::Value::Object(m) => {
                if let Some(t) = m.get("text").and_then(serde_json::Value::as_str) {
                    if !t.trim().is_empty() {
                        return true;
                    }
                }
                m.values().any(walk)
            }
            serde_json::Value::Array(a) => a.iter().any(walk),
            _ => false,
        }
    }
    match serde_json::from_str::<serde_json::Value>(json) {
        Ok(v) => walk(&v),
        Err(_) => false,
    }
}

pub fn write_page_projection(c: &Connection, page_id: &str, json: &str) -> Result<bool, String> {
    let row: Option<(String, String, String)> = c
        .query_row(
            "SELECT kind, content_json, content_text FROM pages WHERE id = ?1",
            params![page_id],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
        )
        .optional()
        .map_err(|e| e.to_string())?;
    let Some((kind, cur_json, cur_text)) = row else {
        return Ok(false); // 页面不存在 ⇒ 什么都不做（不是错误）
    };
    if kind == "database" {
        return Ok(false); // ③
    }
    if cur_json == json {
        return Ok(false); // ②
    }
    // ⭐ **2026-11-26（U4 前置抓到的真缺陷）**：**不许用"空投影"覆盖非空正文**。
    //
    // 现场（两台同 dev `743d328c`）：B 先收到"只有标题"的那笔 ⇒ 它的 `page_crdt` 是空 root（89B）；
    // A 之后写入正文（payload 里**带** `crdt_state`，但那要等"打开页面"才由 TS 侧合并）；
    // B **重启 app** ⇒ 用空 CRDT 投影覆盖 `content_json`（243B 空页根），还把它记成自己的一笔 upsert
    // ⇒ 空页成了"最新版本"，还会反推回 A。**正文就这么没了。**
    //
    // 守卫口径（保守，只拦"全空"这一种）：
    //   · 新投影里**一个字的正文都没有**（`projection_has_text` = false） **且**
    //   · 库里的正文列**非空**（`cur_text` trim 后不空）
    //   ⇒ **不写**，置 `text_stale`（让人知道这页待重建），并留一行日志（⛔ 不静默）。
    // ⚠️ 反例（故意放行）：库里正文本来就是空、对端投影也空 ⇒ 照常走（那是正常的清空/新建）。
    if !projection_has_text(json) && !cur_text.trim().is_empty() {
        eprintln!(
            "[projection] ⛔ 拒绝用**空投影**覆盖非空正文：page={page_id} ｜ 库里正文 {} 字符 ｜ 已置 text_stale（等重建/人工确认）",
            cur_text.chars().count()
        );
        mark_text_stale(c, page_id)?;
        return Ok(false);
    }
    c.execute(
        "UPDATE pages SET content_json = ?1 WHERE id = ?2",
        params![json, page_id],
    )
    .map_err(|e| e.to_string())?;
    // 块图/反链当场重建。用的是**库里那一列**的正文（可能仍是旧的）—— 与 `resolve_page_conflict`
    // 同一已知边界（那段注释写了"正文这一次不重算"）：正文相关的引用等补算器，块级引用当场就对。
    crate::blocks::rebuild_block_graph(c, page_id, json, &cur_text)?;
    mark_text_stale(c, page_id)?;
    Ok(true)
}

// =====================================================================================
// 「正文待重建」标记（B1，2026-09-22）：**本地派生索引的工作队列**
//
// 为什么需要它：合并产物与冲突裁决都是"内容拼出来的"，而正文列与 FTS 仍是页级胜方那一份
// ⇒ 那一页**搜不到刚合并进来的字**。修的方向是"写路径上按编辑器语义重算一次"，
// 但补算要有两样东西：① 派生实现（现成：`src/lib/contentText.ts`，它不在 Rust 侧）；
// ② **知道哪些页待重建** —— 就是这一族函数。
//
// ⚠️ 三条纪律：
//   1. 它是**本地状态**：不同步、不进导出（与 `page_conflicts` 同族）；别的设备有它自己的标记；
//   2. **不许在读路径上惰性重建**（macOS）：读的时候只读标记，不做派生；
//   3. 标记只打在"**内容变了、正文列没跟着变**"的那两条路上（合并产物 / 裁决写回），
//      而且合并那一条还要看**产物里有没有远端没有的本地块**（否则是假账，见 `merge_remote_content`）。
// =====================================================================================

/// 这一页的正文列是不是"待重建"；页面不存在 ⇒ `Ok(None)`。
/// ⚠️ **只服务判据**（生产路径今天不读它）：加回生产调用方时编译器会立刻说话。
#[cfg(test)]
pub fn text_stale(c: &Connection, page_id: &str) -> Result<Option<bool>, String> {
    c.query_row(
        "SELECT COALESCE(text_stale, 0) FROM pages WHERE id = ?1",
        params![page_id],
        |row| Ok(row.get::<_, i64>(0)? != 0),
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 打上"待重建"（合并产物 / 裁决写回之后调它）。
///
/// ★ **数据库页不打**（2026-09-23，P3-② 接线之后才成立的事实）。理由是**结构**的，不是"算出来恰好是空"：
/// 数据库页的正文 ＝ **列名 ＋ 行 ＋ 规则** —— 列/行在**数据库表**里、筛选/排序规则在**视图侧**手上，
/// 而补算器的输入**只有 `content_json`** ⇒ 它**无论**从那份 JSON 里读出什么，算出来的都**不可能是**
/// 这一页该有的正文 ⇒ 任何写回都是**有损**的（把视图侧写好的行文本抹掉，搜索里整页行内容消失，
/// 直到那页被重新打开）。
///
/// ⚠️ **别把理由写成"数据库页的 JSON 是 `{}` ⇒ 算出来是空串"**：那是当前的数据形态，不是结构事实。
/// 哪天有人往那份 JSON 里放个文本镜像（导出/预览用），那个版本的保护会**静默失效** ——
/// 补算器写回的不再是空串，但**依然是**抹掉列/行。
pub fn mark_text_stale(c: &Connection, page_id: &str) -> Result<(), String> {
    c.execute(
        "UPDATE pages SET text_stale = 1 WHERE id = ?1 AND kind <> 'database'",
        params![page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// 清掉"待重建"（正文列刚被重建过一次）。**没置着就一次写库都不做**（绝大多数页面走这条）。
pub fn clear_text_stale(c: &Connection, page_id: &str) -> Result<(), String> {
    c.execute(
        "UPDATE pages SET text_stale = 0 WHERE id = ?1 AND text_stale = 1",
        params![page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// 队列里的一页：**补算器**要的三样东西。
///
/// 字段名叫 `doc_json`（**不是存储列名**）：这样界面侧不必去碰"文档内容层的那两列"，
/// 分层与收口门禁都干净（门禁的处置第 2 条本来就把"收 JSON 文本的参数改名"列为首选）。
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct StaleTextPage {
    pub page_id: String,
    pub title: String,
    pub doc_json: String,
}

/// 队列 ＋ 总数。`total` 必须单独给：界面要能说"**还有 N 页**"，而 `pages` 只是这一批。
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct StaleTextQueue {
    pub total: i64,
    pub pages: Vec<StaleTextPage>,
}

/// ★ **待重建正文的队列**：按"最近改过的优先"给补算器一批页面（`limit` 夹到 1..=50）。
///
/// ⚠️ **双保险：数据库页不入队**（结构与理由见 `mark_text_stale` 的注释）。标记侧已经不打数据库页了，
/// 这里再排一次是为了**存量库** —— 在接线（`1e68f680`）之前被标过的数据库页 `text_stale` 还是 1，
/// 而它们一旦被补算就会把行文本抹掉。两处口径必须一致（`src/lib/docContent.ts` 同名函数同步改）。
///
/// ★★ **COUNT 与 SELECT 必须带同一个 `WHERE`**（macOS 2026-09-23 指出）：补算器是用
/// `remaining = total - pages.len()` 判断"还要不要继续"的 ⇒ 只给其中一条加过滤，`total` 就永远 ≥ 1
/// ⇒ 每轮空转到预算耗尽、界面长期显示"还有 N 页"而 N 不降。
pub fn stale_text_queue(c: &Connection, limit: usize) -> Result<StaleTextQueue, String> {
    let limit = limit.clamp(1, 50);
    let total: i64 = c
        .query_row(
            "SELECT COUNT(*) FROM pages WHERE text_stale = 1 AND deleted_at IS NULL AND kind <> 'database'",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    let mut stmt = c
        .prepare(
            "SELECT id, title, content_json FROM pages
             WHERE text_stale = 1 AND deleted_at IS NULL AND kind <> 'database'
             ORDER BY updated_at DESC, id ASC LIMIT ?1",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![limit as i64], |row| {
            Ok(StaleTextPage {
                page_id: row.get(0)?,
                title: row.get(1)?,
                doc_json: row.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?;
    let pages = rows
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(StaleTextQueue { total, pages })
}

/// **派生**：内容变了之后，所有"从内容重建"的东西都从这里刷。
///
/// 今天是两块：FTS 索引（`search`）＋ 块图/反向链接（`blocks`）。
/// 纪律（文档 §4 规则 1）：**派生只能从这里出**，不许别处自己扫 `content_json` 建索引。
pub fn derive(c: &Connection, page_id: &str, content: &DocContent) -> Result<(), String> {
    derive_fts(c, page_id, &content.title, &content.text)?;
    crate::blocks::rebuild_block_graph(c, page_id, &content.json, &content.text)
}

/// 只刷 FTS —— **远端应用（`sync::apply_upsert`）今天只做这一步**，逐字搬运、不多做。
///
/// 收的是**三个借用参数**而不是 `&DocContent`：远端那条路径手上的字段本来就在
/// `PageDetail` 里，为调一次函数去 `clone` 一份可能很大的 `content_json` 不值当。
pub fn derive_fts(c: &Connection, page_id: &str, title: &str, text: &str) -> Result<(), String> {
    crate::search::sync_fts(c, page_id, title, text)
}

/// 本地侧用于**合并判定**的读数（`sync_seq` 与 `dirty`）。
pub struct LocalState {
    pub seq: i64,
    pub dirty: i64,
}

/// 读本地状态；页面不存在 ⇒ `Ok(None)`。
pub fn local_state(c: &Connection, page_id: &str) -> Result<Option<LocalState>, String> {
    c.query_row(
        "SELECT sync_seq, dirty FROM pages WHERE id = ?1",
        params![page_id],
        |row| {
            Ok(LocalState {
                seq: row.get(0)?,
                dirty: row.get(1)?,
            })
        },
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 这一页在本机的**墓碑时间**（`deleted_at`，毫秒）；没删过 / 没有这一行 ⇒ `Ok(None)`。
///
/// ⭐ 2026-10-27（owner：「多端同步时，有些删除的页面又出来了」）：远端 upsert 的落库 SQL 里
/// `deleted_at = NULL` 是**有意的**（回收站「还原」也要靠它传播）✗，所以"墓碑该不该被掀掉"
/// **必须在判定层先问一句** —— 那一句就在这里取证。⛔ 不看墓碑就往 `upsert_remote` 里走，
/// 旧对端（游标落后/离线期间的旧 upsert）会把删掉的页**静默复活** ✗。
pub fn local_deleted_at(c: &Connection, page_id: &str) -> Result<Option<i64>, String> {
    c.query_row(
        "SELECT deleted_at FROM pages WHERE id = ?1",
        params![page_id],
        |row| row.get::<_, Option<i64>>(0),
    )
    .optional()
    .map(|v| v.flatten())
    .map_err(|e| e.to_string())
}

/// **远端写入口** —— 合并判定说 `TakeRemote` 之后，把远端那一行落库。
///
/// 与前端侧 `docContent.upsertRemoteContent` 是**同一条 SQL 的两份实现**
/// （列集不同：前端那份还带 `db_rule/icon/cover/...`，桌面这份只落内容与结构列 ——
/// 两侧 schema 本来就不同，**语义**必须一致：`sync_seq` 记远端的、`dirty` 硬写 0）。
///
/// ⚠️ **逐字搬运**自 `sync::apply_upsert`（2026-09-18 收口第三/四切片）：
/// 连 `deleted_at = NULL`（"远端 upsert 会把墓碑掀掉"）与"不写 `created_at`"这两条都照搬 ——
/// 它们不是风格，是同步语义。
/// ⚠️ **`dirty` 硬写 0** 与 `write` 硬写 1 是一对（远端应用 vs 本地改动）。
/// ⚠️ **派生不在本函数里**：调用方接着自己调 `derive_fts`（搬运前就是这样，不多做）。
///
/// 收的是 `&PageDetail`：远端那条路径手上的字段本来就在它里面，
/// 为调一次函数去拆散/克隆一份可能很大的 `content_json` 不值当。
pub fn upsert_remote(
    c: &Connection,
    page: &crate::models::PageDetail,
    sync_seq: i64,
    _from: Ingest,
) -> Result<(), String> {
    // ⭐⭐ **2026-10-09（task-8）**：远端那一行**不许**带"本地不存在的引用" ✗ —— 见下面两个锚定函数。
    let workspace_id = anchor_workspace_id(c, &page.workspace_id);
    let parent_id = anchor_parent_id(c, page.parent_id.as_deref());
    // ⭐ 2026-10-24（真机：**题头图没有同步**）：列集里原来**没有** `cover` / `icon` /
    //   `cover_height` / `cover_pos` ⇒ 远端那一版应用时这四格被丢掉（新建页落默认值、
    //   已存在页连 UPDATE 都不碰）⇒ Windows 设了封面，macOS 永远收不到。
    //   ⚠️ 「老对端载荷里没有这四格」那条保护在**上游**（`sync.rs::apply_pulled_changes` 的
    //   `keep_local_chrome_when_absent`）—— 不能拿 serde 默认值（''/300/50）把本机封面抹掉。
    c.execute(
        "INSERT INTO pages (id, workspace_id, parent_id, title, content_json, content_text, kind, sort_order, created_at, updated_at, deleted_at, sync_seq, dirty, cover, icon, cover_height, cover_pos)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, NULL, ?11, 0, ?12, ?13, ?14, ?15)
         ON CONFLICT(id) DO UPDATE SET
           workspace_id = excluded.workspace_id,
           parent_id = excluded.parent_id,
           title = excluded.title,
           content_json = excluded.content_json,
           content_text = excluded.content_text,
           kind = excluded.kind,
           sort_order = excluded.sort_order,
           updated_at = excluded.updated_at,
           deleted_at = NULL,
           sync_seq = excluded.sync_seq,
           dirty = 0,
           cover = excluded.cover,
           icon = excluded.icon,
           cover_height = excluded.cover_height,
           cover_pos = excluded.cover_pos",
        params![
            page.id,
            workspace_id,
            parent_id,
            page.title,
            page.content_json,
            page.content_text,
            page.kind,
            page.sort_order,
            page.created_at,
            page.updated_at,
            sync_seq,
            page.cover,
            page.icon,
            page.cover_height,
            page.cover_pos,
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// ⭐⭐ **2026-10-09（task-8）**：远端页带的 `workspace_id` **锚到本机这个空间** ✓。
///
/// ## 真机现场（amd 报的，逐字）
/// owner 点《公式列》的「合并这一页」⇒ 底部红条 **「裁决失败：FOREIGN KEY constraint failed」** ✗。
/// 只读快照：`PRAGMA foreign_key_list('pages')` ⇒ `workspace_id → workspaces(id)` ✓；
/// 而 amd 本地 `workspaces` **只有 1 行**（＝**它自己**那个空间 ✓），待裁决的 **40/40** 条
/// 却都引用 `workspace_id = eb9a07f1…`（**对端那台的空间 id** ✗）⇒ 原样写进去必撞外键 ✓。
///
/// ## 口径
/// · 本地**有**这个 id ⇒ **一个字都不动** ✓（正常路径上两端同 id 也不会被改写 ✓）；
/// · 本地**没有** ⇒ 锚到**本机这个空间自己**的 id ✓ ——
///   它就是 `main.workspaces` 里那一行（真库实测：每个空间库里**恰好一行**，＝那个空间自己的 id ✓，
///   而该库 `pages.workspace_id` **全部**等于它 ✓）；
/// · **判不了**（表不在 / 读不出来）⇒ **保持原样** ✓ —— ⛔ 别把老判据的手抄 schema 弄红 ✗。
///
/// ⚠️ **"按名融合"不在这一层做**（owner 口径「用空间名称融合，而不是空间id」✓）：
///   远端页的载荷里**没有空间名**（`PageDetail` 没有 `name` 字段 ✓）⇒ 这一层没有可比的"名" ✗。
///   ⭐ **2026-10-17 起那道闸在上游**：`mesh::absorb_peer_batch` 先按
///   `_space_name`（`sync::SPACE_NAME_PAYLOAD_FIELD`）＋ `meta.workspaces.kind` ＋ 信任名单判
///   「同名个人空间才融合」（`mesh_merge_ledger::batch_merge_gate`）；判过之后才走到这里 ✓。
///   ⇒ 本函数仍只做**按 id 锚定**（那是"落进本机这一格的库"的技术动作，⛔ 不是"按 id 融合" ✗）。
fn anchor_workspace_id(c: &Connection, want: &str) -> String {
    let want = want.trim();
    if want.is_empty() {
        return local_space_id(c).unwrap_or_default();
    }
    match row_exists(c, "SELECT 1 FROM workspaces WHERE id = ?1", want) {
        Some(true) => want.to_string(),
        Some(false) => local_space_id(c).unwrap_or_else(|| want.to_string()),
        None => want.to_string(),
    }
}

/// 本机这个空间**自己**的 id（`main.workspaces` 里那一行 ✓；真库实测恰好一行 ✓）。
fn local_space_id(c: &Connection) -> Option<String> {
    c.query_row(
        "SELECT id FROM workspaces ORDER BY rowid ASC LIMIT 1",
        [],
        |r| r.get::<_, String>(0),
    )
    .ok()
}

/// ⭐⭐ **2026-10-09（task-8）**：远端页带的 `parent_id` 锚到**本地真有的那一页** ✓。
///
/// ## 真机现场（逐字）
/// amd 的待裁决 40 条里 **38 条**的 `parent_id` 本地不存在 ✗，而**那些父本身**也躺在同一批里 ✗
/// ⇒ 两件事：①同批顺序（由 `apply_pulled_changes` 的 `ForeignKeysOff` 守卫兜住 ✓）；
/// ②**父页可能永远不来**（对端删了它 / 它不在这条同步路上）⇒ 那种引用写进去必撞外键 ✓。
///
/// ## 口径（⭐ **分两种情形，这是本函数最要紧的一句**）
/// · 父页**在本地** ⇒ 保留 ✓（父子关系不许白丢 ✓）；
/// · 父页**不在** ＋ **外键开着** ⇒ 写 `NULL` ✓ —— 这是"裁决"那条路（`resolve_pending_remote` ✓），
///   它**单页**落库、父页不会在这一笔里到 ⇒ ⛔ 写一个悬空引用 = **整行进不去** ✗（真机就是这句 ✓）；
/// · 父页**不在** ＋ **外键关着** ⇒ **保留引用** ✓ —— 这是**批量应用**那条路（`apply_pulled_changes` ✓），
///   父页**可能就在同一批里稍后到** ✓；一律 NULL 掉会白丢同批的父子关系 ✗。
/// · **判不了**（表不在 / 读不出来）⇒ 保留 ✓。
fn anchor_parent_id(c: &Connection, want: Option<&str>) -> Option<String> {
    let p = want.map(str::trim).filter(|p| !p.is_empty())?;
    match row_exists(c, "SELECT 1 FROM pages WHERE id = ?1", p) {
        Some(true) => Some(p.to_string()),
        Some(false) => {
            if foreign_keys_on(c) {
                None
            } else {
                Some(p.to_string())
            }
        }
        None => Some(p.to_string()),
    }
}

/// 本连接上外键**现在开不开**（读不出来 ⇒ 按"开着"处理：宁可写 NULL 也别丢整行 ✓）。
fn foreign_keys_on(c: &Connection) -> bool {
    c.query_row("PRAGMA foreign_keys", [], |r| r.get::<_, i64>(0))
        .map(|v| v != 0)
        .unwrap_or(true)
}

/// 本地有没有这一行？**表都不在 / 读不出来 ⇒ `None`**（＝判不了 ⇒ 调用方保持原样 ✓）。
fn row_exists(c: &Connection, sql: &str, id: &str) -> Option<bool> {
    c.query_row(sql, params![id], |_| Ok(()))
        .optional()
        .map(|o| o.is_some())
        .ok()
}

/// 合并判定：**本地留还是远端覆盖**。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MergeDecision {
    KeepLocal,
    TakeRemote,
}

/// ★ **合并点** —— 整个收口的意义所在：只有这里知道"怎么合"。
///
/// 今天 = **页级 LWW + dirty 优先本地 + `seq` 权威**（逐字搬运自 `sync::apply_upsert` 的注释与分支）：
///
/// 1. 本地有**未推送**改动（`dirty != 0`）⇒ **留本地**（保护用户刚改的东西）；
/// 2. 本地已同步过**更靠后**的 `seq` ⇒ **留本地**（`seq` 是服务端单调序号，比设备时钟可靠）；
/// 3. 其余 ⇒ **远端覆盖本地**，并记下远端的 `seq`。
///
/// ⚠️ 阶段 1 把它换成**块级 LWW**、阶段 2/3 换成 **CRDT 合并** —— **只改这个函数**，调用方一行不改。
pub fn merge(local: Option<LocalState>, remote_seq: i64) -> MergeDecision {
    match local {
        Some(l) if l.dirty != 0 => MergeDecision::KeepLocal,
        Some(l) if l.seq > remote_seq => MergeDecision::KeepLocal,
        _ => MergeDecision::TakeRemote,
    }
}

/// ★ 丙-③（2026-09-25）：**页级胜负改由 HLC 戳说了算**时的覆盖。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StampWins {
    /// 远端那枚戳更大 ⇒ **采用远端**（页级；块级怎么合仍然照旧）。
    Remote,
    /// 本地那枚戳更大（或"同一枚戳重放"）⇒ **保留本地**。
    Local,
}

/// ⭐ **U4-B S2（2026-11-19）**：两份"血统指纹"是不是**同一条树**（能不能按旧规则继续判谁赢）。
///
/// 指纹形状：排序后的 CRDT client id，逗号分隔（与 `lineage_conflict` 的 `mine_fp`/`remote_fp` 同一口径）。
///
/// 四格（方案 §4）：
/// · **任一侧为空** ⇒ `true`（不知道 ⇒ 退回旧规则：`dirty` 优先 → `seq` 大者 → 远端覆盖）；
/// · **集合相等** ⇒ `true`；
/// · **一侧是另一侧的子集/超集** ⇒ `true` —— 这是"本机同步过对端那条树"的正常形态，
///   ⛔ 判成分叉会让**每一次正常同步都不覆盖**（livelock 风险）；
/// · **其余（真分叉）** ⇒ `false` ⇒ 调用方**保留本机**、对端那版只进暂存。
///
/// ⚠️ 空串/纯空白一律按"没有指纹"处理；坏形状（非数字）**按字符串集合比**（⛔ 不猜、不还原）。
pub fn lineage_compatible(local_fp: Option<&str>, remote_fp: &str) -> bool {
    fn ids(s: &str) -> std::collections::BTreeSet<&str> {
        s.split(',')
            .map(str::trim)
            .filter(|x| !x.is_empty())
            .collect()
    }
    let Some(local_fp) = local_fp else {
        return true;
    };
    let a = ids(local_fp);
    let b = ids(remote_fp);
    if a.is_empty() || b.is_empty() {
        return true;
    }
    a.is_subset(&b) || b.is_subset(&a)
}

/// ★ **合并点**（带戳的那一版）—— 丙-③ 在**唯一合并点**上的注入。
///
/// 口径两条：
/// 1. **戳只决定页级谁赢**；块级仍然走 `merge_blocks` / `apply_remote_page`
///    （两侧改**不同块**时两边都留 —— 丙 不改块级语义）。
/// 2. `stamp == None` ⇒ 下面那三条**逐字**是今天的规则（"没戳就完全不碰"）。
///    ⚠️ 只有**两边都带戳**时调用方才会传 `Some` —— "缺一边就走今天那条路"这条判定写在
///    `hlc::verdict` 里（一处），**不在这里重复第二遍**。
pub fn merge_with_stamp(
    local: Option<LocalState>,
    remote_seq: i64,
    stamp: Option<StampWins>,
) -> MergeDecision {
    match stamp {
        Some(StampWins::Remote) => MergeDecision::TakeRemote,
        Some(StampWins::Local) => MergeDecision::KeepLocal,
        // 没戳 ⇒ **原样**走今天那条路（连代码都是同一处：`merge`）
        None => merge(local, remote_seq),
    }
}

// =====================================================================================
// 阶段 1 · **块级 LWW**（第一切片：纯函数）
//
// 裁定（2026-09-20，所有者）与逐块判定表：`docs/plans/2026-09-19-stage1-block-lww-readiness.md`
// §6「裁定」/§7「实现口径」。三条定死的：**(a)** `blockRev` 是**声明的节点属性**（Lamport 计数器、
// 随 `content_json` 走）；**(iii)** 缺 `blockRev` 或 rev 相等而内容不同 ⇒ **冲突、不静默选边**；
// rev **不参与同步**（不新开协议字段、不加数据库列、不做全局定序）。
//
// 本切片**只做纯函数**：不碰 SQL、不碰协议、不碰 UI（见 §7 最后一段）。
//
// ## 调用顺序（④ 页级语义不许被块级推翻）
//
// 先 `merge`（页级：`dirty` 优先本地）——它说 `KeepLocal` 时**不许**用块级结果覆盖本地；
// 说 `TakeRemote` 时才逐块比对，把"本地那一块其实更新"的块留下来。这条合成规则就写在
// `merge_page_and_blocks` 里（**唯一入口**，免得两处各写一遍顺序）。
//
// ## 已知边界（**写下来，别当成漏了**）
//
// 1. **没有块级删除 / 墓碑**：某块只在一侧存在时按"保留"处理（`OnlyLocal` / `OnlyRemote`）。
//    今天页级 LWW 会让它整页消失，块级合并下它**会留下** —— 这是本片**故意的**选择（内容不许
//    静默丢），块级删除语义留到有墓碑（或 CRDT）那一刀；判据把它钉住，见
//    `block_only_on_one_side_is_kept`。
// 2. **顺序 / 移动不参与合并**：顺序取页级胜方那一侧，另一侧多出来的块**按它自己的顺序追加在表尾**。
//    这是回复信（`2026-09-19-stage1-block-lww-readiness.reply-1` §二）明确要求钉住的那条边界，
//    判据见 `order_comes_from_the_page_level_winner_and_extras_are_appended`。
// 3. **`rev` 只是本机视角的过渡量**：不许进 FTS / 反链 / 导出 / 版本历史，也不许当"最后修改时间"用
//    （§7 最后一段）。到了 C 由 Yjs 的 clock 取代。
// =====================================================================================

/// 一份「块表」里的一行：块的 id、它的 `blockRev`（Lamport 计数器）、该块的 JSON 片段。
///
/// `rev: None` = **老客户端产物**（它不认识这个字段，保存时会被剥掉）⇒ 裁定 (iii)：**不静默判**。
///
/// ⚠️ **`json` 里不含 `blockRev` 字段**（rev 单独放在上面那个字段里）—— 这不是洁癖：
/// 判定表的第一行是"两侧内容**逐字节相同** ⇒ 不提示"，而老客户端"打开—原样保存"**恰恰会剥掉
/// `blockRev`**。若把 rev 算进被比较的片段，那一行就**永远不成立** ⇒ 每次同步都提示 ⇒ 噪声 ⇒
/// 用户学会忽略 ⇒ 等于静默（反判据第二条要拦的正是这个）。去 rev 的动作由**调用方**在提取块表时做。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BlockSnapshot {
    pub block_id: String,
    pub rev: Option<i64>,
    pub json: String,
}

impl BlockSnapshot {
    /// ⚠️ **只服务判据**（块表在别的路径上是直接构造的）：接上生产调用方时删掉这一行。
    #[cfg(test)]
    pub fn new(block_id: &str, rev: Option<i64>, json: &str) -> Self {
        BlockSnapshot {
            block_id: block_id.to_string(),
            rev,
            json: json.to_string(),
        }
    }
}

/// 这一块**是怎么定的** —— 输出里的每一项都带它，调用方不需要自己再推一遍。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BlockChoice {
    /// `remote.rev < local.rev` ⇒ 留本地那一块（本地有远端没见过的编辑）
    Local,
    /// `remote.rev > local.rev` ⇒ 用远端那一块
    Remote,
    /// 两侧内容**逐字节相同** ⇒ 无事（写哪一版都一样，**不许提示**）
    Identical,
    /// 只有本地有这一块（本片不做块级删除 ⇒ 保留）
    OnlyLocal,
    /// 只有远端有这一块
    OnlyRemote,
    /// **判不了** ⇒ 不自动选边（裁定 (iii)）
    Conflict(ConflictReason),
}

impl BlockChoice {
    /// 这一项是不是"要用户裁决" —— 调用方用它决定要不要提示。
    /// ⚠️ **只服务判据**：生产者侧的"这次留下了几处冲突"由 `apply_remote_page` 直接回报。
    #[cfg(test)]
    pub fn is_conflict(&self) -> bool {
        matches!(self, BlockChoice::Conflict(_))
    }
}

/// 为什么不自动选边（判定表里那两行"冲突"）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConflictReason {
    /// `rev` 相等但内容不同 —— 并发同改同一块（两侧都从同一 base 加一 ⇒ 编号必然相等）
    SameRevDifferentContent,
    /// 任一侧缺 `blockRev` —— 老客户端产物（字段被 `exportJSON` 剥掉）
    MissingRev,
}

/// 合并结果里的一块。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MergedBlock {
    pub block_id: String,
    pub choice: BlockChoice,
    /// 该块的 JSON 片段。⚠️ `choice` 是 `Conflict` 时它是**本地现状占位**（本地没有则远端那一版），
    /// **不是**裁决结果 —— 见 `BlockMergeOutcome` 的注释。
    pub json: String,
    /// 选中那一版的 `blockRev`（`None` = 两侧都没有这个字段）。
    ///
    /// ⚠️ 物化回落盘 JSON 时**必须写回去**：漏了它，合并产物就把 rev 丢了 ⇒ 下一次合并会把这一页
    /// 误判成"老客户端产物"（每次同步都提示）。
    pub rev: Option<i64>,
}

/// 一块冲突：两侧各自的版本都带出来，调用方/UI 才有得"取回"。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BlockConflict {
    pub block_id: String,
    pub reason: ConflictReason,
    pub local_json: Option<String>,
    pub remote_json: Option<String>,
}

/// 逐块合并的结果。
///
/// ⚠️ **`conflicts` 非空 = 这次合并没有完全自动完成**：`blocks` 里对应的那一项 `choice` 是
/// `Conflict(...)`、`json` 只是**现状占位**。调用方**不许**在没有提示、也没拿到用户裁决的情况下
/// 把它直接当结果写回（"冲突不许静默丢"那条不变量）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BlockMergeOutcome {
    pub blocks: Vec<MergedBlock>,
    pub conflicts: Vec<BlockConflict>,
}

impl BlockMergeOutcome {
    /// 这一页有没有需要用户裁决的块。
    pub fn has_conflicts(&self) -> bool {
        !self.conflicts.is_empty()
    }
}

/// ★ **块级合并点**（纯函数）：两份块表 + 页级判定 ⇒ 逐块选边。
///
/// 判定（与 §7 那张表逐行对应，**顺序有意义**）：
///
/// | 情形 | 判定 |
/// |---|---|
/// | 两侧内容**逐字节相同** | `Identical`（**先判它**：老客户端"打开—原样保存"会剥掉 `rev` 而内容未变，那次**不许**提示） |
/// | `remote.rev > local.rev` | `Remote` |
/// | `remote.rev < local.rev` | `Local` |
/// | `rev` 相等、内容不同 | `Conflict(SameRevDifferentContent)` |
/// | 任一侧缺 `rev` | `Conflict(MissingRev)` |
/// | 只有一侧有这一块 | `OnlyLocal` / `OnlyRemote`（本片不做块级删除） |
///
/// ⚠️ `Identical` 那一行**也要带 rev**，且取两侧**较大**的那个：判据
/// `identical_content_with_divergent_revs_converges_to_max` 钉的就是这条（取较小的那个会让本地基线
/// 落后于远端已见过的编号 ⇒ 本地随后的编辑静默输给远端更旧的编辑）。
pub fn merge_blocks(
    local: &[BlockSnapshot],
    remote: &[BlockSnapshot],
    page_level: MergeDecision,
) -> BlockMergeOutcome {
    use std::collections::HashMap;

    let lmap: HashMap<&str, &BlockSnapshot> =
        local.iter().map(|b| (b.block_id.as_str(), b)).collect();
    let rmap: HashMap<&str, &BlockSnapshot> =
        remote.iter().map(|b| (b.block_id.as_str(), b)).collect();

    // 顺序：页级胜方那一侧的顺序，另一侧多出来的块按它自己的顺序**追加在表尾**（已知边界 2）。
    // 同一 id 在一侧出现两次时**取第一次**（原顺序里先出现的那一份）。
    let (first, rest) = match page_level {
        MergeDecision::KeepLocal => (local, remote),
        MergeDecision::TakeRemote => (remote, local),
    };
    let mut order: Vec<&str> = Vec::with_capacity(first.len() + rest.len());
    for b in first.iter().chain(rest.iter()) {
        if !order.contains(&b.block_id.as_str()) {
            order.push(b.block_id.as_str());
        }
    }

    let mut blocks = Vec::with_capacity(order.len());
    let mut conflicts = Vec::new();

    for id in order {
        let l = lmap.get(id).copied();
        let r = rmap.get(id).copied();

        let (choice, json, rev) = match (l, r) {
            // 两侧都有：先看内容是不是**逐字节相同**（含"老客户端剥了 rev 但内容没变"那条）
            (Some(l), Some(r)) if l.json == r.json => {
                // ★ rev 取**两侧较大的那个**（不是"本地优先"）：内容逐字相同 ≠ 两边一样新。
                //   老写法 `l.rev.or(r.rev)` 会把本地那个更旧的 rev 留下 ⇒ 本地下一次编辑从这个更低的
                //   基线加一 ⇒ 编号**追不上**远端已经有的那笔编辑 ⇒ 远端那笔更新的编辑会在随后一次合并里
                //   **静默赢过**本地这笔（丢更新）。取 max：本地基线跟着抬上去 ⇒ 真并发时落进
                //   "同 rev 不同内容" ⇒ 提示，而不是静默。
                //   ⚠️ 不为此把行标脏：内容逐字相同 ⇒ 没有可推的信息（rev 不参与同步，见 §6）；
                //   标脏反而凭空多出一笔"本地改动"，把 `dirty`-优先本地那条推开。
                (BlockChoice::Identical, l.json.clone(), l.rev.max(r.rev))
            }
            (Some(l), Some(r)) => match (l.rev, r.rev) {
                (Some(lr), Some(rr)) if rr > lr => (BlockChoice::Remote, r.json.clone(), Some(rr)),
                (Some(lr), Some(rr)) if rr < lr => (BlockChoice::Local, l.json.clone(), Some(lr)),
                (Some(lr), Some(_)) => (
                    BlockChoice::Conflict(ConflictReason::SameRevDifferentContent),
                    l.json.clone(),
                    Some(lr),
                ),
                // 任一侧缺 rev（老客户端产物）⇒ 判不了就不判
                _ => (
                    BlockChoice::Conflict(ConflictReason::MissingRev),
                    l.json.clone(),
                    l.rev.or(r.rev),
                ),
            },
            (Some(l), None) => (BlockChoice::OnlyLocal, l.json.clone(), l.rev),
            (None, Some(r)) => (BlockChoice::OnlyRemote, r.json.clone(), r.rev),
            // order 是从两侧 id 的并集来的 ⇒ 这一支不可达
            (None, None) => continue,
        };

        if let BlockChoice::Conflict(reason) = choice {
            conflicts.push(BlockConflict {
                block_id: id.to_string(),
                reason,
                local_json: l.map(|b| b.json.clone()),
                remote_json: r.map(|b| b.json.clone()),
            });
        }

        blocks.push(MergedBlock {
            block_id: id.to_string(),
            choice,
            json,
            rev,
        });
    }

    BlockMergeOutcome { blocks, conflicts }
}

/// 阶段 1 的**合成入口**：先页级（`dirty` 优先本地），再逐块。
///
/// ⚠️ **只服务判据**：页级＋块级的合成入口，生产路径今天走的是 `merge_remote_content`。
/// 接线那一片（块级 LWW 接上 apply）删掉这一行。
#[cfg(test)]
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PageMerge {
    /// 页级判定说留本地（`dirty != 0` 或本地 `seq` 更靠后）⇒ **整页都不动**。
    /// ⚠️ 这一支**不许**再走块级合并：④ 页级语义不被块级推翻。
    KeepLocal,
    /// 页级说用远端 ⇒ 逐块比对后的结果（可能仍有 `conflicts` 要提示）。
    Merged(BlockMergeOutcome),
}

/// ★ 阶段 1 合并的**唯一调用顺序**（免得调用方各写一遍、写岔）。
/// ⚠️ **只服务判据**：`merge` 的"页级 ＋ 块级"合成入口（`PageMerge` 那条路）。
/// 生产路径今天只用 `merge_remote_content`；接线那一片删掉这一行。
#[cfg(test)]
pub fn merge_page_and_blocks(
    local_state: Option<LocalState>,
    remote_seq: i64,
    local_blocks: &[BlockSnapshot],
    remote_blocks: &[BlockSnapshot],
) -> PageMerge {
    let page_level = merge(local_state, remote_seq);
    if page_level == MergeDecision::KeepLocal {
        return PageMerge::KeepLocal;
    }
    PageMerge::Merged(merge_blocks(local_blocks, remote_blocks, page_level))
}

// =====================================================================================
// 阶段 1 **接线用的适配器**：落盘 JSON ⇄ 块表（纯函数，不碰编辑器、不碰 SQL）
//
// 与前端 `src/lib/docContent.ts` 的同名三个函数**逐条对应**（改一边必须看另一边）。
// 判定（`merge_blocks`）只认"块表"，而线上两份东西都是**整页 JSON** ⇒ 中间要一层拆/装。
// 三条保守规则（宁可回落今天的行为，也不猜）：
//   ① 解析不出来 / 没有 root / children 不是数组 ⇒ 不合并；
//   ② **只要有任何一个顶层块没有非空 `blockId`** ⇒ 不合并（老内容还没补种身份）；
//   ③ 拆出来的片段走 `block_rev::canonical_content`（**去 `blockRev` ＋ 键排序**）——
//      判定比的是"逐字节相同"，而**键序不是内容**（见 block_rev 文件头口径 3）。
// =====================================================================================

/// 解析成文档对象（要有 `root` 且是对象）；否则 `None`（适配器据此回落，不合并）。
fn parse_doc(doc_json: &str) -> Option<serde_json::Value> {
    let parsed: serde_json::Value = serde_json::from_str(doc_json).ok()?;
    if !parsed.is_object() {
        return None;
    }
    match parsed.get("root") {
        Some(root) if root.is_object() => Some(parsed),
        _ => None,
    }
}

/// 把一份文档拆成**块表**（顶层块的 `(blockId, rev, 内容片段)`）。任一保守规则不满足 ⇒ `None`。
pub fn block_snapshots(doc_json: &str) -> Option<Vec<BlockSnapshot>> {
    let doc = parse_doc(doc_json)?;
    let children = doc.get("root")?.get("children")?.as_array()?;
    let mut out = Vec::with_capacity(children.len());
    for child in children {
        if !child.is_object() {
            return None;
        }
        let block_id = child
            .get("blockId")
            .and_then(|v| v.as_str())
            .unwrap_or_default()
            .to_string();
        if block_id.is_empty() {
            return None; // 规则 ②
        }
        out.push(BlockSnapshot {
            block_id,
            rev: crate::block_rev::block_rev_of(child),
            json: crate::block_rev::canonical_content(child), // 规则 ③
        });
    }
    Some(out)
}

/// 从一条**同步载荷**里取出那段正文 JSON ✓（载荷是页面详情的序列化：这个键是**字符串** ✓）。
///
/// 为什么放在这一层（而不是让 `activity.rs` 自己去解）：全仓直接提这个字段名的地方**只许减**
/// （判据 `check-doc-content-access.mjs` 的三条规则 ✓）—— 解析载荷正是"唯一那一层"的活 ✓；
/// 上层只调本函数 ✓，不许在别处再拼一遍键名 ✗。
pub fn doc_json_of_payload(payload: &str) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(payload).ok()?;
    match v.get("content_json") {
        Some(serde_json::Value::String(s)) => Some(s.clone()),
        // 宽容：有的写入方把它直接写成对象 ⇒ 原样序列化 ✓（与 `arg_str` 那种宽容同一条口径 ✓）
        Some(other) if other.is_object() => Some(other.to_string()),
        _ => None,
    }
}

/// 把块表（合并结果）装回一份落盘 JSON：`children` 换掉，根上其它字段照旧。
///
/// ⚠️ 每一块都把 `rev` **写回** `blockRev` 字段 —— 漏了它，下一次合并会把这页误判成"老客户端产物"。
pub fn apply_block_snapshots(doc_json: &str, blocks: &[MergedBlock]) -> Option<String> {
    let mut doc: serde_json::Value = serde_json::from_str(doc_json).ok()?;
    if !doc.is_object() || !doc.get("root").map(|r| r.is_object()).unwrap_or(false) {
        return None;
    }
    let mut children: Vec<serde_json::Value> = Vec::with_capacity(blocks.len());
    for b in blocks {
        let mut node: serde_json::Value = serde_json::from_str(&b.json).ok()?;
        if let (Some(rev), Some(obj)) = (b.rev, node.as_object_mut()) {
            obj.insert("blockRev".to_string(), serde_json::json!(rev));
        }
        children.push(node);
    }
    doc.get_mut("root")?
        .as_object_mut()?
        .insert("children".to_string(), serde_json::Value::Array(children));
    Some(doc.to_string())
}

/// 远端合并的三种结果。
///
/// **别再用 `Option`**：调用方要区分"没什么可合"（老内容 / 脏 JSON）与"**有冲突要留痕**"
/// —— 后者必须落表（裁定 (iii)：不静默选边），否则就是"静默"。
/// **以前用 `Option` / `undefined` 一个值表示两件事 —— 那正是『静默』的来源**（AMD 要求把这句话写在这里）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum RemoteMerge {
    /// 不合并（老内容 / 脏 JSON）⇒ 用远端原样（与接线前**逐字相同**）
    NotApplicable,
    /// **有冲突** ⇒ 不自动选边：用远端原样（页级 LWW），但冲突**要落表**
    Conflicted(Vec<BlockConflict>),
    /// 合并成功（两端各改不同块 ⇒ 两边的编辑都在）。
    ///
    /// `kept_local` = 产物里**保留了远端那一版没有的本地块**（`Local` / `OnlyLocal`）：
    /// 只有它为 `true` 时"正文列"才与内容不一致（要打"待重建"，B1）；
    /// 全是 `Remote` / `Identical` / `OnlyRemote` ⇒ 产物就是远端那份内容 ⇒ **不打**（打了是假账）。
    Merged { json: String, kept_local: bool },
}

/// ★ **阶段 1 的远端合并**（页级说"用远端"之后调它）：与本地现状逐块比一遍。
///
/// ⚠️ **已知边界**：`content_text` 仍是页级胜方那一份，可能与合并后的 JSON 不一致
/// （派生文本要编辑器语义，不能在同步路径里现算）—— 见前端同名函数的注释。
pub fn merge_remote_content(local_json: &str, remote_json: &str) -> RemoteMerge {
    let (Some(local_blocks), Some(remote_blocks)) =
        (block_snapshots(local_json), block_snapshots(remote_json))
    else {
        return RemoteMerge::NotApplicable;
    };

    let outcome = merge_blocks(&local_blocks, &remote_blocks, MergeDecision::TakeRemote);
    if outcome.has_conflicts() {
        // 裁定 (iii)：不静默选边 ⇒ 这一版**回落页级 LWW**（与接线前逐字相同），
        // 但把冲突**交回去**让调用方留痕（提示 UI 的数据）。
        return RemoteMerge::Conflicted(outcome.conflicts);
    }

    // ★ 产物里有没有**远端那一版没有的本地块** ⇒ 决定"正文列是否与内容不一致"（B1 的打标记条件）。
    //   ⚠️ **不能**拿"产物字符串 != 远端字符串"来判断：物化会重排键序、剥掉嵌层同名键、写回 `blockRev`
    //   ⇒ 内容逐字相同的两端也会得到**不同的字符串**（第一版就是这么误判的，被脚本场景 N 当场抓住）。
    let kept_local = outcome
        .blocks
        .iter()
        .any(|b| matches!(b.choice, BlockChoice::Local | BlockChoice::OnlyLocal));

    match apply_block_snapshots(remote_json, &outcome.blocks) {
        Some(json) => RemoteMerge::Merged { json, kept_local },
        None => RemoteMerge::NotApplicable,
    }
}

/// 把一份文档里某个**顶层块**的内容换成另一个（裁决入口用）。块不在这份文档里 ⇒ `None`。
pub fn replace_block_content(doc_json: &str, block_id: &str, block_json: &str) -> Option<String> {
    let mut doc: serde_json::Value = serde_json::from_str(doc_json).ok()?;
    if !doc.is_object() {
        return None;
    }
    let replacement: serde_json::Value = serde_json::from_str(block_json).ok()?;
    let children = doc.pointer_mut("/root/children")?.as_array_mut()?;
    let mut hit = false;
    for child in children.iter_mut() {
        if child.get("blockId").and_then(|v| v.as_str()) == Some(block_id) {
            *child = replacement.clone();
            hit = true;
            break;
        }
    }
    if !hit {
        return None;
    }
    Some(doc.to_string())
}

/// 一处冲突（表 `page_conflicts` 的一行；`resolved_at` 为空 = **未裁决**）。
///
/// `Serialize` 是给命令面用的（`list_page_conflicts` 直接把它交给前端；字段名按 snake_case 出去，
/// Web 侧的同名命令**对齐同一套字段名**）。
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct PageConflict {
    pub id: String,
    pub page_id: String,
    pub block_id: String,
    pub reason: String,
    pub local_json: String,
    pub remote_json: String,
    pub detected_at: i64,
    pub resolved_at: Option<i64>,
    pub resolved_choice: Option<String>,
}

/// 裁决时选哪一侧。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConflictChoice {
    Local,
    Remote,
}

fn conflict_reason_str(reason: ConflictReason) -> &'static str {
    match reason {
        ConflictReason::SameRevDifferentContent => "same-rev-different-content",
        ConflictReason::MissingRev => "missing-rev",
    }
}

fn conflict_choice_str(choice: ConflictChoice) -> &'static str {
    match choice {
        ConflictChoice::Local => "local",
        ConflictChoice::Remote => "remote",
    }
}

/// 把这次合并报出的冲突**落表**（同一页同一块已有未决记录 ⇒ 先删旧的那条，避免堆积）。
///
/// ⚠️ **这张表是"本机证据"，不能用来解释跨机器的差异**（AMD 2026-09-22 要求写进注释）：它记的是
/// "这一轮远端应用时**本机**看到的两版" —— 别的设备上可能根本没有这一行，服务端也没有这张表。
/// ⚠️ **"留痕 ≠ 已裁决"**：`resolved_at` 为空的那些行是**未决**，调用方/界面**不许**把它读成"已处理"。
/// 今天"只有 `resolved_at` 被写上才会从'未决'里消失"这条由判据
/// `only_a_real_resolution_changes_the_unresolved_count` 守着。
pub fn record_page_conflicts(
    c: &Connection,
    page_id: &str,
    conflicts: &[BlockConflict],
) -> Result<(), String> {
    let now = crate::db::now_ms();
    for cf in conflicts {
        // ⭐ **2026-11-30（真机：点「留本地」一直报"冲突不存在或已裁决"）**：
        //   同一个块已有**未裁决行** ⇒ **就地更新、保留 id**（⛔ 不再“删旧插新”）。
        //   原先每次都换 id，而提示条手里是打开页面那次列出的 id ⇒ 点击必然"不存在"。
        //   （TS 侧的同名逻辑改不到这里 —— 桌面落表走的是本函数。）
        let existing: Option<(String, String, String)> = c
            .query_row(
                "SELECT id, local_json, remote_json FROM page_conflicts
                 WHERE page_id = ?1 AND block_id = ?2 AND resolved_at IS NULL",
                params![page_id, cf.block_id],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .optional()
            .map_err(|e| e.to_string())?;
        if let Some((id, old_local, old_remote)) = existing {
            let local = cf.local_json.clone().unwrap_or_default();
            let remote = cf.remote_json.clone().unwrap_or_default();
            if old_local == local && old_remote == remote {
                continue; // 完全一样 ⇒ 什么都不做（保留原 id）
            }
            c.execute(
                "UPDATE page_conflicts SET reason = ?1, local_json = ?2, remote_json = ?3 WHERE id = ?4",
                params![conflict_reason_str(cf.reason), local, remote, id],
            )
            .map_err(|e| e.to_string())?;
            continue;
        }
        c.execute(
            "INSERT INTO page_conflicts
               (id, page_id, block_id, reason, local_json, remote_json, detected_at, resolved_at, resolved_choice)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, NULL, NULL)",
            params![
                uuid::Uuid::new_v4().to_string(),
                page_id,
                cf.block_id,
                conflict_reason_str(cf.reason),
                cf.local_json.clone().unwrap_or_default(),
                cf.remote_json.clone().unwrap_or_default(),
                now,
            ],
        )
        .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// 这一页**未裁决**的冲突（按发现时间；提示 UI 就用它）。
pub fn unresolved_page_conflicts(
    c: &Connection,
    page_id: &str,
) -> Result<Vec<PageConflict>, String> {
    let mut stmt = c
        .prepare(
            "SELECT id, page_id, block_id, reason, local_json, remote_json, detected_at, resolved_at, resolved_choice
             FROM page_conflicts WHERE page_id = ?1 AND resolved_at IS NULL ORDER BY detected_at, block_id",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![page_id], |row| {
            Ok(PageConflict {
                id: row.get(0)?,
                page_id: row.get(1)?,
                block_id: row.get(2)?,
                reason: row.get(3)?,
                local_json: row.get(4)?,
                remote_json: row.get(5)?,
                detected_at: row.get(6)?,
                resolved_at: row.get(7)?,
                resolved_choice: row.get(8)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())
}

/// ★ **裁决一处冲突**：把选中的那一版写回该块、**盖新 rev**（baseline = 当前页）、落库并标记已决。
///
/// `write` 会置 `dirty = 1` ⇒ 这次裁决本身是**一笔本地编辑**，会被推上去（"留本地"就是这么生效的）。
///
/// ⚠️ 与合并路径同一条已知边界：正文文本这一次**不重算**（派生文本要编辑器语义）——
/// 下一次保存/编辑会重建。
pub fn resolve_page_conflict(
    c: &Connection,
    conflict_id: &str,
    choice: ConflictChoice,
) -> Result<(), String> {
    let (page_id, block_id, local_json, remote_json): (String, String, String, String) = c
        .query_row(
            "SELECT page_id, block_id, local_json, remote_json FROM page_conflicts
             WHERE id = ?1 AND resolved_at IS NULL",
            params![conflict_id],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)),
        )
        .optional()
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "冲突不存在或已裁决".to_string())?;

    let page = read(c, &page_id)?.ok_or_else(|| "页面不存在".to_string())?;
    let chosen = match choice {
        ConflictChoice::Local => local_json,
        ConflictChoice::Remote => remote_json,
    };
    let next = replace_block_content(&page.json, &block_id, &chosen)
        .ok_or_else(|| "这一块已不在页面里（页面在裁决前又变过）".to_string())?;
    let stamped = crate::block_rev::assign_block_revs(&page.json, &next);
    let content = DocContent {
        title: page.title,
        json: stamped,
        text: page.text,
    };
    let now = crate::db::now_ms();
    write(c, &page_id, &content, now)?;
    derive(c, &page_id, &content)?;
    // ★ B1：裁决也是"内容拼出来的"（换成选中那一块）⇒ 正文列仍是写回前那一份 ⇒ 打"待重建"。
    mark_text_stale(c, &page_id)?;
    c.execute(
        "UPDATE page_conflicts SET resolved_at = ?1, resolved_choice = ?2 WHERE id = ?3",
        params![now, conflict_choice_str(choice), conflict_id],
    )
    .map_err(|e| e.to_string())?;
    // ⭐ **2026-12-01（U4 尾巴②）**：裁决之后**清掉这一页的待并状态**。
    //
    // 来由（真机 U4-FINAL-9）：冲突路径每轮都 `defer`（不合并、留待并）⇒ 反复打开/同步会让
    // `page_crdt_pending` 越积越多（实测 6 条）；裁决完那些状态已经"判过了"，
    // 留着只会让每次打开再判一遍（有幂等记录兜着不出错，但持续产生噪声）。
    // ⚠️ 只在**裁决成功之后**清：未裁决时清会丢掉"还没裁决的远端版本"。
    // ⚠️ 清失败不吞：裁决本身已经落库，这里失败只是噪声没清干净 ⇒ 如实返回错误让调用方知道。
    crate::page_crdt::clear_pending_states(c, &page_id)?;
    Ok(())
}

/// ★ **保存路径的 rev 盖章**（阶段 1 接线的入口之一）：拿"上一版"（库里这一页）与这一版比一遍，
/// 返回**要落库**的 JSON。
///
/// 桌面保存（`commands::save_page`）调它；Web 侧同一份语义在 `platform/web.ts::save_page`
/// （那侧直接调 `assignBlockRevs`，因为它手上已经有同一行的读出口）。
///
/// ⚠️ 顺序：**先盖章，再落库/进版本历史** —— 版本历史里存的应当是"用户真正保存的那一版"（含 rev）。
/// ⚠️ 不盖章的后果：块级判定（`sync::apply_upsert` 里那次 `merge_remote_content`）会因为没有 rev
/// 而**每一页都回落**到页级 LWW —— 接线就等于白接。
pub fn stamp_block_revs(c: &Connection, page_id: &str, next_json: &str) -> Result<String, String> {
    let prev = read(c, page_id)?.map(|d| d.json).unwrap_or_default();
    Ok(crate::block_rev::assign_block_revs(&prev, next_json))
}

/// ★★ **阶段 1 的远端落库入口**（唯一）：页级说"用远端"之后，调用方只调这一个。
///
/// 内部按顺序做（顺序就是裁定 ④ 要求的那条：**页级优先，块级只在其后**）：
///   1. 读**本地现状**（读出口 `read`）；
///   2. 试一次逐块合并（`merge_remote_content`）；
///   3. 按结果落库：`Merged` ⇒ 用合并产物；`Conflicted` ⇒ **先落冲突表**、再用远端原样
///      （页级 LWW，与接线前**逐字相同** —— 这一片只是把"静默"变成"有痕"，**不改覆盖语义**）；
///      `NotApplicable` ⇒ 用远端原样。
///
/// ⚠️ 为什么把这几步收在一层里（而不是让 `sync.rs` 自己拼）：`sync.rs` 是**受收口门禁约束**的文件
/// （那两个字段的计数只许减不许增），把"读远端那一版 / 写回合并产物"留在那一层之外做，
/// `check-doc-content-access` 会当场红。
///
/// ★ **返回值就是"这次到底发生了什么"**（AMD 2026-09-22 的要求："留痕 ≠ 已裁决" ⇒ 调用方必须能看见
/// "有未裁决冲突"这件事，**哪怕只是个计数**）：`sync.rs` 拿 `Conflicted(..)` 的条数去推一个页面级计数，
/// 与页级 dirty 提示分开报（两者含义不同，别合成一个值 —— 那正是"静默"的另一种长相）。
///
/// ⚠️ **正文那一列的已知边界**（如实写）：`Merged` 那一支把**合并产物**写进内容列，而正文列仍是
/// **远端那一份**（合并进来的块，其正文要等下一次"打开页面"由编辑器语义补算 —— `refresh_page_text_if_stale`）。
/// 窗口期的两件事：① 那一页 **FTS 搜不到刚合并进来的字**；② 直到页面被打开（不是"直到下一次保存"）。
/// 为什么不在这一层现算：派生正文要**编辑器语义**（节点表），在同步路径里现算等于在这里长出第二份派生实现
/// —— 那正是 §4 规则 1 禁止的。
pub fn apply_remote_page(
    c: &Connection,
    page: &crate::models::PageDetail,
    sync_seq: i64,
    from: Ingest,
) -> Result<RemoteMerge, String> {
    let local = read(c, &page.id)?;
    let Some(local) = local else {
        upsert_remote(c, page, sync_seq, from)?;
        derive_fts(c, &page.id, &page.title, &page.content_text)?;
        return Ok(RemoteMerge::NotApplicable);
    };

    let outcome = merge_remote_content(&local.json, &page.content_json);
    match &outcome {
        RemoteMerge::Merged { json, kept_local } => {
            let mut merged_page = page.clone();
            merged_page.content_json = json.clone();
            upsert_remote(c, &merged_page, sync_seq, from)?;
            // ★ B1：**只有产物里保留了远端那一版没有的本地块**才打"待重建"。
            //   否则产物就是远端那份内容（正文列正是它）⇒ 打了就是**假账**（补算器白解析一次再清掉），
            //   而"两端内容逐字相同"的合并会**经常**走到这一支。
            if *kept_local {
                mark_text_stale(c, &page.id)?;
            }
        }
        RemoteMerge::Conflicted(conflicts) => {
            // ★ 裁定 (iii)：**不静默选边** ⇒ 先把冲突落表（提示 UI 的数据），覆盖语义不变。
            record_page_conflicts(c, &page.id, conflicts)?;
            upsert_remote(c, page, sync_seq, from)?;
        }
        RemoteMerge::NotApplicable => upsert_remote(c, page, sync_seq, from)?,
    }
    // 派生也只经那一层（今天远端应用只刷 FTS —— 与接线前逐字相同；合并成功时那条正文可能滞后一拍，
    // 见本函数的"已知边界"与 `merge_remote_content`）。
    derive_fts(c, &page.id, &page.title, &page.content_text)?;
    Ok(outcome)
}

// =====================================================================================
// 「未取回的远端版本」（B 方案，2026-09-22）：页级保留本地时，**那一版远端内容留在这里**
//
// 为什么要有它（取证 `docs/plans/2026-09-22-merge-push-and-cursor-forensics.md` §6 方案 B）：
//   页级 `KeepLocal`（本地 dirty 优先，裁定 ④）**语义是对的**，但那一版远端内容会被**游标吃掉**
//   ⇒ 这台设备**再也取不回**对端那笔编辑，而且层里**一条痕都没有**（同文件 §3.2 的 L）。
//   游标不能为它停住（朴素方案 A 会 livelock：那一页可能**永远** KeepLocal ⇒ 它后面的变更永远取不到），
//   所以改成：**游标照旧推进，但那一版先在本地存下来**，用户随后裁决
//   （`merge` 合并这一页 / `take_remote` 采用远端 / `keep_local` 认下分歧 —— 三个都真的动数据）。
//
// ⚠️ 三条纪律（与 `page_conflicts` / `text_stale` 同族）：
//   1. **本地状态**：不同步、不进导出；别的设备有它自己的行；
//   2. **每页只留最新一条**（`page_id` 是主键，`INSERT OR REPLACE`）—— 它不是变更日志，规模有界；
//   3. 存的是**远端那一版整页 JSON 的明文**（与 `content_json` 同形态）：payload 在 `do_pull` 里
//      已经解过一次密，这里若再存密文，就等于把"这条痕还能不能读"绑死在当时那把钥匙上。
// =====================================================================================

/// 一页「未取回的远端版本」的读数（界面列表用；**不含 payload 本体** —— 那是大字段）。
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct PendingRemotePage {
    pub page_id: String,
    pub title: String,
    /// 远端那一版的 `seq`（服务端单调序号）。用户裁决时按它去落 `sync_seq`。
    pub seq: i64,
    pub remote_updated_at: i64,
    pub stashed_at: i64,
}

/// 列表 ＋ 总数（与 `StaleTextQueue` 同形：界面要能说"**还有 N 页**"，`pages` 只是这一批）。
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct PendingRemoteQueue {
    pub total: i64,
    pub pages: Vec<PendingRemotePage>,
}

/// 两份正文是不是**同一份文档**：**解析成值再比**（`serde_json` 的 `Map` 按键排序 ⇒
/// **键序不算数**），数组顺序算数（块的顺序是内容的一部分）。解析不了（坏 JSON）⇒ 退回逐字节比。
///
/// ★ 丙-⑤：为什么不能直接比字符串 —— 一份是**载荷原文**、一份是**落库后的形态**，
/// 序列化形态天然会差一点（键序 / 规范化；`mesh.rs` 那边的 `projection_of` 头注记着同一件事）。
/// 拿字节比会把"同一份文档"判成不同 ⇒ 假账照样记下来（第一版就是这么写的，一到重放就露馅）。
fn same_document(a: &str, b: &str) -> bool {
    match (
        serde_json::from_str::<serde_json::Value>(a),
        serde_json::from_str::<serde_json::Value>(b),
    ) {
        (Ok(x), Ok(y)) => x == y,
        _ => a == b,
    }
}

/// **本机现在那一版**与这一版远端是不是**同一页**（标题 ＋ 正文；正文按"同一份文档"比）。
///
/// ★★ 丙-⑤：**两处必须同一个口径**（所以是**一处实现**）：
///   · `stash_pending_remote` —— 一样就别记「待取回」（记了是一条用户点了没反应的**假账**）；
///   · `sync::apply_pulled_changes` 覆盖前那一刀快照 —— 一样就**没什么可保存的**：
///     本机那一版**并没有输**（真机收尾那轮读出来的：两台内容都是空的时候，读数照样说
///     "你本机那一版让给了远端" —— 不算撒谎，但一个字的 new information 都没有，
///     而状态行里这种话多了，用户就会开始**不看它**）。
/// ⚠️ 装饰字段（图标 / 封面 / 排序）不在比较范围内：判它要把整行读出来，见
///    `stash_pending_remote` 头注里那段代价说明。
pub(crate) fn same_page(cur: &DocContent, page: &crate::models::PageDetail) -> bool {
    cur.title == page.title && same_document(&cur.json, &page.content_json)
}

/// 把**这一版远端内容**存下来（页级保留本地那一条分支调用）。每页只留最新一条。
///
/// ★ 丙-⑤（2026-09-26）：**与本地同一份文档的那一版不记** —— 记了就是一条**假账**：
/// 用户点「采用服务端」实际是个 no-op（内容本来就一样），而清单永远挂着它，界面还会因此
/// 报一句"有 N 页等你裁决"。什么时候会走到这一格：**同一批重放**（收侧失败 ⇒ 水位没推 ⇒
/// 下一轮再拉一遍同一批），而老规矩"同一 `seq`／同一枚戳重放 ⇒ 保留本地"⇒ 每次都往这儿记一条。
/// ⚠️ 比的是**用户看得见的那两样**（标题 ＋ 正文，正文按"同一份文档"比，见 `same_document`）——
///    这一层能读的就是 `read()`（正文那两列只许经这一层读，见 `check-doc-content-access`）；
///    装饰字段（图标 / 封面 / 排序）的差异**不**在这里判：判它要把整行读出来，而多一次全行比较
///    换来的只是"少一条几乎不会发生的假账"。
/// ⚠️ 读不出来（该页刚被软删 / 读出错）⇒ **照旧记**（fail-open：宁可多一条痕，不许少一条）。
///
/// ★★ **返回值 = 这一版到底记下了没有**（`false` ＝ 与本地同一份文档 ⇒ 一行都没写）。
/// 为什么必须是返回值而不是只写一行日志：调用方要拿它决定"**要不要告诉用户有页等他裁决**"。
/// 拿"调用过"当"记下了"，界面就会报一句清单里**根本没有的账** —— 这条在网格那侧当场露馅过
/// （`mesh` 那条盘外招判据就是这么抓到的：清单是空的、而"另有 N 页等你裁决"照样说得出口）。
/// 口径与 `sync::UpsertApply` 同一条：**返回值先要说清"发生了什么"，再谈计数**。
pub fn stash_pending_remote(
    c: &Connection,
    page: &crate::models::PageDetail,
    seq: i64,
    now: i64,
) -> Result<bool, String> {
    if let Ok(Some(cur)) = read(c, &page.id) {
        if same_page(&cur, page) {
            return Ok(false);
        }
    }
    let payload = serde_json::to_string(page).map_err(|e| e.to_string())?;
    c.execute(
        "INSERT INTO pending_remote_pages (page_id, seq, title, payload, remote_updated_at, stashed_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(page_id) DO UPDATE SET
           seq = excluded.seq,
           title = excluded.title,
           payload = excluded.payload,
           remote_updated_at = excluded.remote_updated_at,
           stashed_at = excluded.stashed_at",
        params![page.id, seq, page.title, payload, page.updated_at, now],
    )
    .map_err(|e| e.to_string())?;
    Ok(true)
}

/// 待取回的远端版本队列（`limit` 由调用方夹住 —— 这是界面列表，不是批量作业）。
///
/// ⚠️ **2026-11-22**：只列**当前还存在且未删**的页 —— `pending_remote_pages` 是一张
/// 没有外键的暂存表；页被删/被清掉之后行还留着 ⇒ 界面会列出一堆"已经删掉的页"
/// （真机：37 条全部 `pages` 里已不存在）。这里用 JOIN 过滤，坏行不再进清单。
pub fn pending_remote_queue(c: &Connection, limit: usize) -> Result<PendingRemoteQueue, String> {
    let total: i64 = c
        .query_row(
            "SELECT COUNT(*) FROM pending_remote_pages p \
             JOIN pages pg ON pg.id = p.page_id WHERE pg.deleted_at IS NULL",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    let mut stmt = c
        .prepare(
            "SELECT p.page_id, p.title, p.seq, p.remote_updated_at, p.stashed_at
             FROM pending_remote_pages p
             JOIN pages pg ON pg.id = p.page_id
             WHERE pg.deleted_at IS NULL
             ORDER BY p.stashed_at DESC, p.page_id LIMIT ?1",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![limit as i64], |row| {
            Ok(PendingRemotePage {
                page_id: row.get(0)?,
                title: row.get(1)?,
                seq: row.get(2)?,
                remote_updated_at: row.get(3)?,
                stashed_at: row.get(4)?,
            })
        })
        .map_err(|e| e.to_string())?;
    let pages = rows
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(PendingRemoteQueue { total, pages })
}

/// 这一页**待取回**的那一版：`(seq, 整页 JSON)`。没有 ⇒ `Ok(None)`。
pub fn pending_remote_payload(
    c: &Connection,
    page_id: &str,
) -> Result<Option<(i64, String)>, String> {
    c.query_row(
        "SELECT seq, payload FROM pending_remote_pages WHERE page_id = ?1",
        params![page_id],
        |row| Ok((row.get::<_, i64>(0)?, row.get::<_, String>(1)?)),
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 清掉这一页待取回的那一版（裁决完 / 更新的远端版本已经应用过 ⇒ 旧的这条是陈的）。
///
/// ⚠️ **没存着就一次写库都不做**（绝大多数页面走这条，与 `clear_text_stale` 同一口径）。
pub fn clear_pending_remote(c: &Connection, page_id: &str) -> Result<(), String> {
    c.execute(
        "DELETE FROM pending_remote_pages WHERE page_id = ?1",
        params![page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// 这一页待取回那一版的 `seq`（`None` = 没有待取回的版本）。给 `do_pull` 判断"新应用的那一版是否已经比它新"用。
pub fn pending_remote_seq(c: &Connection, page_id: &str) -> Result<Option<i64>, String> {
    c.query_row(
        "SELECT seq FROM pending_remote_pages WHERE page_id = ?1",
        params![page_id],
        |row| row.get::<_, i64>(0),
    )
    .optional()
    .map_err(|e| e.to_string())
}

/// 标记这一页"有未推送改动"（`dirty = 1`）。
///
/// 为什么单独给一个函数：`dirty` 是**同步契约**的一部分（`merge` 的页级判定靠它保护本地未推送的编辑），
/// 而本文件是它的唯一主人（`write` 硬写 1、`upsert_remote` 硬写 0、`write_text` **故意不动**）。
/// B 的裁决路径需要第三处：**合并这一页之后，本地那一笔还没推上去的改动仍在**（产物里的本地块要靠它进 log）
/// ⇒ 必须把 `dirty` 重新置上（`apply_remote_page` 走的是"远端应用"那一支，会硬写 0）。
pub fn mark_page_dirty(c: &Connection, page_id: &str) -> Result<(), String> {
    c.execute("UPDATE pages SET dirty = 1 WHERE id = ?1", params![page_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

/// **采用远端**（整页、不走块级合并）：页级 LWW 的原样覆盖 —— 用户明确选择放弃本地那一版。
///
/// 与 `apply_remote_page` 的区别就是**不试块级合并**：那条路在"两端各改了不同块"时会保留两边的编辑，
/// 而这里用户要的是"就要远端这份"。
///
/// ⚠️ 三件事一起做，缺一不可：
///   ① 覆盖内容（`upsert_remote`：`sync_seq` 记远端的、`dirty` 硬写 0）；
///   ② 把这一页**未裁决的块级冲突一次性标掉** —— 那些痕记的是"旧本地版 vs 旧远端版"，
///      整页换成远端之后它们已经没有可裁决的对象了（留着会让"未决数量"永远归不了零）；
///   ③ 派生 FTS（与 `apply_remote_page` 一致）。
///
/// ⚠️ **调用方还要负责变更日志那一半**（把这一页还没推上去的本地改动丢掉）：那一层不属于本文件，
/// 见 `sync::resolve_pending_remote`（桌面）与 `platform/web.ts`（Web）的同名路径。
pub fn take_remote_page(
    c: &Connection,
    page: &crate::models::PageDetail,
    sync_seq: i64,
    from: Ingest,
) -> Result<(), String> {
    upsert_remote(c, page, sync_seq, from)?;
    derive_fts(c, &page.id, &page.title, &page.content_text)?;
    let now = crate::db::now_ms();
    c.execute(
        "UPDATE page_conflicts SET resolved_at = ?1, resolved_choice = ?2
         WHERE page_id = ?3 AND resolved_at IS NULL",
        params![now, conflict_choice_str(ConflictChoice::Remote), page.id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    /// ⭐ **2026-11-26（U4 前置真缺陷）**：空投影 vs 有正文的判定。
    #[test]
    fn projection_has_text_distinguishes_empty_from_text() {
        let empty = r#"{"root":{"children":[{"children":[],"text":"","type":"paragraph","version":1,"blockId":"empty-page"}]}}"#;
        assert!(!projection_has_text(empty), "空页根 ⇒ 没有正文");
        let with_text = r#"{"root":{"children":[{"children":[{"text":"第一行","type":"text"}],"type":"paragraph"}]}}"#;
        assert!(projection_has_text(with_text), "有字 ⇒ 有正文");
        assert!(!projection_has_text(r#"{"root":{"children":[]}}"#));
        assert!(!projection_has_text("not json"), "解析不了 ⇒ 当作没有");
        assert!(
            !projection_has_text(r#"{"root":{"children":[{"text":"   "}]}}"#),
            "全空白不算"
        );
    }

    /// ⭐ **2026-11-26**：**空投影不许覆盖非空正文** —— 真机现场是 B 重启后用空 CRDT 投影
    /// 把正文清成空页根（243B），还记成自己一笔 upsert。
    /// 变异：删掉 `write_page_projection` 里那段守卫 ⇒ 本判据红（content_json 被改成空）。
    #[test]
    fn empty_projection_must_not_clobber_non_empty_text() {
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE pages (
               id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '',
               content_json TEXT NOT NULL DEFAULT '', content_text TEXT NOT NULL DEFAULT '',
               kind TEXT NOT NULL DEFAULT 'page', text_stale INTEGER NOT NULL DEFAULT 0,
               deleted_at INTEGER
             );",
        )
        .unwrap();
        let good = r#"{"root":{"children":[{"children":[{"text":"第一行","type":"text"}],"type":"paragraph"}]}}"#;
        c.execute(
            "INSERT INTO pages (id, content_json, content_text) VALUES ('p1', ?1, '第一行')",
            rusqlite::params![good],
        )
        .unwrap();
        let empty = r#"{"root":{"children":[{"children":[],"text":"","type":"paragraph","blockId":"empty-page"}]}}"#;
        assert!(
            !write_page_projection(&c, "p1", empty).unwrap(),
            "空投影必须被拒"
        );
        let after: String = c
            .query_row("SELECT content_json FROM pages WHERE id='p1'", [], |r| {
                r.get(0)
            })
            .unwrap();
        assert_eq!(after, good, "正文必须一字不动地保留");
        let stale: i64 = c
            .query_row("SELECT text_stale FROM pages WHERE id='p1'", [], |r| {
                r.get(0)
            })
            .unwrap();
        assert_eq!(stale, 1, "必须置 text_stale，让人看得见这页待重建");
    }

    fn st(seq: i64, dirty: i64) -> Option<LocalState> {
        Some(LocalState { seq, dirty })
    }

    #[test]
    fn local_page_absent_takes_remote() {
        assert_eq!(merge(None, 7), MergeDecision::TakeRemote);
    }

    /// ⭐ **U4-B S2（2026-11-19）**：`lineage_compatible` 的四格真值表 ——
    /// 空 ⇒ 兼容（退回旧规则）；相等/子集/超集 ⇒ 兼容；**真分叉** ⇒ 只有这一格报不兼容。
    /// ⚠️ 这一条最容易被写歪的地方是"**超集**也被判成分叉" —— 那会让每次正常同步都不覆盖（livelock 风险）。
    #[test]
    fn lineage_compatible_only_rejects_true_divergence() {
        // ① 空/缺 ⇒ 兼容（"不知道" 不许当成"分叉"）
        assert!(lineage_compatible(None, "1,2"));
        assert!(lineage_compatible(Some(""), "1,2"));
        assert!(lineage_compatible(Some("  "), "1,2"));
        assert!(lineage_compatible(Some("1,2"), ""));
        // ② 相等（含顺序/空白/重复不同）⇒ 兼容
        assert!(lineage_compatible(Some("1,2"), "2,1"));
        assert!(lineage_compatible(Some(" 1 , 2 "), "1,2"));
        assert!(lineage_compatible(Some("1,1,2"), "1,2"));
        // ③ 子集 / 超集 ⇒ 兼容（"本机同步过对端那条树"的正常形态）
        assert!(lineage_compatible(Some("1"), "1,2"), "子集 ⇒ 兼容");
        assert!(lineage_compatible(Some("1,2,3"), "1,2"), "超集 ⇒ 兼容");
        // ④ 真分叉（各加了不同的 id）⇒ 不兼容 —— 只有这一格拒绝覆盖
        assert!(!lineage_compatible(Some("1,2,9"), "1,2,8"));
        assert!(!lineage_compatible(Some("9"), "8"));
        // ⑤ 坏形状：不猜、不还原 ⇒ 按字符串集合比（这里就是两个不相交的集合 ⇒ 不兼容）
        assert!(!lineage_compatible(Some("abc"), "def"));
    }

    #[test]
    fn dirty_local_wins_even_against_a_newer_seq() {
        // 「本地有未推送改动」优先于「远端 seq 更大」——这是保护用户刚改的内容那条。
        assert_eq!(merge(st(3, 1), 99), MergeDecision::KeepLocal);
    }

    #[test]
    fn already_synced_past_this_change_keeps_local() {
        assert_eq!(merge(st(10, 0), 9), MergeDecision::KeepLocal);
    }

    #[test]
    fn equal_seq_is_not_newer_so_remote_wins() {
        // 边界：`local_seq > remote_seq` 是**严格**大于 ⇒ 相等时远端覆盖（与搬运前一致）。
        assert_eq!(merge(st(9, 0), 9), MergeDecision::TakeRemote);
    }

    #[test]
    fn clean_and_behind_takes_remote() {
        assert_eq!(merge(st(4, 0), 5), MergeDecision::TakeRemote);
    }

    // ===== 阶段 1 · 块级合并（纯函数）=====================================================
    // 与前端 `src/lib/docContent.test.ts` 的 `docContent.mergeBlocks` 那组用例**逐条对应**：
    //   · 两端各改不同块 ⇒ 都保留        ↔ blocks_edited_on_different_sides_are_both_kept
    //   · 远端 rev 更大                   ↔ newer_remote_rev_takes_remote
    //   · 本地 rev 更大                   ↔ newer_local_rev_keeps_local
    //   · 内容逐字节相同（缺 rev）        ↔ identical_content_is_not_a_conflict…
    //   · rev 相等而内容不同              ↔ equal_rev_different_content_is_a_conflict
    //   · 缺 rev 且内容变了（反判据）     ↔ missing_rev_with_changed_content_must_be_a_conflict
    //   · 只在一侧的块                    ↔ block_only_on_one_side_is_kept
    //   · 顺序边界                        ↔ order_comes_from_the_page_level_winner…
    //   · 页级 KeepLocal 不许被块级推翻   ↔ page_level_keep_local_never_consults_blocks
    //   · 冲突带两侧原文                  ↔ conflict_carries_both_sides_so_the_ui_can_offer_recovery

    fn blk(id: &str, rev: Option<i64>, body: &str) -> BlockSnapshot {
        BlockSnapshot::new(id, rev, body)
    }

    /// 按 id 取结果里那一项（顺序无关的断言用它）。
    fn pick(o: &BlockMergeOutcome, id: &str) -> MergedBlock {
        o.blocks
            .iter()
            .find(|b| b.block_id == id)
            .expect("块不在结果里")
            .clone()
    }

    /// 结果的 id 顺序。
    fn ids(o: &BlockMergeOutcome) -> Vec<&str> {
        o.blocks.iter().map(|b| b.block_id.as_str()).collect()
    }

    #[test]
    fn blocks_edited_on_different_sides_are_both_kept() {
        // ★ 阶段 1 的**核心承诺**：两端各改不同的顶层块 ⇒ 两边的**内容**都必须保留。
        let local = vec![
            blk("b1", Some(2), "本地改过的 b1"),
            blk("b2", Some(1), "b2 原样"),
        ];
        let remote = vec![
            blk("b1", Some(1), "b1 原样"),
            blk("b2", Some(2), "远端改过的 b2"),
        ];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);

        assert_eq!(pick(&out, "b1").choice, BlockChoice::Local);
        assert_eq!(pick(&out, "b1").json, "本地改过的 b1");
        assert_eq!(pick(&out, "b2").choice, BlockChoice::Remote);
        assert_eq!(pick(&out, "b2").json, "远端改过的 b2");
        assert!(
            !out.has_conflicts(),
            "各改不同块不该产生冲突：{:?}",
            out.conflicts
        );
    }

    #[test]
    fn newer_remote_rev_takes_remote() {
        let local = vec![blk("b1", Some(3), "旧")];
        let remote = vec![blk("b1", Some(4), "新")];
        assert_eq!(
            merge_blocks(&local, &remote, MergeDecision::TakeRemote).blocks[0].json,
            "新"
        );
    }

    #[test]
    fn newer_local_rev_keeps_local() {
        let local = vec![blk("b1", Some(5), "本地更新")];
        let remote = vec![blk("b1", Some(4), "远端更旧")];
        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);
        assert_eq!(out.blocks[0].choice, BlockChoice::Local);
        assert_eq!(out.blocks[0].json, "本地更新");
        assert!(!out.has_conflicts());
    }

    #[test]
    fn identical_content_is_not_a_conflict_even_when_revs_are_missing() {
        // ★ 反判据第二条（回复信 §三）：老客户端"打开—原样保存"会剥掉 `blockRev` 而**内容未变** ——
        // 那次**不许**提示，否则提示会在每次同步冒出来 ⇒ 变成噪声 ⇒ 用户学会忽略 ⇒ 等于静默。
        let local = vec![blk("b1", Some(7), "一模一样")];
        let remote = vec![blk("b1", None, "一模一样")];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);

        assert_eq!(pick(&out, "b1").choice, BlockChoice::Identical);
        assert!(
            !out.has_conflicts(),
            "内容逐字节相同却提示了：{:?}",
            out.conflicts
        );
    }

    #[test]
    fn equal_rev_different_content_is_a_conflict() {
        // 并发同改同一块：两侧都从同一 base 加一 ⇒ 编号**必然相等**。
        let local = vec![blk("b1", Some(2), "我改的")];
        let remote = vec![blk("b1", Some(2), "他改的")];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);

        assert_eq!(
            pick(&out, "b1").choice,
            BlockChoice::Conflict(ConflictReason::SameRevDifferentContent)
        );
        assert_eq!(out.conflicts.len(), 1);
        assert_eq!(out.conflicts[0].local_json.as_deref(), Some("我改的"));
        assert_eq!(out.conflicts[0].remote_json.as_deref(), Some("他改的"));
    }

    #[test]
    fn missing_rev_with_changed_content_must_be_a_conflict() {
        // ★ 反判据第一条（§4 第 3 条）：造一份"老客户端产物"（`blockRev` 被剥掉）而内容**变了**
        // ⇒ **必须**走到裁定 (iii)（提示）。**若它静默按"最旧"处理（Local/Remote）⇒ 这条红。**
        for (l, r) in [
            (
                blk("b1", None, "老客户端改的"),
                blk("b1", Some(9), "新客户端的"),
            ),
            (
                blk("b1", Some(9), "新客户端的"),
                blk("b1", None, "老客户端改的"),
            ),
            (blk("b1", None, "甲"), blk("b1", None, "乙")),
        ] {
            let out = merge_blocks(&[l], &[r], MergeDecision::TakeRemote);
            let got = out.blocks[0].choice;
            assert_eq!(
                got,
                BlockChoice::Conflict(ConflictReason::MissingRev),
                "缺 rev 且内容变了却静默选边了：{got:?}"
            );
            assert!(got.is_conflict());
        }
    }

    #[test]
    fn block_only_on_one_side_is_kept() {
        // 已知边界 1：本片**不做块级删除 / 墓碑** ⇒ 只在一侧的块保留（判据把它钉住，
        // 免得将来有人顺手把它改成"消失"而没人发现）。
        let local = vec![
            blk("b1", Some(1), "共有"),
            blk("b-new", Some(1), "本地新块"),
        ];
        let remote = vec![
            blk("b1", Some(2), "远端改过"),
            blk("b-remote", Some(1), "远端新块"),
        ];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);

        assert_eq!(pick(&out, "b-new").choice, BlockChoice::OnlyLocal);
        assert_eq!(pick(&out, "b-remote").choice, BlockChoice::OnlyRemote);
        assert!(
            !out.has_conflicts(),
            "只在一侧的块不是冲突：{:?}",
            out.conflicts
        );
    }

    #[test]
    fn order_comes_from_the_page_level_winner_and_extras_are_appended() {
        // 已知边界 2（回复信 §二明确要求钉住）：**顺序 / 移动不参与合并** ——
        // 顺序取页级胜方那一侧，另一侧多出来的块按它自己的顺序**追加在表尾**。
        let local = vec![
            blk("l1", Some(1), "l1"),
            blk("l2", Some(1), "l2"),
            blk("l3", Some(1), "l3"),
        ];
        let remote = vec![blk("r1", Some(1), "r1"), blk("r2", Some(1), "r2")];

        // 页级胜方 = 本地 ⇒ 本地顺序在前，远端那两个追加在后。
        let keep_local_order = merge_blocks(&local, &remote, MergeDecision::KeepLocal);
        assert_eq!(ids(&keep_local_order), vec!["l1", "l2", "l3", "r1", "r2"]);

        // 页级胜方 = 远端 ⇒ 反过来。
        let take_remote_order = merge_blocks(&local, &remote, MergeDecision::TakeRemote);
        assert_eq!(ids(&take_remote_order), vec!["r1", "r2", "l1", "l2", "l3"]);
    }

    #[test]
    fn page_level_keep_local_never_consults_blocks() {
        // ④ 本地 `dirty` 仍优先 ⇒ 页级判定说"留本地"时，**整页都不动**，
        // 不许拿块级合并的结果去覆盖它（否则"本地刚改还没推"的东西会被拆开）。
        let local_blocks = vec![blk("b1", Some(1), "本地现状")];
        let remote_blocks = vec![blk("b1", Some(99), "远端更新")];

        // dirty=1 ⇒ 页级留本地
        assert_eq!(
            merge_page_and_blocks(st(3, 1), 99, &local_blocks, &remote_blocks),
            PageMerge::KeepLocal
        );

        // 干净且落后 ⇒ 页级用远端，这一支才做逐块比对
        match merge_page_and_blocks(st(3, 0), 99, &local_blocks, &remote_blocks) {
            PageMerge::Merged(out) => assert_eq!(out.blocks[0].json, "远端更新"),
            PageMerge::KeepLocal => panic!("干净且落后时不该留本地"),
        }
    }

    #[test]
    fn conflict_carries_both_sides_so_the_ui_can_offer_recovery() {
        // "冲突不许静默丢"：结果里必须**两侧原文都在**，UI 才有得"取回"。
        let local = vec![blk("b1", Some(2), "{\"v\":\"local\"}")];
        let remote = vec![blk("b1", Some(2), "{\"v\":\"remote\"}")];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);

        assert_eq!(out.conflicts.len(), 1);
        let c = &out.conflicts[0];
        assert_eq!(c.block_id, "b1");
        assert_eq!(c.local_json.as_deref(), Some("{\"v\":\"local\"}"));
        assert_eq!(c.remote_json.as_deref(), Some("{\"v\":\"remote\"}"));
        // 冲突那一项在 blocks 里的 json 是**本地现状占位**，不是裁决 —— 注释里写死了这条。
        assert_eq!(pick(&out, "b1").json, "{\"v\":\"local\"}");
    }

    #[test]
    fn empty_side_takes_the_other_side_whole() {
        let local: Vec<BlockSnapshot> = vec![];
        let remote = vec![blk("b1", Some(1), "甲的"), blk("b2", None, "乙的")];

        let out = merge_blocks(&local, &remote, MergeDecision::TakeRemote);
        assert_eq!(ids(&out), vec!["b1", "b2"]);
        assert!(out
            .blocks
            .iter()
            .all(|b| b.choice == BlockChoice::OnlyRemote));
        // ⚠️ 本页一侧整页为空时**不报冲突**：那不是"判不了"，是"另一侧全都有"。
        assert!(!out.has_conflicts());
    }

    // ===== 阶段 1 接线适配器（与前端 docContent.test.ts 的同名用例逐条对应）=================

    /// 一个**落盘 JSON 形态**的段落块（`blockId` 可选，`rev` 可选）。
    fn jblk(block_id: Option<&str>, rev: Option<i64>, body: &str) -> serde_json::Value {
        let mut node = serde_json::json!({
            "type": "paragraph",
            "children": [{ "type": "text", "text": body }],
        });
        if let Some(id) = block_id {
            node["blockId"] = serde_json::json!(id);
        }
        if let Some(rev) = rev {
            node["blockRev"] = serde_json::json!(rev);
        }
        node
    }

    fn jdoc(blocks: Vec<serde_json::Value>) -> String {
        serde_json::json!({ "root": { "children": blocks } }).to_string()
    }

    /// 合并产物里每块的正文（断言用）。
    fn bodies_of(doc_json: &str) -> Vec<String> {
        let doc: serde_json::Value = serde_json::from_str(doc_json).unwrap();
        doc.pointer("/root/children")
            .and_then(|c| c.as_array())
            .map(|items| {
                items
                    .iter()
                    .map(|n| {
                        n.pointer("/children/0/text")
                            .and_then(|t| t.as_str())
                            .unwrap_or_default()
                            .to_string()
                    })
                    .collect()
            })
            .unwrap_or_default()
    }

    /// 合并产物里每块的 rev（`None` = 字段不在）。
    fn revs_of(doc_json: &str) -> Vec<Option<i64>> {
        let doc: serde_json::Value = serde_json::from_str(doc_json).unwrap();
        doc.pointer("/root/children")
            .and_then(|c| c.as_array())
            .map(|items| items.iter().map(crate::block_rev::block_rev_of).collect())
            .unwrap_or_default()
    }

    #[test]
    fn block_snapshots_splits_and_drops_rev() {
        let blocks = block_snapshots(&jdoc(vec![
            jblk(Some("b1"), Some(3), "甲"),
            jblk(Some("b2"), None, "乙"),
        ]))
        .expect("应当能拆出块表");
        assert_eq!(
            blocks
                .iter()
                .map(|b| b.block_id.as_str())
                .collect::<Vec<_>>(),
            vec!["b1", "b2"]
        );
        assert_eq!(
            blocks.iter().map(|b| b.rev).collect::<Vec<_>>(),
            vec![Some(3), None]
        );
        assert!(!blocks[0].json.contains("blockRev"), "片段里不许带 rev");
    }

    #[test]
    fn block_snapshots_bails_when_a_block_has_no_identity() {
        // 老内容（还没补种身份）⇒ 不合并，回落今天的行为。
        assert!(block_snapshots(&jdoc(vec![
            jblk(Some("b1"), Some(1), "甲"),
            jblk(None, None, "乙")
        ]))
        .is_none());
        assert!(block_snapshots(&jdoc(vec![jblk(Some(""), Some(1), "甲")])).is_none());
    }

    #[test]
    fn block_snapshots_bails_on_dirty_json() {
        for bad in [
            "not json",
            "{}",
            "{\"root\":null}",
            "{\"root\":{\"children\":\"nope\"}}",
        ] {
            assert!(block_snapshots(bad).is_none(), "{bad} 应当拆不出来");
        }
    }

    #[test]
    fn apply_block_snapshots_writes_rev_back() {
        let merged = apply_block_snapshots(
            &jdoc(vec![jblk(Some("b1"), Some(1), "旧")]),
            &[
                MergedBlock {
                    block_id: "b1".into(),
                    choice: BlockChoice::Local,
                    json: crate::block_rev::canonical_content(&jblk(Some("b1"), None, "新")),
                    rev: Some(7),
                },
                MergedBlock {
                    block_id: "b9".into(),
                    choice: BlockChoice::OnlyRemote,
                    json: crate::block_rev::canonical_content(&jblk(Some("b9"), None, "新块")),
                    rev: None,
                },
            ],
        )
        .expect("应当能装回去");

        assert_eq!(bodies_of(&merged), vec!["新", "新块"]);
        assert_eq!(revs_of(&merged), vec![Some(7), None]);
    }

    #[test]
    fn merge_remote_content_keeps_both_sides_edits() {
        let local = jdoc(vec![
            jblk(Some("b1"), Some(2), "A 改的"),
            jblk(Some("b2"), Some(1), "b2 原始"),
        ]);
        let remote = jdoc(vec![
            jblk(Some("b1"), Some(1), "b1 原始"),
            jblk(Some("b2"), Some(2), "B 改的"),
        ]);

        let RemoteMerge::Merged { json: merged, .. } = merge_remote_content(&local, &remote) else {
            panic!("两端各改不同块 ⇒ 必须能合");
        };

        assert_eq!(bodies_of(&merged), vec!["A 改的", "B 改的"]);
        assert_eq!(revs_of(&merged), vec![Some(2), Some(2)]);
    }

    #[test]
    fn merge_remote_content_reports_conflicts_separately_from_not_applicable() {
        // ★ 三种结果必须分得开：**有冲突**（要留痕）≠**没什么可合**（老内容 / 脏 JSON）。
        //   用 `Option` 的时候这两者是一回事 —— 那正是"静默"的来源。
        match merge_remote_content(
            &jdoc(vec![jblk(Some("b1"), Some(2), "我改的")]),
            &jdoc(vec![jblk(Some("b1"), Some(2), "他改的")]),
        ) {
            RemoteMerge::Conflicted(conflicts) => {
                assert_eq!(conflicts.len(), 1);
                assert_eq!(conflicts[0].reason, ConflictReason::SameRevDifferentContent);
                assert_eq!(
                    conflicts[0]
                        .local_json
                        .as_deref()
                        .map(|j| j.contains("我改的")),
                    Some(true)
                );
                assert_eq!(
                    conflicts[0]
                        .remote_json
                        .as_deref()
                        .map(|j| j.contains("他改的")),
                    Some(true)
                );
            }
            other => panic!("同 rev 不同内容应当是冲突，实际 {other:?}"),
        }
        // 任一侧缺 rev ⇒ 也是冲突（判不了就不判）
        assert!(matches!(
            merge_remote_content(
                &jdoc(vec![jblk(Some("b1"), None, "我改的")]),
                &jdoc(vec![jblk(Some("b1"), Some(5), "他的")]),
            ),
            RemoteMerge::Conflicted(_)
        ));
        // 老内容缺身份 ⇒ **不是冲突**，是"没什么可合"
        assert_eq!(
            merge_remote_content(
                &jdoc(vec![jblk(None, None, "老")]),
                &jdoc(vec![jblk(Some("b1"), Some(1), "新")]),
            ),
            RemoteMerge::NotApplicable
        );
    }

    #[test]
    fn merge_remote_content_output_survives_assign_block_revs() {
        // 承重：合并产物是"下一次保存的 baseline"。物化时丢了 rev ⇒ assign_block_revs 会把每块
        // 当成"老客户端产物"重新盖 0/1 ⇒ rev 倒退 ⇒ 下一次合并的胜负判断就错了。
        let local = jdoc(vec![
            jblk(Some("b1"), Some(4), "A 改的"),
            jblk(Some("b2"), Some(1), "b2 原始"),
        ]);
        let remote = jdoc(vec![
            jblk(Some("b1"), Some(1), "b1 原始"),
            jblk(Some("b2"), Some(5), "B 改的"),
        ]);
        let RemoteMerge::Merged { json: merged, .. } = merge_remote_content(&local, &remote) else {
            panic!("应当能合");
        };

        let stamped = crate::block_rev::assign_block_revs(&merged, &merged);
        assert_eq!(revs_of(&stamped), vec![Some(4), Some(5)]);
        assert_eq!(bodies_of(&stamped), vec!["A 改的", "B 改的"]);
    }

    /// 冲突留痕那几个入口用的连接：**走仓库自己的建库路径**（真 schema）。
    ///
    /// ⚠️ 别图省事手抄两张最小表：`resolve_page_conflict` 里有 `derive`（FTS ＋ 块图），
    /// 手抄的 schema 少了那几张表就会在 `derive` 上炸 —— 那测的就是"另一套 schema"了
    /// （`versions.rs` 的 `test_conn` 记过同一条教训）。
    fn conflict_conn(tag: &str) -> (Connection, std::path::PathBuf) {
        let dir =
            std::env::temp_dir().join(format!("shuyonote-conflicts-{tag}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(crate::db::spaces_dir(&dir)).unwrap();
        drop(crate::db::open_meta_conn_at(&dir).unwrap());
        let c = crate::db::open_space_conn_at("s1", &dir).unwrap();
        crate::sync::set_meta_state(&c, "device_id", "test-device").unwrap();
        (c, dir)
    }

    fn insert_conflict_page(c: &Connection, id: &str, json: &str) {
        c.execute(
            "INSERT INTO pages (id, workspace_id, title, content_json, content_text, kind, created_at, updated_at, deleted_at, dirty)
             VALUES (?1, 's1', '页', ?2, '', 'page', 0, 0, NULL, 0)",
            rusqlite::params![id, json],
        )
        .unwrap();
    }

    /// ★ 冲刺 §13.3 第 1 条（2026-09-23 第 49 轮）：**投影写回** —— 写列 ＋ 当场重建块图 ＋ 打「待重建」，
    /// 而且**不是保存**（不动 `dirty`、一条版本历史都不加）。
    #[test]
    fn write_page_projection_closes_the_projection_lag_without_saving() {
        let (c, dir) = conflict_conn("projection");
        let old = jdoc(vec![jblk(Some("b1"), Some(1), "旧的")]);
        let new = jdoc(vec![
            jblk(Some("b1"), Some(1), "旧的"),
            jblk(Some("b2"), Some(1), "刚并进来的"),
        ]);
        insert_conflict_page(&c, "p1", &old);

        assert!(
            write_page_projection(&c, "p1", &new).unwrap(),
            "内容变了 ⇒ 必须真的写（不然反链/导出要等下一次保存才跟上）"
        );
        let (json, stale, dirty): (String, i64, i64) = c
            .query_row(
                "SELECT content_json, COALESCE(text_stale, 0), dirty FROM pages WHERE id = 'p1'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .unwrap();
        assert_eq!(json, new, "投影必须**当场**跟上（这就是「少走的那一步」）");
        assert_eq!(
            stale, 1,
            "正文那一半要留痕（补算器在打开页面时按编辑器语义算）"
        );
        assert_eq!(
            dirty, 0,
            "★ **不是保存**：标脏就会把刚收下的对端内容当本机改动推上去"
        );
        let blocks: i64 = c
            .query_row(
                "SELECT COUNT(*) FROM blocks WHERE page_id = 'p1'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(
            blocks, 2,
            "块图要**当场**重建（桌面是物化表；Web 才是按需扫列）"
        );
        let versions: i64 = c
            .query_row("SELECT COUNT(*) FROM page_versions", [], |r| r.get(0))
            .unwrap();
        assert_eq!(versions, 0, "不是保存 ⇒ 一条版本历史都不加");

        // 页面不存在 ⇒ `false`（"无事可做"不是错误 —— 与 `clear_pending_page_states` 同一口径）
        assert!(!write_page_projection(&c, "nope", &new).unwrap());
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ 没变就不写：内容与库里那份相同 ⇒ **一次写库都不做**（连「待重建」都不打、块图也不重建）。
    #[test]
    fn write_page_projection_is_a_no_op_when_unchanged() {
        let (c, dir) = conflict_conn("projection-noop");
        let same = jdoc(vec![jblk(Some("b1"), Some(1), "一样")]);
        insert_conflict_page(&c, "p1", &same);

        assert!(
            !write_page_projection(&c, "p1", &same).unwrap(),
            "内容没变 ⇒ 无事可做（返回 false，不写库）"
        );
        let stale: i64 = c
            .query_row(
                "SELECT COALESCE(text_stale, 0) FROM pages WHERE id = 'p1'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(stale, 0, "没变连「待重建」都不许打（那会让补算器白跑一趟）");
        let blocks: i64 = c
            .query_row(
                "SELECT COUNT(*) FROM blocks WHERE page_id = 'p1'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(blocks, 0, "块图也不许被重建（白干）");
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ 数据库页排除：那类页的内容 ＝ 列名 ＋ 行 ＋ 规则（在别的表/视图侧）⇒ 写回是**有损**的
    /// （与 `mark_text_stale` 同一条实测撞过的坑）。
    #[test]
    fn write_page_projection_skips_database_pages() {
        let (c, dir) = conflict_conn("projection-db");
        c.execute(
            "INSERT INTO pages (id, workspace_id, title, content_json, content_text, kind, created_at, updated_at, deleted_at, dirty) \
             VALUES ('db1', 's1', '数据库页', '{}', '行文本', 'database', 0, 0, NULL, 0)",
            [],
        )
        .unwrap();
        assert!(
            !write_page_projection(&c, "db1", &jdoc(vec![jblk(Some("b1"), Some(1), "x")])).unwrap(),
            "数据库页 ⇒ 不写（`false` ＝ 无事可做）"
        );
        let (json, stale): (String, i64) = c
            .query_row(
                "SELECT content_json, COALESCE(text_stale, 0) FROM pages WHERE id = 'db1'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .unwrap();
        assert_eq!(json, "{}", "数据库页的内容列不许被投影覆盖");
        assert_eq!(stale, 0, "也不许打「待重建」—— 补算器会把行文本抹掉");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn replace_block_content_swaps_one_block_only() {
        let doc = jdoc(vec![
            jblk(Some("b1"), Some(1), "旧"),
            jblk(Some("b2"), Some(1), "别动"),
        ]);
        let out =
            replace_block_content(&doc, "b1", &jblk(Some("b1"), None, "新").to_string()).unwrap();
        assert_eq!(bodies_of(&out), vec!["新", "别动"]);
        // 块不在这一版里 ⇒ None（裁决时据此拒绝，而不是悄悄什么都不做）
        assert!(replace_block_content(&doc, "nope", "{}").is_none());
        assert!(replace_block_content("not json", "b1", "{}").is_none());
    }

    #[test]
    fn conflicts_are_recorded_listed_and_deduped() {
        let (c, dir) = conflict_conn("list");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(2), "我改的")]));

        let conflict = BlockConflict {
            block_id: "b1".into(),
            reason: ConflictReason::SameRevDifferentContent,
            local_json: Some(jblk(Some("b1"), None, "我改的").to_string()),
            remote_json: Some(jblk(Some("b1"), None, "他改的").to_string()),
        };
        record_page_conflicts(&c, "p1", &[conflict.clone()]).unwrap();
        // 同一页同一块再来一次 ⇒ **覆盖**（不堆积）
        record_page_conflicts(&c, "p1", &[conflict]).unwrap();

        let rows = unresolved_page_conflicts(&c, "p1").unwrap();
        assert_eq!(rows.len(), 1, "同一 (page, block) 的未决记录只该有一条");
        assert_eq!(rows[0].block_id, "b1");
        assert_eq!(rows[0].reason, "same-rev-different-content");
        assert!(rows[0].local_json.contains("我改的"));
        assert!(rows[0].remote_json.contains("他改的"));
        assert_eq!(rows[0].resolved_at, None);
        // 别的页不受影响
        assert!(unresolved_page_conflicts(&c, "p2").unwrap().is_empty());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn resolving_a_conflict_writes_the_chosen_side_with_a_new_rev() {
        let (c, dir) = conflict_conn("resolve");
        let current = jdoc(vec![
            jblk(Some("b1"), Some(3), "远端赢了的那版"),
            jblk(Some("b2"), Some(0), "别动"),
        ]);
        insert_conflict_page(&c, "p1", &current);
        record_page_conflicts(
            &c,
            "p1",
            &[BlockConflict {
                block_id: "b1".into(),
                reason: ConflictReason::SameRevDifferentContent,
                local_json: Some(jblk(Some("b1"), None, "我原来改的").to_string()),
                remote_json: Some(jblk(Some("b1"), None, "远端赢了的那版").to_string()),
            }],
        )
        .unwrap();
        let id = unresolved_page_conflicts(&c, "p1").unwrap()[0].id.clone();

        // 裁决"留本地" ⇒ 该块换回本地那一版，并且**盖了新 rev**（maxSeen(3)+1 = 4）
        resolve_page_conflict(&c, &id, ConflictChoice::Local).unwrap();

        let json: String = c
            .query_row("SELECT content_json FROM pages WHERE id = 'p1'", [], |r| {
                r.get(0)
            })
            .unwrap();
        assert_eq!(bodies_of(&json), vec!["我原来改的", "别动"]);
        assert_eq!(revs_of(&json), vec![Some(4), Some(0)]);
        // 裁决 = 一笔本地编辑（要被推上去）
        let dirty: i64 = c
            .query_row("SELECT dirty FROM pages WHERE id = 'p1'", [], |r| r.get(0))
            .unwrap();
        assert_eq!(dirty, 1);
        // 标成已决，不再出现在未决列表里
        assert!(unresolved_page_conflicts(&c, "p1").unwrap().is_empty());
        // 已决的再裁决 ⇒ 报错（不静默成功）
        assert!(resolve_page_conflict(&c, &id, ConflictChoice::Remote).is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ⭐ **2026-12-01（U4 尾巴②）**：裁决成功之后**清掉该页待并状态**；
    /// 未裁决时**不许清**（那会把还没裁决的远端版本丢掉）。
    #[test]
    fn resolving_a_conflict_clears_pending_states_only_after_decision() {
        let (c, dir) = conflict_conn("resolve-pending");
        let current = jdoc(vec![jblk(Some("b1"), Some(3), "现状")]);
        insert_conflict_page(&c, "p1", &current);
        let bytes = vec![1u8, 2, 3];
        crate::page_crdt::put_pending_state(&c, "p1", 42, &bytes, 0).unwrap();
        assert_eq!(
            crate::page_crdt::read_pending_states(&c, "p1")
                .unwrap()
                .len(),
            1
        );

        record_page_conflicts(
            &c,
            "p1",
            &[BlockConflict {
                block_id: "b1".into(),
                reason: ConflictReason::SameRevDifferentContent,
                local_json: Some(jblk(Some("b1"), None, "A-13").to_string()),
                remote_json: Some(jblk(Some("b1"), None, "B-13").to_string()),
            }],
        )
        .unwrap();
        // 只是"记了一条冲突" ⇒ 待并**不该**被清
        assert_eq!(
            crate::page_crdt::read_pending_states(&c, "p1")
                .unwrap()
                .len(),
            1,
            "未裁决时清 pending 会丢掉还没裁决的远端版本"
        );

        let id = unresolved_page_conflicts(&c, "p1").unwrap()[0].id.clone();
        resolve_page_conflict(&c, &id, ConflictChoice::Local).unwrap();
        assert!(
            crate::page_crdt::read_pending_states(&c, "p1")
                .unwrap()
                .is_empty(),
            "裁决成功后，该页的待并状态应当被清掉（否则每次打开都要再判一遍）"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn stamp_block_revs_stamps_on_a_real_page_row() {
        // 保存路径的盖章入口：**真表**（只建 `read` 用到的那几列；`read` 的谓词另有判据覆盖）。
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE pages (
               id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '',
               content_json TEXT NOT NULL DEFAULT '', content_text TEXT NOT NULL DEFAULT '',
               deleted_at INTEGER
             );",
        )
        .unwrap();
        let old = jdoc(vec![
            jblk(Some("b1"), None, "原始一"),
            jblk(Some("b2"), None, "原始二"),
        ]);
        c.execute(
            "INSERT INTO pages (id, title, content_json, content_text) VALUES ('p1','标题',?1,'')",
            rusqlite::params![old],
        )
        .unwrap();

        // 改一块再保存 ⇒ 改过的那块 `max+1 (=1)`，没改的那块盖 `0`（"有身份 ⇒ 一定有 rev"）
        let next = jdoc(vec![
            jblk(Some("b1"), None, "改过"),
            jblk(Some("b2"), None, "原始二"),
        ]);
        let stamped = stamp_block_revs(&c, "p1", &next).unwrap();

        assert_eq!(revs_of(&stamped), vec![Some(1), Some(0)]);
        assert_eq!(bodies_of(&stamped), vec!["改过", "原始二"]);
    }

    #[test]
    fn stamp_block_revs_on_a_missing_page_returns_input_unchanged() {
        // 页面不存在 ⇒ `read` 给 `None` ⇒ baseline 空 ⇒ 所有块按"新块"盖 1（**不抛**）。
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch("CREATE TABLE pages (id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', content_json TEXT NOT NULL DEFAULT '', content_text TEXT NOT NULL DEFAULT '', deleted_at INTEGER);").unwrap();
        let next = jdoc(vec![jblk(Some("b1"), None, "新")]);
        assert_eq!(
            revs_of(&stamp_block_revs(&c, "nope", &next).unwrap()),
            vec![Some(1)]
        );
    }

    #[test]
    fn write_text_touches_only_the_text() {
        // 阶段 1 · 正文文本的本地修复：**只动 content_text** —— `content_json` 与 `dirty` 都不许动
        //（它不是用户编辑；标脏会把它当成一笔本地改动推上去）。
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE pages (
               id TEXT PRIMARY KEY, content_json TEXT NOT NULL DEFAULT '',
               content_text TEXT NOT NULL DEFAULT '', dirty INTEGER NOT NULL DEFAULT 0,
               updated_at INTEGER NOT NULL DEFAULT 0
             );",
        )
        .unwrap();
        c.execute(
            "INSERT INTO pages (id, content_json, content_text, dirty, updated_at) VALUES ('p1', '{\"root\":{\"children\":[]}}', '旧文本', 0, 7)",
            [],
        )
        .unwrap();

        write_text(&c, "p1", "新文本").unwrap();

        let (json, text, dirty, updated): (String, String, i64, i64) = c
            .query_row(
                "SELECT content_json, content_text, dirty, updated_at FROM pages WHERE id = 'p1'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
            )
            .unwrap();
        assert_eq!(text, "新文本");
        assert_eq!(json, "{\"root\":{\"children\":[]}}", "正文修复不许动内容");
        assert_eq!(dirty, 0, "正文修复不是本地编辑（标脏会被推上去）");
        assert_eq!(updated, 7, "正文修复不许改 updated_at（那是内容的时间戳）");
    }

    // ===== 2026-09-22 回信（macOS / AMD 抓到的两条）=======================================

    /// ★ **同内容、不同 rev ⇒ 收敛到两者较大的那个**（macOS 给的名字，逐字）。
    ///
    /// 老写法 `l.rev.or(r.rev)` 是"本地优先"：本地那个更旧的 rev 被留下 ⇒ 本地下一次编辑从更低的
    /// 基线加一 ⇒ 编号追不上远端已经见过的编号 ⇒ **远端更旧的编辑会在随后一次合并里静默赢过本地的新编辑**。
    #[test]
    fn identical_content_with_divergent_revs_converges_to_max() {
        for (l, r, want) in [
            (Some(2), Some(4), Some(4)),
            (Some(4), Some(2), Some(4)),
            (Some(7), None, Some(7)),
            (None, None, None),
        ] {
            let out = merge_blocks(
                &[blk("b1", l, "逐字一样")],
                &[blk("b1", r, "逐字一样")],
                MergeDecision::TakeRemote,
            );
            assert_eq!(
                pick(&out, "b1").choice,
                BlockChoice::Identical,
                "l={l:?} r={r:?}"
            );
            assert_eq!(
                pick(&out, "b1").rev,
                want,
                "l={l:?} r={r:?} 必须取较大的 rev（不许本地优先）"
            );
            assert!(
                !out.has_conflicts(),
                "内容逐字相同不该提示：{:?}",
                out.conflicts
            );
        }
    }

    /// ★ 承重（macOS 给的 trace，端到端）：那条 max 不是"顺手取个大值"，它决定下一次合并**是提示还是静默**。
    ///
    /// A 的 b1 已到 4，B 只有 2（内容一样）；B 收到远端后必须把 4 记下来。
    /// 之后 A、B 各改这一块 ⇒ 两边都盖 5 ⇒ 下一次合并落进"同 rev 不同内容"⇒ **提示**。
    /// 若 B 停在 2（老写法），B 改出来的是 3 < A 的 5 ⇒ A 静默赢、B 的编辑没了。
    #[test]
    fn max_rev_keeps_the_next_local_edit_visible_instead_of_losing_it() {
        let b_local = jdoc(vec![jblk(Some("b1"), Some(2), "一样")]);
        let a_remote = jdoc(vec![jblk(Some("b1"), Some(4), "一样")]);

        let RemoteMerge::Merged { json: merged, .. } = merge_remote_content(&b_local, &a_remote)
        else {
            panic!("同内容应当算 identical（合得上）");
        };
        assert_eq!(
            revs_of(&merged),
            vec![Some(4)],
            "B 这边必须把 4 记下来（不是 2）"
        );

        // 之后各自改这一块：A 从 4 加一到 5；B 从**合并产物的 4** 加一到 5（两份实现是同一个纯函数）。
        let a_next = crate::block_rev::assign_block_revs(
            &a_remote,
            &jdoc(vec![jblk(Some("b1"), None, "A 改的")]),
        );
        let b_next = crate::block_rev::assign_block_revs(
            &merged,
            &jdoc(vec![jblk(Some("b1"), None, "B 改的")]),
        );
        assert_eq!(revs_of(&a_next), vec![Some(5)]);
        assert_eq!(revs_of(&b_next), vec![Some(5)]);

        // ⇒ 下一次合并：同 rev、不同内容 ⇒ **冲突（看得见）**，不是"远端静默赢"。
        match merge_remote_content(&b_next, &a_next) {
            RemoteMerge::Conflicted(c) => {
                assert_eq!(c[0].reason, ConflictReason::SameRevDifferentContent)
            }
            other => panic!("应当提示冲突，实际 {other:?}"),
        }
    }

    /// ★ **`rev == 0` 的语义**（macOS §二 要求把三条钉在一起）：0 = **"老到不能再老"**，
    /// 不是"判不了"，也不是"新版本"。⇒ 明确的远端 rev 3 赢它，且**不弹提示**（老块没被谁改过）。
    #[test]
    fn legacy_zero_rev_block_loses_to_explicit_remote_rev() {
        let out = merge_blocks(
            &[blk("b1", Some(0), "老内容")],
            &[blk("b1", Some(3), "远端改过的")],
            MergeDecision::TakeRemote,
        );
        assert_eq!(pick(&out, "b1").choice, BlockChoice::Remote);
        assert_eq!(pick(&out, "b1").json, "远端改过的");
        assert_eq!(
            pick(&out, "b1").rev,
            Some(3),
            "合并后这一块的 rev 变成远端那个（≥1）"
        );
        assert!(!out.has_conflicts(), "0 是『最旧』不是『判不了』⇒ 不许提示");

        // ③ 0 绝不是"新版本"：改过的块一定拿到 **≥1**（`maxSeen + 1`），本层不会写出新的 0。
        let stamped = crate::block_rev::assign_block_revs(
            &jdoc(vec![jblk(Some("b1"), Some(0), "老")]),
            &jdoc(vec![jblk(Some("b1"), None, "改了")]),
        );
        assert_eq!(revs_of(&stamped), vec![Some(1)]);
    }

    /// ★ **嵌套层的 `blockRev`**（macOS §四 (d)）：本层的口径是"`blockRev` 是管道、哪一层都不是内容"
    /// ⇒ 比较时任意层级都剥掉；**物化产物里嵌层的同名字段也会消失**（今天的已知边界，钉在这里，
    /// 免得将来有人以为它是"内容"而被静默改掉）。内容本身一个字节都不许动。
    #[test]
    fn materialization_drops_nested_block_rev_and_keeps_content() {
        let nested = serde_json::json!({
            "type": "quote", "blockId": "b1",
            "children": [{ "type": "paragraph", "blockId": "nested-1", "blockRev": 9,
                           "children": [{ "type": "text", "text": "引用里的字" }] }],
        });
        let merged = apply_block_snapshots(
            &jdoc(vec![nested.clone()]),
            &[MergedBlock {
                block_id: "b1".into(),
                choice: BlockChoice::Identical,
                json: crate::block_rev::canonical_content(&nested),
                rev: Some(4),
            }],
        )
        .expect("应当能装回去");

        let doc: serde_json::Value = serde_json::from_str(&merged).unwrap();
        assert_eq!(
            doc.pointer("/root/children/0/blockRev")
                .and_then(|v| v.as_i64()),
            Some(4)
        );
        assert!(
            doc.pointer("/root/children/0/children/0/blockRev")
                .is_none(),
            "嵌层同名键会被剥掉（今天的边界）"
        );
        assert_eq!(
            doc.pointer("/root/children/0/children/0/blockId")
                .and_then(|v| v.as_str()),
            Some("nested-1"),
            "嵌层的**内容**（身份、文字）一个都不许动"
        );
        assert_eq!(
            doc.pointer("/root/children/0/children/0/children/0/text")
                .and_then(|v| v.as_str()),
            Some("引用里的字")
        );
    }

    // ===== 2026-09-22：apply 的返回值 / 正文与 FTS / 已知边界 ==============================

    fn remote_page(id: &str, json: &str, text: &str) -> crate::models::PageDetail {
        crate::models::PageDetail {
            id: id.into(),
            workspace_id: "s1".into(),
            parent_id: None,
            title: "页".into(),
            content_json: json.into(),
            content_text: text.into(),
            cover: String::new(),
            icon: String::new(),
            cover_height: 300,
            cover_pos: 50.0,
            kind: "page".into(),
            sort_order: 0.0,
            created_at: 0,
            updated_at: 0,
            // ⭐ U4-B S1：夹具默认空（＝"不知道"）
            lineage_fp: String::new(),
        }
    }

    /// ★ **"关掉提示" ≠ "已裁决"**（AMD 2026-09-22，`conflict-banner.reply-1` §二②）：今天的提示条**没有关闭动作**
    /// （没有未决记录时它自己消失）⇒ 等价的可测形态是：**只有 `resolved_at` 被写上，才会让这一行从"未决"里消失**。
    /// 别的一切都不许动这个计数：再落一次同样的冲突（重连 / 重放那一格）、页面被写、重复读 —— 都不许涨也不许掉。
    #[test]
    fn only_a_real_resolution_changes_the_unresolved_count() {
        let (c, dir) = conflict_conn("unresolved-count");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(2), "我改的")]));
        let conflict = BlockConflict {
            block_id: "b1".into(),
            reason: ConflictReason::SameRevDifferentContent,
            local_json: Some(jblk(Some("b1"), None, "我改的").to_string()),
            remote_json: Some(jblk(Some("b1"), None, "他改的").to_string()),
        };

        let unresolved = |c: &Connection| unresolved_page_conflicts(c, "p1").unwrap().len();
        // ① 第一次应用 ⇒ 1 条未决
        apply_remote_page(
            &c,
            &remote_page(
                "p1",
                &jdoc(vec![jblk(Some("b1"), Some(2), "他改的")]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert_eq!(unresolved(&c), 1);

        // ② 重连 / 重放同一格 ⇒ **不增长**（"同一 (页, 块) 覆盖不堆积"）
        record_page_conflicts(&c, "p1", &[conflict.clone()]).unwrap();
        record_page_conflicts(&c, "p1", &[conflict.clone()]).unwrap();
        assert_eq!(unresolved(&c), 1, "重放同一冲突不许把未决记录堆起来");

        // ③ 这一页被写（保存 / 合并 / 正文修复都不是"裁决"）⇒ 计数不动
        let cur = read(&c, "p1").unwrap().unwrap();
        write(&c, "p1", &cur, crate::db::now_ms()).unwrap();
        assert_eq!(unresolved(&c), 1, "写页面不是裁决");

        // ④ 重复读 ⇒ 计数不动（"未决计数永远查得到"）
        assert_eq!(unresolved(&c), 1);
        assert_eq!(unresolved(&c), 1);

        // ⑤ **只有**真裁决会变（0）—— 这一条就是"关闭动作不许写 resolved_at"的等价形态
        let id = unresolved_page_conflicts(&c, "p1").unwrap()[0].id.clone();
        resolve_page_conflict(&c, &id, ConflictChoice::Remote).unwrap();
        assert_eq!(unresolved(&c), 0);
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ **"留痕 ≠ 已裁决"**（AMD 要求）：远端应用这一步必须**把"有未裁决冲突"交回来**
    /// —— 调用方（同步那一层）不许只能靠"再去查一次表"才知道。
    #[test]
    fn apply_remote_page_reports_unresolved_conflicts() {
        let (c, dir) = conflict_conn("apply-report");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(2), "我改的")]));

        let conflicted = apply_remote_page(
            &c,
            &remote_page(
                "p1",
                &jdoc(vec![jblk(Some("b1"), Some(2), "他改的")]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        match conflicted {
            RemoteMerge::Conflicted(cf) => assert_eq!(cf.len(), 1),
            other => panic!("同 rev 不同内容 ⇒ 必须回报冲突，实际 {other:?}"),
        }
        assert_eq!(
            unresolved_page_conflicts(&c, "p1").unwrap().len(),
            1,
            "而且必须留痕"
        );

        // 另一个页面：两端各改不同块 ⇒ 回报 `Merged`（没有冲突要裁决）
        insert_conflict_page(
            &c,
            "p2",
            &jdoc(vec![
                jblk(Some("b1"), Some(2), "A 改的"),
                jblk(Some("b2"), Some(1), "b2 原始"),
            ]),
        );
        let merged = apply_remote_page(
            &c,
            &remote_page(
                "p2",
                &jdoc(vec![
                    jblk(Some("b1"), Some(1), "b1 原始"),
                    jblk(Some("b2"), Some(2), "B 改的"),
                ]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert!(matches!(merged, RemoteMerge::Merged { .. }));
        assert!(
            unresolved_page_conflicts(&c, "p2").unwrap().is_empty(),
            "合得上就不该留一条要裁决的痕"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ **已知边界钉在这里**（不是"以后再说"）：合并成功那一支写的是**合并产物**，
    /// 而正文列仍是**远端那一份**（派生正文要编辑器语义，不能在这一层现算）。
    /// 窗口 = **直到那一页被打开**（`refresh_page_text_if_stale`），期间 FTS 搜不到刚合并进来的字。
    #[test]
    fn merged_write_leaves_the_text_column_on_the_remote_side() {
        let (c, dir) = conflict_conn("merged-text");
        insert_conflict_page(
            &c,
            "p1",
            &jdoc(vec![
                jblk(Some("b1"), Some(2), "本地改的"),
                jblk(Some("b2"), Some(1), "b2 原始"),
            ]),
        );
        apply_remote_page(
            &c,
            &remote_page(
                "p1",
                &jdoc(vec![
                    jblk(Some("b1"), Some(1), "b1 原始"),
                    jblk(Some("b2"), Some(2), "远端改的"),
                ]),
                "远端那一份正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();

        let json: String = c
            .query_row("SELECT content_json FROM pages WHERE id='p1'", [], |r| {
                r.get(0)
            })
            .unwrap();
        let text: String = c
            .query_row("SELECT content_text FROM pages WHERE id='p1'", [], |r| {
                r.get(0)
            })
            .unwrap();
        assert_eq!(
            bodies_of(&json),
            vec!["本地改的", "远端改的"],
            "合并产物：两边的编辑都在"
        );
        assert_eq!(
            text, "远端那一份正文",
            "正文列这一刻仍是远端那一份（已知边界，如实钉住）"
        );
        assert_ne!(
            text, "本地改的远端改的",
            "它不是合并产物的派生文本 —— 别把它当成一致"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ **正文文本与 FTS 索引必须一起动**（macOS 2026-09-22 实测抓到的缺口；判据名用它给的
    /// `refreshing_the_text_also_refreshes_the_search_index`）：只改列不改索引 ⇒ 桌面搜索**按查词形态分流**
    /// （单词 ≥3 字走 `page_fts`、多词/<3 字走 `content_text`）⇒ 症状是"**有时候搜得到、有时候搜不到**"，
    /// 比全搜不到更难报上来。同时按 AMD 的判据形状：修完之后 `content_text` 必须与**层里读出来的**那一份逐字节一致。
    #[test]
    fn refreshing_the_text_also_refreshes_the_search_index() {
        let (c, dir) = conflict_conn("text-repair");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "正文")]));
        derive_fts(&c, "p1", "页", "旧的正文").unwrap();
        let fts_hits = |c: &Connection, q: &str| -> i64 {
            c.query_row(
                "SELECT count(*) FROM page_fts WHERE page_fts MATCH ?1",
                rusqlite::params![format!("\"{q}\"")],
                |r| r.get(0),
            )
            .unwrap()
        };
        assert_eq!(fts_hits(&c, "旧的正文"), 1);
        assert_eq!(
            fts_hits(&c, "刚合并进来的字"),
            0,
            "先证伪：修复之前那条路（单词 ≥3 字）确实搜不到"
        );

        assert!(
            refresh_page_text_if_stale(&c, "p1", "刚合并进来的字").unwrap(),
            "不同 ⇒ 要修"
        );

        // ① 层里的读出口与算出来的那一份**逐字节一致**（AMD 的判据形状）
        assert_eq!(read(&c, "p1").unwrap().unwrap().text, "刚合并进来的字");
        // ② 索引跟着动 ⇒ "单词 ≥3 字"那条路也搜得到（macOS 的判据形状）
        assert_eq!(fts_hits(&c, "刚合并进来的字"), 1);
        assert_eq!(fts_hits(&c, "旧的正文"), 0);
        // ③ 相同 ⇒ 一次写库都不做（绝大多数页面走这条）
        assert!(!refresh_page_text_if_stale(&c, "p1", "刚合并进来的字").unwrap());
        let _ = std::fs::remove_dir_all(&dir);
    }

    // ===== B1（2026-09-22）：正文"待重建"标记 ＋ 队列 ＝=====================================
    // 与前端 `src/lib/docContent.test.ts` 的同名三条**逐条对应**（改一边看另一边）。

    /// ★ **只在这两条路上打标记**（合并产物 / 裁决写回），而且**合并那一条还要看有没有留下本地块**。
    /// 冲突回落、"没什么可合"、"产物 == 远端那一版"（逐字相同）三支都**不许**打 ——
    /// 那时正文列与内容是**一致**的，打了就是假账（还会把"还有几页待重建"变成噪声）。
    #[test]
    fn only_a_real_merge_marks_the_text_as_stale() {
        let (c, dir) = conflict_conn("stale-mark");

        // ① 合并成功且**留下了本地块** ⇒ 打
        insert_conflict_page(
            &c,
            "p1",
            &jdoc(vec![
                jblk(Some("b1"), Some(2), "本地改的"),
                jblk(Some("b2"), Some(1), "b2 原始"),
            ]),
        );
        let merged = apply_remote_page(
            &c,
            &remote_page(
                "p1",
                &jdoc(vec![
                    jblk(Some("b1"), Some(1), "b1 原始"),
                    jblk(Some("b2"), Some(2), "远端改的"),
                ]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert!(
            matches!(
                merged,
                RemoteMerge::Merged {
                    kept_local: true,
                    ..
                }
            ),
            "这一路必须留下本地块：{merged:?}"
        );
        assert_eq!(
            text_stale(&c, "p1").unwrap(),
            Some(true),
            "合并产物 ⇒ 正文待重建"
        );

        // ② 冲突回落（用远端原样）⇒ 不打
        insert_conflict_page(&c, "p2", &jdoc(vec![jblk(Some("b1"), Some(2), "我改的")]));
        let conflicted = apply_remote_page(
            &c,
            &remote_page(
                "p2",
                &jdoc(vec![jblk(Some("b1"), Some(2), "他改的")]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert!(matches!(conflicted, RemoteMerge::Conflicted(_)));
        assert_eq!(
            text_stale(&c, "p2").unwrap(),
            Some(false),
            "回落页级 LWW ⇒ 正文就是内容那一份"
        );

        // ③ 没什么可合（老内容）⇒ 也不打
        insert_conflict_page(&c, "p3", &jdoc(vec![jblk(None, None, "老")]));
        let na = apply_remote_page(
            &c,
            &remote_page(
                "p3",
                &jdoc(vec![jblk(Some("b1"), Some(1), "新")]),
                "远端正文",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert_eq!(na, RemoteMerge::NotApplicable);
        assert_eq!(text_stale(&c, "p3").unwrap(), Some(false));

        // ④ **两端逐字相同**（产物 == 远端那一版，`kept_local = false`）⇒ 也**不许**打：
        //    正文列就是远端那份文本、与内容一致；打了就是假账（补算会白跑一趟再把标记清掉）。
        //    ⚠️ 这一条同时守住"别拿产物字符串 != 远端字符串 当判据"——物化会重排键序/剥嵌层字段，
        //       两边内容一致时字符串仍然不同（第一版就是这么误判的，被脚本场景 N 抓住）。
        insert_conflict_page(&c, "p4", &jdoc(vec![jblk(Some("b1"), Some(7), "一模一样")]));
        let same = apply_remote_page(
            &c,
            &remote_page(
                "p4",
                &jdoc(vec![jblk(Some("b1"), Some(7), "一模一样")]),
                "一模一样",
            ),
            9,
            Ingest::Server,
        )
        .unwrap();
        assert!(
            matches!(
                same,
                RemoteMerge::Merged {
                    kept_local: false,
                    ..
                }
            ),
            "什么都没变的那一次不许报成「留下了本地块」：{same:?}"
        );
        assert_eq!(
            text_stale(&c, "p4").unwrap(),
            Some(false),
            "产物 == 远端 ⇒ 正文列与内容一致 ⇒ 不打标记"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ **裁决也打标记**，而且**队列**能把它交出来（补算器要的就是这三样：id ＋ 标题 ＋ 文档 JSON）。
    #[test]
    fn resolving_a_conflict_marks_the_text_as_stale_and_the_queue_lists_it() {
        let (c, dir) = conflict_conn("stale-queue");
        insert_conflict_page(
            &c,
            "p1",
            &jdoc(vec![
                jblk(Some("b1"), Some(3), "远端赢了的那版"),
                jblk(Some("b2"), Some(0), "别动"),
            ]),
        );
        record_page_conflicts(
            &c,
            "p1",
            &[BlockConflict {
                block_id: "b1".into(),
                reason: ConflictReason::SameRevDifferentContent,
                local_json: Some(jblk(Some("b1"), None, "我原来改的").to_string()),
                remote_json: Some(jblk(Some("b1"), None, "远端赢了的那版").to_string()),
            }],
        )
        .unwrap();
        let id = unresolved_page_conflicts(&c, "p1").unwrap()[0].id.clone();
        resolve_page_conflict(&c, &id, ConflictChoice::Local).unwrap();
        assert_eq!(
            text_stale(&c, "p1").unwrap(),
            Some(true),
            "裁决换了内容 ⇒ 正文待重建"
        );

        let q = stale_text_queue(&c, 10).unwrap();
        assert_eq!(q.total, 1);
        assert_eq!(q.pages.len(), 1);
        assert_eq!(q.pages[0].page_id, "p1");
        assert_eq!(q.pages[0].title, "页");
        assert!(
            q.pages[0].doc_json.contains("我原来改的"),
            "队列要把文档 JSON 带出来给补算器"
        );
        // `limit` 夹到 ≥1（后台动作也不许一次把整库拖进来）
        assert_eq!(stale_text_queue(&c, 0).unwrap().pages.len(), 1);

        // 补算之后：标记清掉、队列空
        assert!(refresh_page_text_if_stale(&c, "p1", "补算出来的正文").unwrap());
        assert_eq!(text_stale(&c, "p1").unwrap(), Some(false));
        assert_eq!(stale_text_queue(&c, 10).unwrap().total, 0);
        // 再来一次（相同文本）⇒ 一次写库都不做，标记保持 0（不回退）
        assert!(!refresh_page_text_if_stale(&c, "p1", "补算出来的正文").unwrap());
        assert_eq!(text_stale(&c, "p1").unwrap(), Some(false));
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ **"算出来与库里相同"也要清标记**：合并/裁决可能**并没有**改动这一页的正文
    /// ⇒ 它本来就不该留在队列里（否则"还有几页待重建"会永远挂着几页假账）。
    #[test]
    fn repairing_clears_the_flag_even_when_the_derived_text_matches() {
        let (c, dir) = conflict_conn("stale-equal");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "正文")])); // content_text = ""
        mark_text_stale(&c, "p1").unwrap();
        assert_eq!(text_stale(&c, "p1").unwrap(), Some(true));

        assert!(
            !refresh_page_text_if_stale(&c, "p1", "").unwrap(),
            "相同 ⇒ 不写正文"
        );

        assert_eq!(
            text_stale(&c, "p1").unwrap(),
            Some(false),
            "但标记必须清掉（它不该留在队列里）"
        );
        assert_eq!(stale_text_queue(&c, 10).unwrap().total, 0);
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★ 2026-09-23（Windows 侧）：**数据库页不进这条队列**。
    ///
    /// P3-② 接线（`1e68f680`）之后，数据库页的正文 ＝ 列名 ＋ 行 ＋ 规则，由**视图侧**写进去；
    /// 而它**不在 `content_json` 里**（建库时 JSON 就是 `{}`）⇒ 补算器派生出来的是空
    /// ⇒ 一旦入队，`refresh_page_text_if_stale` 会把行文本**抹成空串**（搜索里整页行内容消失）。
    #[test]
    fn database_pages_stay_out_of_the_stale_text_queue() {
        let (c, dir) = conflict_conn("stale-database");
        // ① 标记侧：数据库页打不上标记
        c.execute(
            "INSERT INTO pages (id, workspace_id, title, content_json, content_text, kind, created_at, updated_at, deleted_at, dirty)
             VALUES ('db1', 's1', '任务库', '{}', '数据库：任务库\n行：\n审批：状态＝进行中', 'database', 0, 0, NULL, 0)",
            [],
        )
        .unwrap();
        mark_text_stale(&c, "db1").unwrap();
        assert_eq!(
            text_stale(&c, "db1").unwrap(),
            Some(false),
            "数据库页不该被打上待重建"
        );

        // ② 队列侧（双保险）：存量库里已经被标过的数据库页也不列出来
        c.execute("UPDATE pages SET text_stale = 1 WHERE id = 'db1'", [])
            .unwrap();
        assert_eq!(
            stale_text_queue(&c, 10).unwrap().total,
            0,
            "存量标记也不许把数据库页带进来"
        );
        assert!(stale_text_queue(&c, 10).unwrap().pages.is_empty());

        // ③ 回归守护：普通页面照旧（别把整类页面一起排除掉）
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "正文")]));
        mark_text_stale(&c, "p1").unwrap();
        assert_eq!(text_stale(&c, "p1").unwrap(), Some(true));
        let q = stale_text_queue(&c, 10).unwrap();
        assert_eq!(q.total, 1);
        assert_eq!(q.pages[0].page_id, "p1");

        let _ = std::fs::remove_dir_all(&dir);
    }

    // ===== B 方案（2026-09-22）·「未取回的远端版本」=========================================
    // 判据对着取证文件 §3.2 的 L 写：**页级保留本地不许把远端那一版弄丢**，
    // 而"弄丢"在修好之前的表现是"游标过去了、层里一条痕都没有"。

    fn stashed_page(id: &str, json: &str, title: &str) -> crate::models::PageDetail {
        serde_json::from_value(serde_json::json!({
            "id": id,
            "workspace_id": "s1",
            "parent_id": null,
            "title": title,
            "content_json": json,
            "content_text": "",
            "sort_order": 0.0,
            "created_at": 0,
            "updated_at": 5,
        }))
        .unwrap()
    }

    /// 每页**只留最新一条**：第二次 stash 是覆盖，不是追加（它是"待处理清单"，不是变更日志）。
    #[test]
    fn pending_remote_keeps_only_the_newest_version_per_page() {
        let (c, dir) = conflict_conn("pending-newest");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));

        stash_pending_remote(
            &c,
            &stashed_page("p1", &jdoc(vec![jblk(Some("b1"), Some(2), "远端旧")]), "页"),
            7,
            100,
        )
        .unwrap();
        stash_pending_remote(
            &c,
            &stashed_page("p1", &jdoc(vec![jblk(Some("b1"), Some(3), "远端新")]), "页"),
            9,
            200,
        )
        .unwrap();

        let q = pending_remote_queue(&c, 10).unwrap();
        assert_eq!(q.total, 1, "同一页只许一条");
        assert_eq!(q.pages.len(), 1);
        assert_eq!(q.pages[0].seq, 9, "留最新那一版的 seq");
        assert_eq!(q.pages[0].stashed_at, 200);
        let (seq, payload) = pending_remote_payload(&c, "p1")
            .unwrap()
            .expect("这一页有待取回的版本");
        assert_eq!(seq, 9);
        assert!(
            payload.contains("远端新"),
            "payload 是被覆盖后的那一版：{payload}"
        );
        assert!(!payload.contains("远端旧"));

        // `limit` 只影响**这一批**，`total` 仍是全量（界面要说"还有 N 页"）。
        // ⚠️ 夹取发生在命令面（`list_pending_remote_pages` 的 `limit.unwrap_or(20)`）。
        assert_eq!(pending_remote_queue(&c, 1).unwrap().pages.len(), 1);
        assert_eq!(
            pending_remote_queue(&c, 0).unwrap().pages.len(),
            0,
            "SQL LIMIT 0 ⇒ 这一批是空的"
        );
        assert_eq!(pending_remote_queue(&c, 0).unwrap().total, 1, "但总数照旧");
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ★★ 丙-⑤（2026-09-26）：**与本地逐字相同的那一版不进「待取回」清单** —— 那是假账。
    ///
    /// 为什么这条是承重的：这份清单是要用户**裁决**的。一条"采用了也什么都没变"的条目，用户点
    /// 下去只会以为坏了；而它出现的时机很平常 —— **同一批重放**（收侧失败 ⇒ 水位没推 ⇒ 下一轮
    /// 再拉一遍同一批），而"同一 `seq` 重放 ⇒ 保留本地"会每次都往这儿记一条。
    /// 两侧成对：TS 的 `stashPendingRemote`（`docContent.test.ts`）判的是同一件事。
    #[test]
    fn a_stash_that_matches_what_is_already_local_is_a_fake_entry_and_is_not_recorded() {
        let (c, dir) = conflict_conn("pending-identical");
        let same = jdoc(vec![jblk(Some("b1"), Some(1), "同一份")]);
        insert_conflict_page(&c, "p1", &same);

        // ① 逐字相同 ⇒ 不记（记了就是"采用了也没变化"的假账）
        stash_pending_remote(&c, &stashed_page("p1", &same, "页"), 3, 100).unwrap();
        assert_eq!(
            pending_remote_queue(&c, 10).unwrap().total,
            0,
            "与本地逐字相同 ⇒ 不进清单"
        );

        // ② 正文变了 ⇒ **照旧记**（这条判断不是把这条路关掉：它正是 B 方案要留的那条痕）
        let other = jdoc(vec![jblk(Some("b1"), Some(2), "远端另一版")]);
        stash_pending_remote(&c, &stashed_page("p1", &other, "页"), 4, 200).unwrap();
        let q = pending_remote_queue(&c, 10).unwrap();
        assert_eq!(q.total, 1, "内容真的不同 ⇒ 必须留痕");
        assert_eq!(q.pages[0].seq, 4);

        // ③ 只有**标题**变了（正文一样）⇒ 也要记：用户裁决的是"整页用谁的"，不只是正文
        stash_pending_remote(&c, &stashed_page("p1", &other, "新标题"), 5, 300).unwrap();
        assert_eq!(
            pending_remote_queue(&c, 10).unwrap().pages[0].seq,
            5,
            "标题差异同样要裁决"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ⚠️ **2026-11-22（真机：37 条待取回全部指向已删页）**：暂存行没有外键，页被删/清掉后
    /// 行还留着；清单必须 JOIN `pages` 过滤掉 —— ⛔ 不许把"已删除的页"摆给用户裁决。
    #[test]
    fn pending_remote_rows_for_missing_or_deleted_pages_are_not_listed() {
        let (c, dir) = conflict_conn("pending-orphan");
        // ① 页整行被清掉（硬删/被清库）⇒ 暂存行还在，但清单不许列
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));
        stash_pending_remote(
            &c,
            &stashed_page("p1", &jdoc(vec![jblk(Some("b1"), Some(2), "远端")]), "页"),
            4,
            100,
        )
        .unwrap();
        c.execute("DELETE FROM pages WHERE id = 'p1'", []).unwrap();
        assert_eq!(
            pending_remote_queue(&c, 10).unwrap().total,
            0,
            "页已不存在 ⇒ 不进清单"
        );

        // ② 页还在但已软删（`deleted_at` 非空）⇒ 同样不进
        insert_conflict_page(&c, "p2", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));
        stash_pending_remote(
            &c,
            &stashed_page("p2", &jdoc(vec![jblk(Some("b1"), Some(2), "远端")]), "页"),
            5,
            200,
        )
        .unwrap();
        c.execute("UPDATE pages SET deleted_at = 1 WHERE id = 'p2'", [])
            .unwrap();
        assert_eq!(
            pending_remote_queue(&c, 10).unwrap().total,
            0,
            "页已软删 ⇒ 不进清单"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// 没存着 ⇒ 清一次、查一次都**不报错也不写库**（绝大多数页面走这条）。
    #[test]
    fn pending_remote_absent_is_an_empty_read_and_a_no_op_clear() {
        let (c, dir) = conflict_conn("pending-absent");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));

        assert_eq!(pending_remote_seq(&c, "p1").unwrap(), None);
        assert!(pending_remote_payload(&c, "p1").unwrap().is_none());
        clear_pending_remote(&c, "p1").unwrap();
        assert_eq!(pending_remote_queue(&c, 10).unwrap().total, 0);
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// **采用远端**：整页换成远端那一版（不走块级合并）、`dirty` 归零、`sync_seq` 记远端，
    /// 并且把这一页**旧的未裁决冲突一次性标掉**（否则"未决数量"永远归不了零）。
    #[test]
    fn taking_the_remote_whole_page_dismisses_the_old_conflicts() {
        let (c, dir) = conflict_conn("pending-take");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));
        mark_page_dirty(&c, "p1").unwrap();

        // 先制造一条"旧本地版 vs 旧远端版"的未裁决痕
        record_page_conflicts(
            &c,
            "p1",
            &[BlockConflict {
                block_id: "b1".into(),
                reason: ConflictReason::SameRevDifferentContent,
                local_json: Some(jblk(Some("b1"), None, "本地").to_string()),
                remote_json: Some(jblk(Some("b1"), None, "远端").to_string()),
            }],
        )
        .unwrap();
        assert_eq!(
            unresolved_page_conflicts(&c, "p1").unwrap().len(),
            1,
            "前置：有一条未裁决"
        );

        let remote = stashed_page(
            "p1",
            &jdoc(vec![jblk(Some("b1"), Some(9), "远端赢了")]),
            "远端标题",
        );
        take_remote_page(&c, &remote, 11, Ingest::Server).unwrap();

        let cur = read(&c, "p1").unwrap().unwrap();
        assert_eq!(cur.title, "远端标题");
        assert!(cur.json.contains("远端赢了"));
        assert!(!cur.json.contains("本地"), "整页覆盖：本地那一版不在了");
        let (seq, dirty): (i64, i64) = c
            .query_row(
                "SELECT sync_seq, dirty FROM pages WHERE id = 'p1'",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .unwrap();
        assert_eq!(seq, 11, "记的是远端那个 seq");
        assert_eq!(dirty, 0, "远端应用 ⇒ 没有未推送改动");
        assert!(
            unresolved_page_conflicts(&c, "p1").unwrap().is_empty(),
            "整页换成远端之后，旧的那些痕没有可裁决的对象了"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // ⭐⭐ task-8（2026-10-09）：**远端那一行不许带"本地不存在的引用"** ✗
    //
    // 真机现场（amd 报的，逐字）：owner 点《公式列》的「合并这一页」⇒ 底部红条
    //   **「裁决失败：FOREIGN KEY constraint failed」** ✗
    // 只读快照：`PRAGMA foreign_key_list('pages')` ⇒ `parent_id → pages(id)` ／
    //   `workspace_id → workspaces(id)`；而 amd 本地 `workspaces` **只有 1 行**（＝**它自己**那个空间 ✓），
    //   待裁决的 **40/40** 条却都引用 `workspace_id = eb9a07f1…`（**对端那台的空间 id** ✗）；
    //   另有 **38/40** 条的 `parent_id` 本地也不存在 ✗（缺的父**本身也躺在同一批待裁决里** ✗）。
    // ─────────────────────────────────────────────────────────────────────────────

    /// ⭐ **判据 a**：远端页带着**对端那台**的 `workspace_id` ⇒ ⭐ 必须**锚到本机这个空间** ✓。
    /// ⚠️ 未修时 `upsert_remote` 原样写进去 ⇒ 外键当场炸 ⇒ **必红** ✓（红读数＝真机那句话 ✓）。
    #[test]
    fn a_remote_page_with_a_foreign_workspace_lands_in_this_space() {
        let (c, dir) = conflict_conn("fk-workspace");
        // 本机这个空间自己的 id（`main.workspaces` 在真机上**只有那一行** ✓，我核过真库 ✓）
        let local: String = c
            .query_row(
                "SELECT id FROM workspaces ORDER BY rowid ASC LIMIT 1",
                [],
                |r| r.get(0),
            )
            .unwrap();

        let mut page = remote_page(
            "p-remote",
            &jdoc(vec![jblk(Some("b1"), Some(1), "远端")]),
            "远端页",
        );
        page.workspace_id = "对端那台的空间-本地没有".to_string();
        upsert_remote(&c, &page, 7, Ingest::Server).expect(
            "⛔ 远端带对端 workspace_id ⇒ 真机当场炸：FOREIGN KEY constraint failed（裁决/合并全废）",
        );

        let got: String = c
            .query_row(
                "SELECT workspace_id FROM pages WHERE id = 'p-remote'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(
            got, local,
            "必须锚到**本机这个空间**的 id（⛔ 不许原样写对端那个 ✗）"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// ⭐ **判据 c**：远端页的父页**还没到** ⇒ ⭐ **外键开着时写 NULL**（⛔ 不许整行落不了库 ✗）；
    /// ⭐ 而**外键关着时保留引用** ✓（批量应用期间 ⇒ 父页可能就在同一批稍后到达 ✓）。
    /// ⚠️ 未修时前两条都会炸（`FOREIGN KEY constraint failed`）⇒ **必红** ✓。
    #[test]
    fn a_remote_page_whose_parent_has_not_arrived_survives() {
        let (c, dir) = conflict_conn("fk-parent");
        let mut page = remote_page(
            "p-child",
            &jdoc(vec![jblk(Some("b1"), Some(1), "子")]),
            "子页",
        );
        page.parent_id = Some("父页-还没到".to_string());

        // ① 外键**开着**（＝裁决那条路 ✓）：写 NULL，但**必须落库** ✓
        c.pragma_update(None, "foreign_keys", "ON").unwrap();
        upsert_remote(&c, &page, 8, Ingest::Server)
            .expect("父页没到 ⇒ ⛔ 不许因此整行落不了库（真机 38/40 就是这种 ✗）");
        let got: Option<String> = c
            .query_row(
                "SELECT parent_id FROM pages WHERE id = 'p-child'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(
            got, None,
            "外键开着 ⇒ 写 NULL（父页到了自己会落，链接以后再说 ✓）"
        );

        // ② 外键**关着**（＝批量应用期间 ✓）：**保留引用** ✓（父页就在同一批里稍后到达 ✓）
        c.pragma_update(None, "foreign_keys", "OFF").unwrap();
        let mut p2 = remote_page(
            "p-child2",
            &jdoc(vec![jblk(Some("b1"), Some(1), "子2")]),
            "子页2",
        );
        p2.parent_id = Some("父页-稍后到".to_string());
        upsert_remote(&c, &p2, 9, Ingest::Server).expect("外键关着 ⇒ 引用直接写进去 ✓");
        let got2: Option<String> = c
            .query_row(
                "SELECT parent_id FROM pages WHERE id = 'p-child2'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(
            got2.as_deref(),
            Some("父页-稍后到"),
            "⚠️ 外键关着 ⇒ **保留**父子引用 ✗ 不许一律 NULL 掉（那会白丢同一批里的父子关系 ✓）"
        );

        // ③ **正向对照**：父页真在本地 ⇒ 链接必须保住 ✓（别把"存在"也 NULL 掉 ✓）
        c.pragma_update(None, "foreign_keys", "ON").unwrap();
        insert_conflict_page(
            &c,
            "p-ok-parent",
            &jdoc(vec![jblk(Some("b1"), Some(1), "父")]),
        );
        let mut p3 = remote_page(
            "p-child3",
            &jdoc(vec![jblk(Some("b1"), Some(1), "子3")]),
            "子页3",
        );
        p3.parent_id = Some("p-ok-parent".to_string());
        upsert_remote(&c, &p3, 10, Ingest::Server).unwrap();
        let got3: Option<String> = c
            .query_row(
                "SELECT parent_id FROM pages WHERE id = 'p-child3'",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(
            got3.as_deref(),
            Some("p-ok-parent"),
            "父页在 ⇒ 链接一个字都不许改 ✓"
        );
        let _ = std::fs::remove_dir_all(&dir);
    }

    /// `mark_page_dirty` 是 `dirty` 这一列的**第三个**写者（`write` 硬写 1 / `upsert_remote` 硬写 0 /
    /// `write_text` 不动），B 的"合并这一页"要用它把"本地还有没推上去的改动"重新标上。
    #[test]
    fn mark_page_dirty_is_the_third_writer_of_the_sync_contract_field() {
        let (c, dir) = conflict_conn("pending-dirty");
        insert_conflict_page(&c, "p1", &jdoc(vec![jblk(Some("b1"), Some(1), "本地")]));
        mark_page_dirty(&c, "p1").unwrap();
        let dirty = |c: &Connection| -> i64 {
            c.query_row("SELECT dirty FROM pages WHERE id = 'p1'", [], |r| r.get(0))
                .unwrap()
        };
        assert_eq!(dirty(&c), 1);
        // 远端应用会把它压回 0（这就是"合并之后要重新标上"的原因）
        take_remote_page(&c, &stashed_page("p1", "{}", "页"), 3, Ingest::Server).unwrap();
        assert_eq!(dirty(&c), 0);
        mark_page_dirty(&c, "p1").unwrap();
        assert_eq!(dirty(&c), 1);
        let _ = std::fs::remove_dir_all(&dir);
    }
}

/// 顶层块提取 —— `blocks::get_page_blocks` 的**读出口**（**在本层里** ✓）。
///
/// ⚠️ 为什么放在这一层：`blocks.rs` 里有 `check-doc-content-access` 的**只减不增**基线 ✗
/// （那 5 次直接访问会让它 24 → 29 ⇒ **红了** ✗，而基线的 `--update` 只允许往下调 ✗）。
/// 本文件在门禁的 `LAYER_FILES` 白名单里 ✓ —— 它**本来就是**"只经这一层"的那个"一层" ✓
/// （见本文件 §8-11 的纪律：`blocks::get_page_blocks` 本来就是它列的调用方之一 ✓）。
///
/// ⚠️ **`blockId` 是可选字段**（只在块被引用/嵌入时才存在，见 `src/lib/blockIdentity.ts` ✓）
/// ⇒ ⛔ 它**不能**当"有没有正文"的判据 ✗：真实存下来的普通页面没有这个键，
///    那么过滤会让**有正文的页永远返回空** ✗（2026-10-10 的用户可见错：手机阅读屏显示
///    「这一页还没有内容。」✗）。⇒ 没有就**按位置回退** `block-<下标>` ✓（与 web 侧
///    `src/lib/platform/pageBlocks.ts::pageBlocksFromDoc` **同语义** ✓）；空文本块不收 ✓。
pub(crate) struct DocBlock {
    pub block_id: String,
    /// 块类型（移动阅读屏按它上样式）：`h1`/`h2`/`h3`/`paragraph`/`quote`/`callout`/`list`/`image`…
    ///
    /// ⚠️ **标题的真形状是 `type:"heading"` ＋ `tag:"h1"`**（不是 `type:"h1"` ✗）——
    /// 见 `src/lib/platform/web.ts::welcomeContent` 的 `h()`。这里按 `tag` 归一，⛔ 别按 `type` 猜。
    pub kind: String,
    /// 拍平后的全文。⭐ **语义一个字符都不改**（查词/摘要/搜索都吃它）。
    pub text: String,
    /// **列表逐项**（只有 `list` 节点有）。为什么必须单独给：`blocks::node_text` 拼子节点时
    /// **没有分隔符** ⇒ `text` 里三项是粘在一起的（"…左侧栏 ＋插入内容：…"）⇒ 拿 `text` 切是错的。
    pub items: Vec<String>,
    /// 图片块的 `src`（只有 `image` 节点有；其它块为空串）。
    /// ⭐ 2026-10-22 补：没有它，阅读屏只能画一个"这里有一张图"的占位框（owner 报「图片显示有问题」）。
    pub src: String,
}

/// 顶层块的 `kind`：`heading` 取 `tag`，其余取 `type`。
fn block_kind(child: &serde_json::Value) -> String {
    let ty = child
        .get("type")
        .and_then(|v| v.as_str())
        .unwrap_or("paragraph");
    if ty == "heading" {
        child
            .get("tag")
            .and_then(|v| v.as_str())
            .unwrap_or("h2")
            .to_string()
    } else {
        ty.to_string()
    }
}

/// `list` 节点的逐项文本（其余节点返回空）。
fn list_items(child: &serde_json::Value) -> Vec<String> {
    let Some(children) = child.get("children").and_then(|c| c.as_array()) else {
        return Vec::new();
    };
    children
        .iter()
        .filter(|c| c.get("type").and_then(|t| t.as_str()) == Some("listitem"))
        .map(|c| crate::blocks::node_text(c).trim().to_string())
        .filter(|s| !s.is_empty())
        .collect()
}

pub(crate) fn page_blocks_from_doc(json: &str) -> Result<Vec<DocBlock>, String> {
    let v: serde_json::Value = serde_json::from_str(json).map_err(|e| e.to_string())?;
    let mut out: Vec<DocBlock> = Vec::new();
    let children = v
        .get("root")
        .and_then(|r| r.get("children"))
        .and_then(|c| c.as_array());
    if let Some(children) = children {
        for (i, child) in children.iter().enumerate() {
            let kind = block_kind(child);
            let text = crate::blocks::node_text(child).trim().to_string();
            let items = list_items(child);
            // ⚠️ 空文本块不收 —— **但 `image` 例外**：图片块本来就没有文字，而它正是
            //    阅读屏上"这里有一张图"的位置（效果图 04 那张虚线占位卡）。
            if text.is_empty() && items.is_empty() && kind != "image" {
                continue;
            }
            let block_id = child
                .get("blockId")
                .and_then(|b| b.as_str())
                .map(|s| s.to_string())
                .unwrap_or_else(|| format!("block-{i}"));
            let src = child
                .get("src")
                .and_then(|v| v.as_str())
                .unwrap_or_default()
                .to_string();
            out.push(DocBlock {
                block_id,
                kind,
                text,
                items,
                src,
            });
        }
    }
    Ok(out)
}

/// `get_page_blocks` 的读出口：**读一次 + 解析**都在本层完成 ✓（调用方不再碰落盘形态 ✓）。
/// `Ok(None)` ＝ 该页不存在 ✓。
pub fn page_blocks(c: &Connection, page_id: &str) -> Result<Option<Vec<DocBlock>>, String> {
    let Some(doc) = read(c, page_id)? else {
        return Ok(None);
    };
    Ok(Some(page_blocks_from_doc(&doc.json)?))
}

/// `get_page_blocks` 的**顶层块提取** —— 2026-10-10 那次用户可见的错 ✗ 的回归判据。
///
/// ⭐ 主判据与**前端** `pageBlocksFromDoc` 那条**同形** ✓：
///   「**顶层块没有 `blockId` ⇒ 块数 > 0 且文本非空**」✓
/// （修前它必红 ✓：旧实现要求顶层块有 `blockId`，而**真实文档里普通页面没有它** ✗
///   ⇒ 返回空 ⇒ 手机档 04 阅读屏显示「这一页还没有内容」✗。）
#[cfg(test)]
mod page_blocks_tests {
    use super::*;
    use serde_json::json;

    /// **实测抓到的真实形状**：顶层 `paragraph` **没有** `blockId` ✗（键与线上一致 ✓）。
    fn real_shape_doc() -> String {
        json!({ "root": {
        "type": "root", "version": 1, "direction": "ltr", "format": "", "indent": 0,
        "children": [
            { "type": "paragraph", "version": 1, "direction": "ltr", "format": "",
              "indent": 0, "textFormat": 0, "textStyle": "",
              "children": [{ "type": "text", "text": "The apple is red.", "version": 1 }] }
        ]}})
        .to_string()
    }

    #[test]
    fn real_page_without_block_id_still_yields_blocks() {
        let blocks = page_blocks_from_doc(&real_shape_doc()).expect("应能解析");
        assert!(
            !blocks.is_empty(),
            "有正文的页必须给出块 —— 修前这里是 **0 块** ✗（就是那个用户可见的错）"
        );
        assert_eq!(blocks[0].text, "The apple is red.");
        assert!(!blocks[0].block_id.is_empty(), "回退 id 不许是空串");
    }

    #[test]
    fn block_id_is_kept_when_present() {
        let doc = json!({ "root": { "children": [
            { "type": "paragraph", "blockId": "b-real-1",
              "children": [{ "type": "text", "text": "有 id 的块" }] }
        ]}})
        .to_string();
        let blocks = page_blocks_from_doc(&doc).expect("应能解析");
        assert_eq!(blocks.len(), 1);
        assert_eq!(blocks[0].block_id, "b-real-1");
        assert_eq!(blocks[0].text, "有 id 的块");
    }

    #[test]
    fn empty_text_blocks_are_skipped() {
        let doc = json!({ "root": { "children": [
            { "type": "paragraph", "children": [{ "type": "text", "text": "甲" }] },
            { "type": "paragraph", "children": [] },
            { "type": "paragraph", "children": [{ "type": "text", "text": "乙" }] }
        ]}})
        .to_string();
        let texts: Vec<String> = page_blocks_from_doc(&doc)
            .expect("应能解析")
            .into_iter()
            .map(|b| b.text)
            .collect();
        assert_eq!(texts, vec!["甲".to_string(), "乙".to_string()]);
    }

    #[test]
    fn bad_json_is_an_error_not_a_panic() {
        assert!(page_blocks_from_doc("{ not json").is_err());
    }

    /// ⭐ **2026-10-22（owner：「移动阅读屏的页面样式没有了？」）**：块类型必须**按真形状**取出来。
    ///
    /// 真形状（`src/lib/platform/web.ts::welcomeContent` 的种子页，逐字）：
    /// · 标题是 `{type:"heading", tag:"h1"}` —— ⛔ **不是** `type:"h1"` ✗
    /// · 列表是 `{type:"list", children:[{type:"listitem"}, …]}`，
    ///   而 `node_text` 拼子节点时**没有分隔符** ⇒ `text` 里各项是粘的 ⇒ 必须单独给 `items`。
    /// · 图片块没有文字 ⇒ 旧实现把它**整块丢掉**（阅读屏上连"这里有一张图"都不显示）。
    #[test]
    fn block_kind_and_list_items_come_from_the_real_shape() {
        let doc = json!({ "root": { "children": [
            { "type": "heading", "tag": "h1", "children": [{ "type": "text", "text": "欢迎来到你的新空间" }] },
            { "type": "callout", "children": [{ "type": "paragraph", "children": [{ "type": "text", "text": "本地优先" }] }] },
            { "type": "heading", "tag": "h2", "children": [{ "type": "text", "text": "从这里开始" }] },
            { "type": "list", "tag": "ul", "listType": "bullet", "children": [
                { "type": "listitem", "children": [{ "type": "text", "text": "甲" }] },
                { "type": "listitem", "children": [{ "type": "text", "text": "乙" }] }
            ]},
            { "type": "quote", "children": [{ "type": "text", "text": "引用一句" }] },
            { "type": "image", "src": "blob:http://x/abc", "altText": "", "children": [] }
        ]}})
        .to_string();

        let b = page_blocks_from_doc(&doc).expect("应能解析");
        let kinds: Vec<&str> = b.iter().map(|x| x.kind.as_str()).collect();
        assert_eq!(
            kinds,
            vec!["h1", "callout", "h2", "list", "quote", "image"],
            "kind 必须来自真形状（heading 取 tag）"
        );
        let list = &b[3];
        assert_eq!(list.items, vec!["甲".to_string(), "乙".to_string()]);
        assert_eq!(list.text, "甲乙", "text 的语义不许被改（查词/摘要吃它）");
        assert_eq!(b[5].kind, "image");
        assert!(b[5].text.is_empty() && b[5].items.is_empty());
        assert_eq!(
            b[5].src, "blob:http://x/abc",
            "图片的 src 必须带出来（否则阅读屏只能画占位框）"
        );
    }

    /// 反判据：认不出来的块类型**不许丢** —— 原样带出去（前端自己兜 style），
    /// 丢了就等于"内容凭空少了一块"。
    #[test]
    fn unknown_block_type_is_carried_out_not_dropped() {
        let doc = json!({ "root": { "children": [
            { "type": "someFutureBlock", "children": [{ "type": "text", "text": "将来的块" }] }
        ]}})
        .to_string();
        let b = page_blocks_from_doc(&doc).expect("应能解析");
        assert_eq!(b.len(), 1, "未知类型不许丢块");
        assert_eq!(b[0].kind, "someFutureBlock");
    }
}

/// ⭐ 2026-10-23（导入时改写图片地址要用）：列出"可能含图片节点"的页正文。
///
/// 为什么放在**这一层**：`check-doc-content-access` 按字面量计数、只减不增，
/// 而"正文列叫什么"本来就只该在这一层出现（`workspace_io.rs` 是导入流程，不是内容层）。
pub(crate) fn list_pages_with_images(c: &Connection) -> Result<Vec<(String, String)>, String> {
    let mut stmt = c
        .prepare(
            "SELECT id, content_json FROM pages \
             WHERE content_json LIKE '%asst:%' OR content_json LIKE '%\"type\":\"image\"%'",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

/// ⭐ 2026-10-23：整页正文写回（导入时的图片地址改写用）。同样把列名收在这一层。
pub(crate) fn write_page_doc_json(c: &Connection, page_id: &str, json: &str) -> Result<(), String> {
    c.execute(
        "UPDATE pages SET content_json = ?1 WHERE id = ?2",
        params![json, page_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}
