import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { ToggleTaskButton } from "@/components/tasks/toggle-task-button";
import { PriorityLabel, StatusLabel } from "@/components/ui/task-meta";
import type { Task } from "@/lib/database.types";
import { formatDateId, getDueTone } from "@/lib/tasks/date";

type TaskRowProps = {
  task: Task;
  projectName: string | null;
  projects: { id: string; name: string }[];
  today: string;
};

function DueLabel({ task, today }: { task: Task; today: string }) {
  if (!task.due_date) {
    return <span className="text-muted">Tanpa tenggat</span>;
  }

  const tone = getDueTone(task.due_date, today, task.status);
  const overdue = tone === "overdue";

  return (
    <span className={overdue ? "font-medium text-danger" : "text-muted"}>
      {formatDateId(task.due_date)}
      {overdue ? (
        <span className="block text-[0.75rem]">Lewat tenggat</span>
      ) : null}
    </span>
  );
}

export function TaskRow({ task, projectName, projects, today }: TaskRowProps) {
  const done = task.status === "done";

  return (
    <article className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 py-4 xl:grid-cols-[auto_minmax(0,1fr)_140px_110px_120px_80px_auto] xl:items-center">
      <div className="pt-0.5">
        <ToggleTaskButton id={task.id} title={task.title} done={done} />
      </div>

      <div className="min-w-0">
        <h3
          className={[
            "text-[0.9375rem] font-semibold leading-snug",
            done ? "text-muted line-through decoration-line-strong" : "text-ink",
          ].join(" ")}
        >
          {task.title}
        </h3>

        {task.description ? (
          <p className="mt-1 line-clamp-1 text-[0.8125rem] text-muted">
            {task.description}
          </p>
        ) : null}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.75rem] xl:hidden">
          <span>{projectName ?? "Tanpa proyek"}</span>
          <DueLabel task={task} today={today} />
          <StatusLabel status={task.status} />
          <PriorityLabel priority={task.priority} />
        </div>
      </div>

      <p className="hidden truncate text-[0.8125rem] text-muted xl:block">
        {projectName ?? "Tanpa proyek"}
      </p>

      <p className="hidden text-[0.8125rem] xl:block">
        <DueLabel task={task} today={today} />
      </p>

      <div className="hidden text-[0.8125rem] xl:block">
        <StatusLabel status={task.status} />
      </div>

      <div className="hidden text-[0.8125rem] xl:block">
        <PriorityLabel priority={task.priority} />
      </div>

      <div className="flex items-center justify-end gap-1">
        <TaskDialog
          projects={projects}
          task={task}
          triggerLabel="Ubah"
          triggerVariant="quiet"
          triggerSize="small"
        />
        <DeleteTaskDialog id={task.id} title={task.title} />
      </div>
    </article>
  );
}
