export type DashboardCounts = {
  active: number;
  done: number;
  dueSoon: number;
};

export type DashboardStat = {
  index: string;
  label: string;
  value: number;
  note: string;
};

export function buildDashboardStats(
  counts: DashboardCounts,
): DashboardStat[] {
  return [
    {
      index: "01",
      label: "Aktif",
      value: counts.active,
      note: "Belum selesai",
    },
    {
      index: "02",
      label: "Selesai",
      value: counts.done,
      note: "Sudah ditutup",
    },
    {
      index: "03",
      label: "Tujuh hari",
      value: counts.dueSoon,
      note: "Tenggat dekat",
    },
  ];
}
