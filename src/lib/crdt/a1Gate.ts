// A1 G0 的纯开关（零依赖，Web / 桌面 / 测试共用；⛔ 不 import 编辑器或平台层）。
//
// 口径（2026-11-30 owner 拍板，取代 2026-11-24 的"默认关"）：
//   · **设备级（本文件）= kill switch**：只有显式 `0/false/off` 才**强制关**；未设置 ⇒ **默认开**。
//   · **空间级**（`spaceAutoMergeEnabledFor`）才是真正决定"这一空间合不合"的那一层：
//       显式 `1` ⇒ 开；显式 `0` ⇒ 关；**没有键 ⇒ 关**（= 老空间保持关）。
//   · 新空间在创建时由 `adoptAutoMergeForNewSpace()` 写入 `1` ⇒ **新空间默认开、老空间默认关**。
//   ⇒ 净效果：老用户/老空间行为与今天一致（关）；新空间自动合（有人工裁决兜底）；出问题把设备级设 0 即全关。
export function a1AutoMergeEnabledFrom(value: string | undefined | null): boolean {
  const v = (value ?? "").trim().toLowerCase();
  return v === "1" || v === "true" || v === "on";
}

/** 运行时的 A1 开关值（Vite 环境；Node 侧没有 `import.meta.env` 也不会抛）。 */
export function a1AutoMergeEnabled(): boolean {
  const raw = typeof import.meta !== "undefined" ? import.meta.env?.VITE_CRDT_A1 : undefined;
  // 显式构建开关优先（0/false/off 仍是强制关）；未设置才看设备级 localStorage。
  if (raw !== undefined && raw !== null) return a1AutoMergeEnabledFrom(raw);
  try {
    if (typeof localStorage === "undefined") return true;
    const v = localStorage.getItem("shuyonote:crdt.autoMerge");
    // 未设置 ⇒ 默认开（空间级才是真闸门）；显式 0/false/off ⇒ 关。
    if (v === null) return true;
    return a1AutoMergeEnabledFrom(v);
  } catch {
    return true;
  }
}

/**
 * 新空间**默认加入** A1（owner 2026-11-30 拍板：新空间默认开、老空间默认关）。
 *
 * 做法：创建空间后写一条空间级 `=1`。老空间没有这个键 ⇒ 保持关。
 * 失败不抛（localStorage 不可用/隐私模式）—— 那种情况下退回"关"，与今天一致。
 */
export function adoptAutoMergeForNewSpace(spaceId: string): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(spaceAutoMergeKey(spaceId), "1");
  } catch {
    /* 静默退回关（不影响建空间） */
  }
}

/** 空间级开关的 localStorage key（设备本地；按 workspace id 分开）。 */
export function spaceAutoMergeKey(spaceId: string): string {
  return `shuyonote:crdt.autoMerge.${spaceId}`;
}

/** 空间级开关：只认 "1"（默认关）。 */
export function spaceAutoMergeEnabledFrom(value: string | null | undefined): boolean {
  return value === "1";
}

/** 读本机这个空间的开关（没有 localStorage ⇒ false）。 */
export function spaceAutoMergeEnabledFor(spaceId: string): boolean {
  try {
    return (
      typeof localStorage !== "undefined" &&
      spaceAutoMergeEnabledFrom(localStorage.getItem(spaceAutoMergeKey(spaceId)))
    );
  } catch {
    return false;
  }
}
