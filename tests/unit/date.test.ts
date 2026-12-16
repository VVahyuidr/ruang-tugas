import { describe, expect, it } from "vitest";
import {
  addDaysIso,
  getDueTone,
  todayIso,
} from "@/lib/tasks/date";

describe("tanggal tugas", () => {
  it("menghasilkan tanggal Jakarta, bukan UTC mentah", () => {
    expect(todayIso(new Date("2026-12-16T17:30:00Z"))).toBe("2026-12-17");
    expect(todayIso(new Date("2026-12-16T16:59:00Z"))).toBe("2026-12-16");
  });

  it("menambah hari melewati batas bulan dan tahun", () => {
    expect(addDaysIso("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysIso("2026-02-28", 1)).toBe("2026-03-01");
  });

  it("menentukan nada tenggat", () => {
    const today = "2026-12-16";

    expect(getDueTone("2026-12-15", today, "todo")).toBe("overdue");
    expect(getDueTone(today, today, "in_progress")).toBe("today");
    expect(getDueTone("2026-12-20", today, "todo")).toBe("soon");
    expect(getDueTone("2027-01-20", today, "todo")).toBe("later");
    expect(getDueTone("2026-12-15", today, "done")).toBe("later");
    expect(getDueTone(null, today, "todo")).toBeNull();
  });
});
