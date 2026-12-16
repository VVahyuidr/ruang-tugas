import { z } from "zod";
import type { TaskPriority, TaskStatus, ThemePreference } from "@/lib/database.types";
import { PROJECT_COLORS } from "@/lib/projects/colors";

export const TASK_STATUSES = ["todo", "in_progress", "done"] as const;
export const TASK_PRIORITIES = ["low", "normal", "high"] as const;
export const THEMES = ["system", "light", "dark"] as const;

const emptyToNull = (value: unknown) =>
  value == null || (typeof value === "string" && value.trim() === "")
    ? null
    : value;

const optionalText = (max: number, label: string) =>
  z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .max(max, { error: `${label} maksimal ${max} karakter.` })
      .nullable(),
  );

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Nama proyek wajib diisi." })
    .max(120, { error: "Nama proyek maksimal 120 karakter." }),
  description: optionalText(2000, "Deskripsi"),
  color: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== "" ? value : "clay",
    z.enum(PROJECT_COLORS, { error: "Warna proyek tidak dikenal." }),
  ),
});

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Judul tugas wajib diisi." })
    .max(200, { error: "Judul tugas maksimal 200 karakter." }),
  description: optionalText(5000, "Deskripsi"),
  projectId: z.preprocess(
    emptyToNull,
    z.uuid({ error: "Proyek yang dipilih tidak valid." }).nullable(),
  ),
  status: z.enum(TASK_STATUSES, { error: "Status tugas tidak dikenal." }),
  priority: z.enum(TASK_PRIORITIES, { error: "Prioritas tidak dikenal." }),
  dueDate: z.preprocess(
    emptyToNull,
    z
      .string()
      .refine(isValidIsoDate, { error: "Tanggal tenggat tidak valid." })
      .nullable(),
  ),
});

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { error: "Nama minimal 2 karakter." })
    .max(80, { error: "Nama maksimal 80 karakter." }),
});

export const themeSchema = z.enum(THEMES, {
  error: "Pilihan tema tidak dikenal.",
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type TaskInput = z.infer<typeof taskSchema>;

export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && TASK_STATUSES.includes(value as TaskStatus);
}

export function isTaskPriority(
  value: unknown,
): value is TaskPriority {
  return (
    typeof value === "string" &&
    TASK_PRIORITIES.includes(value as TaskPriority)
  );
}

export function isTheme(value: unknown): value is ThemePreference {
  return typeof value === "string" && THEMES.includes(value as ThemePreference);
}

export { collectFieldErrors } from "@/lib/validation/auth";
