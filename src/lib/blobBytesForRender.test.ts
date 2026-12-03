import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  cached: null as Uint8Array | null,
  ensureOk: false,
  raw: new Uint8Array([1, 2, 3]) as ArrayBuffer | Uint8Array | null,
  ensureArgs: [] as string[],
  puts: [] as string[],
  reads: [] as string[],
};

vi.mock("./api", () => ({
  api: {
    readAttachmentBytes: vi.fn(async (hash: string) => {
      state.reads.push(hash);
      if (state.raw instanceof Error) throw state.raw;
      return state.raw;
    }),
  },
}));

vi.mock("./attachmentBytes", () => ({
  ensureAttachmentBytes: vi.fn(async (hash: string) => {
    state.ensureArgs.push(hash);
    return state.ensureOk;
  }),
}));

vi.mock("./platform/blobStore", () => ({
  blobStore: {
    get: vi.fn(async () => state.cached),
    put: vi.fn(async (hash: string) => {
      state.puts.push(hash);
    }),
  },
}));

const { readBlobBytesForRender } = await import("./blobBytesForRender");

beforeEach(() => {
  state.cached = null;
  state.ensureOk = false;
  state.raw = new Uint8Array([1, 2, 3]);
  state.ensureArgs = [];
  state.puts = [];
  state.reads = [];
});

describe("readBlobBytesForRender · 绘图/图片的字节取回", () => {
  it("空 hash ⇒ null，不去取（不让空 hash 打网络）", async () => {
    expect(await readBlobBytesForRender("")).toBeNull();
    expect(await readBlobBytesForRender(null)).toBeNull();
    expect(state.ensureArgs).toEqual([]);
  });

  it("缓存命中 ⇒ 直接返回缓存，不问对端也不读盘", async () => {
    state.cached = new Uint8Array([9, 9]);
    expect(await readBlobBytesForRender("h1")).toEqual(new Uint8Array([9, 9]));
    expect(state.ensureArgs).toEqual([]);
    expect(state.reads).toEqual([]);
  });

  it("缓存没有、但对端/服务器能取到 ⇒ 读字节并回填缓存（下次秒开）", async () => {
    state.ensureOk = true;
    expect(await readBlobBytesForRender("h2")).toEqual(new Uint8Array([1, 2, 3]));
    expect(state.ensureArgs).toEqual(["h2"]);
    expect(state.reads).toEqual(["h2"]);
    expect(state.puts).toEqual(["h2"]);
  });

  it("取不到字节 ⇒ null（不抛给渲染层）", async () => {
    state.ensureOk = false;
    expect(await readBlobBytesForRender("h3")).toBeNull();
    expect(state.reads).toEqual([]);
  });

  it("读盘抛错 ⇒ null，且不写缓存", async () => {
    state.ensureOk = true;
    state.raw = new Error("boom") as unknown as Uint8Array;
    expect(await readBlobBytesForRender("h4")).toBeNull();
    expect(state.puts).toEqual([]);
  });
});
