import { describe, expect, it } from "vitest";
import { shouldDropStaleSave } from "./staleSaveGuard";

describe("shouldDropStaleSave", () => {
  it("库没变 ⇒ 照写（普通保存）", () => {
    expect(shouldDropStaleSave({ base: "a", db: "a", pending: "b" })).toBe(false);
  });

  it("库被远端改了、本地也有改动 ⇒ 拒绝写（避免整页覆盖）", () => {
    expect(shouldDropStaleSave({ base: "a", db: "remote", pending: "b" })).toBe(true);
  });

  it("库被远端改了、但本地没有改动（pending==base）⇒ 不拦", () => {
    expect(shouldDropStaleSave({ base: "a", db: "remote", pending: "a" })).toBe(false);
  });

  it("base 还没记住/读不到库 ⇒ 不拦（不能拿未知当依据）", () => {
    expect(shouldDropStaleSave({ base: "", db: "remote", pending: "b" })).toBe(false);
    expect(shouldDropStaleSave({ base: "a", db: "", pending: "b" })).toBe(false);
  });
});
