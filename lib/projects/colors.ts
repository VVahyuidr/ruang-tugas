import type { ProjectColor } from "@/lib/database.types";

export const PROJECT_COLORS = [
  "clay",
  "olive",
  "ink",
  "sand",
] as const satisfies readonly ProjectColor[];

export const PROJECT_COLOR_LABELS: Record<ProjectColor, string> = {
  clay: "Bata",
  olive: "Lumut",
  ink: "Tinta",
  sand: "Pasir",
};

export const PROJECT_COLOR_VARS: Record<ProjectColor, string> = {
  clay: "var(--accent)",
  olive: "var(--success)",
  ink: "var(--ink)",
  sand: "var(--line-strong)",
};

export const PROJECT_COLOR_OPTIONS = PROJECT_COLORS.map((value) => ({
  value,
  label: PROJECT_COLOR_LABELS[value],
}));
