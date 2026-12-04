// 文件管理：**批量下载所选为 zip**（桌面侧）
//
// 为什么放在 Rust：解密/空壳/指纹那条口径只有一份（`attachments::plain_bytes_of`）；
// 前端拿到的字节要么过 IPC（大文件不合适），要么再写一遍解密逻辑（必然漂）。
//
// 口径（与单文件「另存为」完全一致，只是多包一层 zip）：
//   · 每个 hash 走同一条明文取字节路径；取不到的**不静默跳过**，逐条回在 `missing` 里
//   · 同名去重：`a.txt` / `a (2).txt`（大小写不敏感比较，Windows 解压不打架）
//   · 目标目录不存在 ⇒ 报错；zip 先写 `.part` 再 rename（中途失败不留半个 zip）
use std::collections::HashSet;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use serde::Deserialize;
use tauri::{Manager, State};

use crate::db::Db;

#[derive(Debug, Clone, Deserialize)]
pub struct ZipEntryReq {
    /// 附件 hash（内容寻址）
    pub hash: String,
    /// 期望的文件名（来自附件行；空则退回 hash）
    #[serde(default)]
    pub name: String,
}

/// 同名去重：`a.txt` → `a (2).txt` → `a (3).txt`（大小写不敏感，Windows 解压不打架）。
pub(crate) fn unique_name(used: &mut HashSet<String>, name: &str) -> String {
    let base = name.trim();
    let base = if base.is_empty() { "file" } else { base };
    let lower = base.to_lowercase();
    if used.insert(lower.clone()) {
        return base.to_string();
    }
    // 拆主名/扩展名（只按最后一个点；`.bashrc` 这种没有主名 ⇒ 整体当主名）
    let (stem, ext) = match base.rfind('.') {
        Some(i) if i > 0 => (&base[..i], &base[i..]),
        _ => (base, ""),
    };
    for n in 2..10_000 {
        let candidate = format!("{stem} ({n}){ext}");
        if used.insert(candidate.to_lowercase()) {
            return candidate;
        }
    }
    format!("{stem}-{}{ext}", crate::db::now_ms())
}

/// 把 (名字, 字节) 写成 zip（先 `.part` 再 rename）。返回 (条目数, zip 字节数)。
pub(crate) fn write_zip(entries: &[(String, Vec<u8>)], dest: &Path) -> Result<(u64, u64), String> {
    if entries.is_empty() {
        return Err("bad_args: 没有要打包的文件".to_string());
    }
    if let Some(dir) = dest.parent() {
        if !dir.as_os_str().is_empty() && !dir.exists() {
            return Err(format!("bad_args: 目标目录不存在：{}", dir.display()));
        }
    }
    let part: PathBuf = dest.with_extension("zip.part");
    {
        let file =
            fs::File::create(&part).map_err(|e| format!("无法创建 {}：{e}", part.display()))?;
        let mut zip = zip::ZipWriter::new(file);
        // 已经压过的格式（png/jpg/zip…）再 deflate 只会更慢；统一 Deflated，收益小但简单可控。
        let opts = zip::write::SimpleFileOptions::default()
            .compression_method(zip::CompressionMethod::Deflated)
            .unix_permissions(0o644);
        for (name, bytes) in entries {
            zip.start_file(name.as_str(), opts)
                .map_err(|e| format!("写入 zip 条目失败（{name}）：{e}"))?;
            zip.write_all(bytes)
                .map_err(|e| format!("写入 zip 数据失败（{name}）：{e}"))?;
        }
        zip.finish().map_err(|e| format!("收尾 zip 失败：{e}"))?;
    }
    if dest.exists() {
        let _ = fs::remove_file(dest);
    }
    fs::rename(&part, dest).map_err(|e| format!("把 zip 落到 {} 失败：{e}", dest.display()))?;
    let size = fs::metadata(dest).map(|m| m.len()).unwrap_or(0);
    Ok((entries.len() as u64, size))
}

/// 读回 zip 里的条目名（判据用；也顺手证明写出来的是**能解压**的 zip）。
#[cfg(test)]
fn read_zip_names(path: &Path) -> Vec<String> {
    use std::io::Read;
    let f = fs::File::open(path).expect("open zip");
    let mut ar = zip::ZipArchive::new(f).expect("parse zip");
    (0..ar.len())
        .map(|i| {
            let mut e = ar.by_index(i).expect("entry");
            let name = e.name().to_string();
            let mut buf = Vec::new();
            e.read_to_end(&mut buf).expect("read entry");
            name
        })
        .collect()
}

