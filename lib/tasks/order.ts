import type { TaskSort } from "@/lib/tasks/filters";

export type TaskOrder = {
  column: "due_date" | "created_at" | "updated_at" | "priority" | "title" | "id";
  ascending: boolean;
  nullsFirst?: boolean;
};

export function getTaskOrder(sort: TaskSort): TaskOrder[] {
  switch (sort) {
    case "created":
      return [
        { column: "created_at", ascending: false },
        { column: "id", ascending: false },
      ];
    case "updated":
      return [
        { column: "updated_at", ascending: false },
        { column: "id", ascending: false },
      ];
    case "priority":
      return [
        { column: "priority", ascending: false },
        { column: "due_date", ascending: true, nullsFirst: false },
        { column: "id", ascending: false },
      ];
    case "title":
      return [
        { column: "title", ascending: true },
        { column: "id", ascending: true },
      ];
    case "due":
    default:
      return [
        { column: "due_date", ascending: true, nullsFirst: false },
        { column: "priority", ascending: false },
        { column: "created_at", ascending: false },
        { column: "id", ascending: false },
      ];
  }
}
