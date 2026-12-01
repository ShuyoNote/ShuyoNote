// A1 G0 判据：
//   ① kill switch 解析（默认开；只有显式 0/false/off 才关）；
//   ② 开关关掉 ⇒ 不合并、保留本机（真实调用，不是 source grep）；
//   ③ 合并抛错 ⇒ 保本机 + `mergeFailed`（⛔ 不把坏状态写进库）；
//   ④ 接线（源码级）：开关/失败字段/用户提示都在。
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readPageCrdtState, type ContentSql } from "../docContent";
import * as Y from "yjs";
import { mergeRemotePageState, a1AutoMergeEnabledFrom } from "./pageBinding";
import { spaceAutoMergeEnabledFor, spaceAutoMergeKey, a1AutoMergeEnabled, adoptAutoMergeForNewSpace } from "./a1Gate";

function fakeDb() {
  const rows = new Map<string, Uint8Array>();
  const db = {
    run(sql: string, params: unknown[]) {
      if (/INSERT INTO page_crdt/.test(sql)) {
        rows.set(String(params[0]), params[1] as Uint8Array);
        return;
      }
      if (/DELETE FROM page_crdt/.test(sql)) {
        rows.delete(String(params[0]));
        return;
      }
      if (/UPDATE pages SET text_stale = 1/.test(sql)) return;
      if (/UPDATE pages SET content_json = \?/.test(sql)) return;
      throw new Error(`fakeDb 不认这条 run：${sql.slice(0, 48)}`);
    },
    query(sql: string, params?: unknown[]) {
      if (/SELECT state FROM page_crdt/.test(sql)) {
        const s = rows.get(String((params ?? [])[0]));
        return s ? [{ state: s }] : [];
      }
      return [];
    },
  };
  return { db: db as unknown as ContentSql, rows };
}

/** 一页合法的初始 CRDT 状态（空文档也行；关键是它是一条真血统）。 */
function initialState(): Uint8Array {
  const d = new Y.Doc();
  const out = Y.encodeStateAsUpdate(d);
  d.destroy();
  return out;
}

describe("A1 G0", () => {
  it("kill switch：默认关，只有显式 1/true/on 才开", () => {
    expect(a1AutoMergeEnabledFrom(undefined)).toBe(false);
    expect(a1AutoMergeEnabledFrom("1")).toBe(true);
    expect(a1AutoMergeEnabledFrom("true")).toBe(true);
    for (const v of ["0", "false", "off", " OFF "]) expect(a1AutoMergeEnabledFrom(v)).toBe(false);
  });

  it("开关关掉：不写库、保留本机、标 disabled", () => {
    const { db, rows } = fakeDb();
    const localState = initialState();
    rows.set("p1", localState);
    const before = readPageCrdtState(db, "p1");

    const res = mergeRemotePageState(db, "p1", localState, 1, false);
    expect(res.disabled).toBe(true);
    expect(res.adopted).toBe(false);
    expect(res.mergeFailed).toBeUndefined();
    expect(readPageCrdtState(db, "p1")).toEqual(before);
  });

  it("合并抛错：保本机 + mergeFailed（坏字节不落库）", () => {
    const { db, rows } = fakeDb();
    const localState = initialState();
    rows.set("p1", localState);
    const before = readPageCrdtState(db, "p1");

    const res = mergeRemotePageState(db, "p1", new Uint8Array([9, 9, 9, 9]), 1, true);
    expect(res.mergeFailed).toBe(true);
    expect(res.adopted).toBe(false);
    expect(readPageCrdtState(db, "p1")).toEqual(before);
  });

  it("接线：开关、失败字段、用户提示都在", () => {
    const root = process.cwd();
    const gate = readFileSync(resolve(root, "src/lib/crdt/a1Gate.ts"), "utf8");
    const pageBinding = readFileSync(resolve(root, "src/lib/crdt/pageBinding.ts"), "utf8");
    const main = readFileSync(resolve(root, "src/main.tsx"), "utf8");
    expect(gate).toContain("VITE_CRDT_A1");
    expect(pageBinding).toContain("mergeFailed");
    expect(pageBinding).toContain("a1-merge-failures");
    expect(main).toContain("res.mergeFailed");
  });
});

describe("A1 空间级开关", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("key 按 workspace id 分开；只认 '1'；默认关", () => {
    expect(spaceAutoMergeKey("ws1")).toBe("shuyonote:crdt.autoMerge.ws1");
    const map = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => map.set(k, v),
      removeItem: (k: string) => map.delete(k),
    });
    expect(spaceAutoMergeEnabledFor("ws1")).toBe(false);
    map.set(spaceAutoMergeKey("ws1"), "1");
    expect(spaceAutoMergeEnabledFor("ws1")).toBe(true);
    expect(spaceAutoMergeEnabledFor("ws2")).toBe(false);
    map.set(spaceAutoMergeKey("ws2"), "true");
    expect(spaceAutoMergeEnabledFor("ws2")).toBe(false);
  });
});

// ⭐ 2026-11-30（owner 拍板：新空间默认开、老空间默认关）：
//   设备级 = kill switch（未设置 ⇒ 开；显式 0/false/off ⇒ 关）；
//   空间级 = 真闸门（没键 ⇒ 关；新空间创建时写 1）。
describe("A1 默认值（2026-11-30 owner 拍板）", () => {
  it("设备级：未设置 ⇒ **默认开**（kill switch 只在显式关时生效）", () => {
    const map = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => map.set(k, v),
      removeItem: (k: string) => map.delete(k),
    });
    expect(a1AutoMergeEnabled()).toBe(true);
    map.set("shuyonote:crdt.autoMerge", "0");
    expect(a1AutoMergeEnabled()).toBe(false);
    map.set("shuyonote:crdt.autoMerge", "off");
    expect(a1AutoMergeEnabled()).toBe(false);
    map.set("shuyonote:crdt.autoMerge", "1");
    expect(a1AutoMergeEnabled()).toBe(true);
    vi.unstubAllGlobals();
  });

  it("新空间：创建时写 1 ⇒ 开；老空间（没键）⇒ 关", () => {
    const map = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => map.set(k, v),
      removeItem: (k: string) => map.delete(k),
    });
    expect(spaceAutoMergeEnabledFor("old-space")).toBe(false);
    adoptAutoMergeForNewSpace("new-space");
    expect(map.get(spaceAutoMergeKey("new-space"))).toBe("1");
    expect(spaceAutoMergeEnabledFor("new-space")).toBe(true);
    expect(spaceAutoMergeEnabledFor("old-space")).toBe(false);
    vi.unstubAllGlobals();
  });
});