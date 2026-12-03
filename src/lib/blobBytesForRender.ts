// 渲染期读附件字节（图片 / 绘图 / 任何按 hash 取字节的只读视图）。
//
// ## 挡的是哪一次真事故
//
// 2026-12-03 owner 真机：「**绘图块不能同步**」。
// 绘图的内联渲染与全屏编辑读的是 `blobStore.get(hash)`（前端 IndexedDB），而对端同步过来的
// 只有**附件元数据**（`attachments` 行）——**字节不会自动跟着来**：
//   · 保存侧：`save_image` 先落盘（桌面＝磁盘＋附件行），再把字节**镜像**进 IndexedDB；
//   · 读取侧：只读 IndexedDB ⇒ 对端 IndexedDB 里没有这个 hash ⇒ 绘图空白 / "加载不出来"。
// 而"按需取字节"的能力其实早就有了（`ensureAttachmentBytes`：先查盘、再问服务器/网段里的对端），
// 只是这条读取路径没接上。
//
// ## 口径
//
// 1. 先看 IndexedDB 缓存（热路径，不发任何请求）；
// 2. 缓存没有 ⇒ `ensureAttachmentBytes(hash, { quiet: true })`（对端优先，不弹 toast ——
//    一页里可能有好几个绘图，每个弹一句会把界面刷满）；
// 3. 真的有字节了 ⇒ `readAttachmentBytes`（后端解密）⇒ **回填 IndexedDB**（下次秒开）；
// 4. 任何一步失败都返回 `null`，由调用方显示"加载失败/空图"，⛔ 不抛给渲染层。
import { api } from "./api";
import { ensureAttachmentBytes } from "./attachmentBytes";
import { blobStore } from "./platform/blobStore";

function toBytes(raw: ArrayBuffer | Uint8Array | number[] | null | undefined): Uint8Array | null {
  if (!raw) return null;
  if (raw instanceof Uint8Array) return raw.length > 0 ? raw : null;
  if (raw instanceof ArrayBuffer) return raw.byteLength > 0 ? new Uint8Array(raw) : null;
  if (Array.isArray(raw)) return raw.length > 0 ? new Uint8Array(raw) : null;
  return null;
}

/**
 * 取这个 hash 的字节，**本地没有就去取**（服务器 / 网段里的对端），取到后回填缓存。
 * 返回 `null` ⇒ 取不到（不是异常：调用方按"暂时没有内容"处理）。
 */
export async function readBlobBytesForRender(
  hash: string | null | undefined,
): Promise<Uint8Array | null> {
  const h = (hash ?? "").trim();
  if (!h) return null;

  const cached = await blobStore.get(h).catch(() => null);
  const hit = toBytes(cached);
  if (hit) return hit;

  const ok = await ensureAttachmentBytes(h, { quiet: true }).catch(() => false);
  if (!ok) return null;

  try {
    const bytes = toBytes(await api.readAttachmentBytes(h));
    if (!bytes) return null;
    // 回填：下一次渲染就不再走网络（对端那档可能是几 MB 的绘图 JSON）
    await blobStore.put(h, bytes).catch(() => {});
    return bytes;
  } catch {
    return null;
  }
}