/// ⭐ 文件管理「下载所选」：把选中的附件打成一个 zip。
///
/// 返回 `{ saved, missing: [{name, reason}], zipPath, bytes }` —— `missing` 是**逐条**的，
/// 前端据此出 toast（「已打包 3 个；1 个没取到：…」），⛔ 不静默跳过。
#[tauri::command]
pub fn export_attachments_zip(
    app: tauri::AppHandle,
    _db: State<'_, Db>,
    ws_id: String,
    entries: Vec<ZipEntryReq>,
    dest_path: String,
) -> Result<serde_json::Value, String> {
    let dest = PathBuf::from(dest_path.trim());
    if entries.is_empty() {
        return Err("bad_args: 没有选中的文件".to_string());
    }
    let app_data = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("拿不到应用数据目录：{e}"))?;
    // ⚠️ 不在这里开库：字节是从**这个空间自己的附件目录**按 hash 取的（与单文件另存为同一条），
    //    目标空间是否「可写」由界面侧决定；这里只要求 wsId 非空（不猜）。
    let space = ws_id.trim().to_string();
    if space.is_empty() {
        return Err("bad_args: 需要 wsId".to_string());
    }

    let mut used: HashSet<String> = HashSet::new();
    let mut packed: Vec<(String, Vec<u8>)> = Vec::new();
    let mut missing: Vec<serde_json::Value> = Vec::new();

    for e in &entries {
        let hash = e.hash.trim();
        let wanted = if e.name.trim().is_empty() {
            hash
        } else {
            e.name.trim()
        };
        match crate::attachments::plain_bytes_of(&app_data, &space, hash) {
            Ok(bytes) => {
                let name = unique_name(&mut used, wanted);
                packed.push((name, bytes));
            }
            Err(reason) => {
                missing.push(serde_json::json!({ "name": wanted, "hash": hash, "reason": reason }));
            }
        }
    }

    if packed.is_empty() {
        return Err(format!(
            "no_bytes: 选中的 {} 个文件都取不到字节（同步可能只带来了元数据）；可逐个点行内 ☁ 重试",
            entries.len()
        ));
    }

    let (count, bytes) = write_zip(&packed, &dest)?;
    Ok(serde_json::json!({
        "saved": count,
        "bytes": bytes,
        "zipPath": dest.display().to_string(),
        "missing": missing,
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unique_name_dedupes_case_insensitively() {
        let mut used = HashSet::new();
        assert_eq!(unique_name(&mut used, "a.txt"), "a.txt");
        assert_eq!(unique_name(&mut used, "a.txt"), "a (2).txt");
        // 大小写不敏感：A.TXT 与 a.txt 视为同名 ⇒ 继续往后排
        assert_eq!(unique_name(&mut used, "A.TXT"), "A (3).TXT");
        assert_eq!(unique_name(&mut used, ""), "file");
        // 扩展名保留：b.min.js ⇒ b.min (2).js（只按最后一个点拆）
        let mut u2 = HashSet::new();
        assert_eq!(unique_name(&mut u2, "b.min.js"), "b.min.js");
        assert_eq!(unique_name(&mut u2, "b.min.js"), "b.min (2).js");
    }

    #[test]
    fn write_zip_rejects_empty_and_writes_readable_entries() {
        let dir = crate::tempdir::dir("attachments-zip-test").expect("tempdir");
        let dest = dir.join("附件.zip");
        assert!(write_zip(&[], &dest).is_err(), "空列表必须报错");

        let entries = vec![
            ("a.txt".to_string(), b"hello".to_vec()),
            ("b.txt".to_string(), b"world".to_vec()),
        ];
        let (count, size) = write_zip(&entries, &dest).expect("应写出 zip");
        assert_eq!(count, 2);
        assert!(size > 0);
        let names = read_zip_names(&dest);
        assert_eq!(names, vec!["a.txt".to_string(), "b.txt".to_string()]);
        assert!(!dest.with_extension("zip.part").exists(), "不该留下 .part");
    }
}
