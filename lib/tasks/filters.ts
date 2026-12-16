import type { TaskPriority, TaskStatus } from "@/lib/database.types";

export type DueFilter = "all" | "overdue" | "today" | "week" | "none";
export type TaskSort = "due" | "created" | "updated" | "priority" | "title";

export type TaskFilters = {
  q: string;
  status: "all" | TaskStatus;
  priority: "all" | TaskPriority;
  project: "all" | string;
  due: DueFilter;
  sort: TaskSort;
};

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  q: "",
  status: "all",
  priority: "all",
  project: "all",
  due: "all",
  sort: "due",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Belum dikerjakan",
  in_progress: "Sedang dikerjakan",
  done: "Selesai",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Rendah",
  normal: "Sedang",
  high: "Tinggi",
};

export const DUE_FILTER_LABELS: Record<DueFilter, string> = {
  all: "Semua tenggat",
  overdue: "Lewat tenggat",
  today: "Hari ini",
  week: "Tujuh hari ke depan",
  none: "Tanpa tenggat",
};

export const SORT_LABELS: Record<TaskSort, string> = {
  due: "Tenggat terdekat",
  created: "Terbaru dibuat",
  updated: "Terbaru diubah",
  priority: "Prioritas tertinggi",
  title: "Judul A-Z",
};

export const STATUS_OPTIONS = [
  { value: "all", label: "Semua status" },
  { value: "todo", label: STATUS_LABELS.todo },
  { value: "in_progress", label: STATUS_LABELS.in_progress },
  { value: "done", label: STATUS_LABELS.done },
] as const;

export const PRIORITY_OPTIONS = [
  { value: "all", label: "Semua prioritas" },
  { value: "high", label: PRIORITY_LABELS.high },
  { value: "normal", label: PRIORITY_LABELS.normal },
  { value: "low", label: PRIORITY_LABELS.low },
] as const;

export const DUE_OPTIONS = (
  ["all", "overdue", "today", "week", "none"] as const
).map((value) => ({ value, label: DUE_FILTER_LABELS[value] }));

export const SORT_OPTIONS = (
  ["due", "created", "updated", "priority", "title"] as const
).map((value) => ({ value, label: SORT_LABELS[value] }));

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pick<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  const candidate = firstValue(value);
  return candidate && allowed.includes(candidate as T)
    ? (candidate as T)
    : fallback;
}

export function parseTaskFilters(
  input: Record<string, string | string[] | undefined>,
): TaskFilters {
  const projectValue = firstValue(input.project);
  const project =
    projectValue && UUID_PATTERN.test(projectValue) ? projectValue : "all";

  return {
    q: (firstValue(input.q) ?? "").trim().slice(0, 120),
    status: pick(input.status, ["all", "todo", "in_progress", "done"], "all"),
    priority: pick(input.priority, ["all", "low", "normal", "high"], "all"),
    project,
    due: pick(
      input.due,
      ["all", "overdue", "today", "week", "none"],
      "all",
    ),
    sort: pick(
      input.sort,
      ["due", "created", "updated", "priority", "title"],
      "due",
    ),
  };
}

export function hasActiveTaskFilters(filters: TaskFilters) {
  return (
    filters.q !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.project !== "all" ||
    filters.due !== "all"
  );
}
