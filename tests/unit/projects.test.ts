import { describe, expect, it } from "vitest";
import {
  PROJECT_COLORS,
  PROJECT_COLOR_LABELS,
  PROJECT_COLOR_OPTIONS,
  PROJECT_COLOR_VARS,
} from "@/lib/projects/colors";
import { summarizeProjectTasks } from "@/lib/projects/queries";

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

describe("ringkasan tugas proyek", () => {
  it("menghitung tugas aktif dan selesai per proyek", () => {
    const counts = summarizeProjectTasks([
      { project_id: "proyek-a", status: "todo" },
      { project_id: "proyek-a", status: "in_progress" },
      { project_id: "proyek-a", status: "done" },
      { project_id: "proyek-b", status: "done" },
    ]);

    expect(counts.get("proyek-a")).toEqual({ activeCount: 2, doneCount: 1 });
    expect(counts.get("proyek-b")).toEqual({ activeCount: 0, doneCount: 1 });
  });

  it("mengabaikan tugas tanpa proyek", () => {
    const counts = summarizeProjectTasks([
      { project_id: null, status: "todo" },
      { project_id: null, status: "done" },
    ]);

    expect(counts.size).toBe(0);
  });
});
