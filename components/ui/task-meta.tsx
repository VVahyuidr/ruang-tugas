import type { TaskPriority, TaskStatus } from "@/lib/database.types";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/lib/tasks/filters";

const statusTone: Record<TaskStatus, string> = {
  todo: "text-muted",
  in_progress: "text-accent",
  done: "text-success",
};

const priorityTone: Record<TaskPriority, string> = {
  high: "text-danger",
  normal: "text-ink",
  low: "text-muted",
};

export function StatusLabel({ status }: { status: TaskStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${statusTone[status]}`}>
      <span className="status-dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: TaskPriority }) {
  return (
    <span className={priorityTone[priority]}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
