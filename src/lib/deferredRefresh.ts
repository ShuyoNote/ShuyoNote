// 远端变更到达时，当前页的刷新**不能**被"用户正在打字"永久吞掉。
//
// 背景（2026-12-13 真机）：远端页已经并进库（DB 有对方 HLC），但当前编辑器还停在旧 doc；
// 原来的 `isLocalEditRecent()` 只在事件到达那一拍判一次，正在打字就跳过，之后**没有重试** ——
// 下一拍可能是 5 分钟后，用户看到的就是"同步了但页面不自动刷新"。
//
// 这个类只做一件事：把"要刷新当前页"记成 pending，按 `retryMs` 反复看"现在能刷了吗"，
// 一旦空闲就刷一次；多次事件合并成一次刷新。它不碰编辑器/不写库，刷新动作由调用方注入。
export interface DeferredRefreshOptions {
  /** 现在是否仍处于"不适合重挂编辑器"的窗口（例如 1.5s 内刚有本地编辑）。 */
  isEditing: () => boolean;
  /** 真正执行刷新（调用方负责 async/错误处理）。 */
  refresh: () => void;
  /** 重试间隔；默认 400ms（比 1.5s 空闲窗更细，但不会忙等）。 */
  retryMs?: number;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (timer: ReturnType<typeof setTimeout>) => void;
}

export class DeferredRefresh {
  private pending = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly isEditing: () => boolean;
  private readonly refresh: () => void;
  private readonly retryMs: number;
  private readonly setTimer: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  private readonly clearTimer: (timer: ReturnType<typeof setTimeout>) => void;

  constructor(opts: DeferredRefreshOptions) {
    this.isEditing = opts.isEditing;
    this.refresh = opts.refresh;
    this.retryMs = opts.retryMs ?? 400;
    this.setTimer = opts.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
    this.clearTimer = opts.clearTimer ?? ((timer) => clearTimeout(timer));
  }

  /** 请求刷新。空闲 ⇒ 立即刷；编辑中 ⇒ 记 pending，等空闲后再刷。 */
  request(): void {
    this.pending = true;
    if (!this.isEditing()) {
      this.pending = false;
      this.refresh();
      return;
    }
    this.schedule();
  }

  /** 取消待处理的刷新（卸载/测试用）。 */
  cancel(): void {
    this.pending = false;
    if (this.timer !== null) {
      this.clearTimer(this.timer);
      this.timer = null;
    }
  }

  private schedule(): void {
    if (this.timer !== null) return;
    this.timer = this.setTimer(() => {
      this.timer = null;
      this.tick();
    }, this.retryMs);
  }

  private tick(): void {
    if (!this.pending) return;
    if (this.isEditing()) {
      this.schedule();
      return;
    }
    this.pending = false;
    this.refresh();
  }
}
