import { describe, expect, it } from "vitest";
import {
  DEFAULT_TASK_FILTERS,
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  hasActiveTaskFilters,
  parseTaskFilters,
} from "@/lib/tasks/filters";

const projectId = "9f1c2a3b-4d5e-4f60-8a7b-1c2d3e4f5061";

describe("parseTaskFilters", () => {
  it("mengembalikan default saat input kosong", () => {
    expect(parseTaskFilters({})).toEqual(DEFAULT_TASK_FILTERS);
  });

  it("menerima prioritas normal dan menolak nilai lama medium", () => {
    expect(parseTaskFilters({ priority: "normal" }).priority).toBe("normal");
    expect(parseTaskFilters({ priority: "high" }).priority).toBe("high");
    expect(parseTaskFilters({ priority: "medium" }).priority).toBe("all");
  });

  it("memvalidasi proyek sebagai UUID", () => {
    expect(parseTaskFilters({ project: projectId }).project).toBe(projectId);
    expect(parseTaskFilters({ project: "bukan-uuid" }).project).toBe("all");
  });

  it("memangkas pencarian dan membatasi panjangnya", () => {
    expect(parseTaskFilters({ q: "  laporan  " }).q).toBe("laporan");
    expect(parseTaskFilters({ q: "x".repeat(200) }).q).toHaveLength(120);
  });

  it("mengambil nilai pertama dari parameter ganda", () => {
    expect(parseTaskFilters({ status: ["done", "todo"] }).status).toBe("done");
  });

  it("menolak nilai filter yang tidak dikenal", () => {
    const filters = parseTaskFilters({
      status: "arsip",
      priority: "urgent",
      due: "besok",
      sort: "acak",
    });

    expect(filters.status).toBe("all");
    expect(filters.priority).toBe("all");
    expect(filters.due).toBe("all");
    expect(filters.sort).toBe("due");
  });

  it("menerima seluruh pilihan tenggat dan urutan", () => {
    for (const due of ["all", "overdue", "today", "week", "none"] as const) {
      expect(parseTaskFilters({ due }).due).toBe(due);
    }

    for (const sort of [
      "due",
      "created",
      "updated",
      "priority",
      "title",
    ] as const) {
      expect(parseTaskFilters({ sort }).sort).toBe(sort);
    }
  });

  it("mengambil kata kunci pertama dari parameter ganda", () => {
    expect(parseTaskFilters({ q: ["laporan", "rapat"] }).q).toBe("laporan");
  });
});

describe("hasActiveTaskFilters", () => {
  it("mengabaikan pilihan urutan", () => {
    expect(
      hasActiveTaskFilters({ ...DEFAULT_TASK_FILTERS, sort: "title" }),
    ).toBe(false);
  });

  it("mendeteksi filter yang aktif", () => {
    expect(hasActiveTaskFilters({ ...DEFAULT_TASK_FILTERS, q: "laporan" })).toBe(
      true,
    );
    expect(
      hasActiveTaskFilters({ ...DEFAULT_TASK_FILTERS, priority: "normal" }),
    ).toBe(true);
  });
});

describe("label prioritas", () => {
  it("memakai normal sebagai nilai dan Sedang sebagai label", () => {
    expect(PRIORITY_LABELS.normal).toBe("Sedang");
    expect(PRIORITY_OPTIONS.map((option) => option.value)).toEqual([
      "all",
      "high",
      "normal",
      "low",
    ]);
  });
});
