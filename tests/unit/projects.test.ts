import { describe, expect, it } from "vitest";
import {
  PROJECT_COLORS,
  PROJECT_COLOR_LABELS,
  PROJECT_COLOR_OPTIONS,
  PROJECT_COLOR_VARS,
} from "@/lib/projects/colors";

describe("warna proyek", () => {
  it("mencakup seluruh nilai enum project_color", () => {
    expect([...PROJECT_COLORS].sort()).toEqual([
      "clay",
      "ink",
      "olive",
      "sand",
    ]);
  });

  it("menyediakan label dan token visual untuk setiap warna", () => {
    for (const color of PROJECT_COLORS) {
      expect(PROJECT_COLOR_LABELS[color]).toBeTruthy();
      expect(PROJECT_COLOR_VARS[color]).toMatch(/^var\(--/);
    }
  });

  it("menyusun opsi dari daftar enum yang sama", () => {
    expect(PROJECT_COLOR_OPTIONS.map((option) => option.value)).toEqual([
      ...PROJECT_COLORS,
    ]);
  });
});
