import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/navigation";

describe("safeNextPath", () => {
  it("mempertahankan path internal beserta query dan hash", () => {
    expect(safeNextPath("/tasks?status=todo#daftar")).toBe(
      "/tasks?status=todo#daftar",
    );
  });

  it("memakai fallback untuk URL absolut dan protocol-relative", () => {
    expect(safeNextPath("https://contoh.test/tasks")).toBe("/dashboard");
    expect(safeNextPath("//contoh.test/tasks")).toBe("/dashboard");
    expect(safeNextPath("javascript:alert(1)")).toBe("/dashboard");
  });

  it("memakai fallback untuk nilai yang bukan string", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath(["/tasks"])).toBe("/dashboard");
    expect(safeNextPath(42)).toBe("/dashboard");
  });

  it("menerima fallback khusus", () => {
    expect(safeNextPath("", "/login")).toBe("/login");
  });
});
