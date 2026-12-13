import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeferredRefresh } from "./deferredRefresh";

describe("DeferredRefresh", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("空闲时立即刷新一次", () => {
    const refresh = vi.fn();
    const d = new DeferredRefresh({ isEditing: () => false, refresh });
    d.request();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("编辑中不刷；空闲后只刷一次（多次事件合并）", () => {
    let editing = true;
    const refresh = vi.fn();
    const d = new DeferredRefresh({ isEditing: () => editing, refresh, retryMs: 400 });

    d.request();
    d.request();
    d.request();
    expect(refresh).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1_200);
    expect(refresh).not.toHaveBeenCalled();

    editing = false;
    vi.advanceTimersByTime(400);
    expect(refresh).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(5_000);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("刷新后再次请求 ⇒ 再刷（不是永久只刷一次）", () => {
    let editing = false;
    const refresh = vi.fn();
    const d = new DeferredRefresh({ isEditing: () => editing, refresh });

    d.request();
    d.request();
    expect(refresh).toHaveBeenCalledTimes(2);

    editing = true;
    d.request();
    editing = false;
    vi.advanceTimersByTime(400);
    expect(refresh).toHaveBeenCalledTimes(3);
  });

  it("cancel 后不再刷", () => {
    let editing = true;
    const refresh = vi.fn();
    const d = new DeferredRefresh({ isEditing: () => editing, refresh, retryMs: 400 });
    d.request();
    d.cancel();
    editing = false;
    vi.advanceTimersByTime(10_000);
    expect(refresh).not.toHaveBeenCalled();
  });
});
