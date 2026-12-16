import { describe, expect, it } from "vitest";
import {
  buildDashboardStats,
  type DashboardCounts,
} from "@/lib/dashboard/summary";

describe("ringkasan dashboard", () => {
  it("memetakan jumlah nyata ke urutan statistik yang tetap", () => {
    const counts: DashboardCounts = { active: 4, done: 2, dueSoon: 3 };
    const stats = buildDashboardStats(counts);

    expect(stats.map((stat) => stat.index)).toEqual(["01", "02", "03"]);
    expect(stats.map((stat) => stat.label)).toEqual([
      "Aktif",
      "Selesai",
      "Tujuh hari",
    ]);
    expect(stats.map((stat) => stat.value)).toEqual([4, 2, 3]);
    expect(stats.map((stat) => stat.note)).toEqual([
      "Belum selesai",
      "Sudah ditutup",
      "Tenggat dekat",
    ]);
  });

  it("menampilkan nol apa adanya saat pengguna belum punya tugas", () => {
    const stats = buildDashboardStats({ active: 0, done: 0, dueSoon: 0 });

    expect(stats.every((stat) => stat.value === 0)).toBe(true);
  });

  it("tidak menukar jumlah selesai dengan tenggat dekat", () => {
    const stats = buildDashboardStats({ active: 1, done: 8, dueSoon: 5 });

    expect(stats[1].value).toBe(8);
    expect(stats[2].value).toBe(5);
  });
});
