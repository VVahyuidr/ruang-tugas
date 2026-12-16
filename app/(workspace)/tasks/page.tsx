import type { Metadata } from "next";
import Link from "next/link";
import { deleteTaskAction } from "@/app/actions/tasks";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { TaskFiltersBar } from "@/components/tasks/task-filters-bar";
import { TaskRow } from "@/components/tasks/task-row";
import { DeleteFeedbackProvider } from "@/components/ui/delete-feedback";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth";
import { listProjectOptions } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import { todayIso } from "@/lib/tasks/date";
import {
  hasActiveTaskFilters,
  parseTaskFilters,
  SORT_LABELS,
} from "@/lib/tasks/filters";
import { listTasks } from "@/lib/tasks/queries";

export const metadata: Metadata = {
  title: "Tugas",
};

type TasksPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const params = await searchParams;
  const filters = parseTaskFilters(params);
  const user = await requireUser();
  const supabase = await createClient();

  const [{ tasks, total }, projects] = await Promise.all([
    listTasks(supabase, user.id, filters),
    listProjectOptions(supabase, user.id),
  ]);

  const projectNames = new Map(
    projects.map((project) => [project.id, project.name]),
  );
  const today = todayIso();
  const active = hasActiveTaskFilters(filters);
  const limited = total > tasks.length;

  return (
    <DeleteFeedbackProvider
      action={deleteTaskAction}
      successFallback="Tugas dihapus."
      errorFallback="Tugas belum bisa dihapus."
    >
      <PageHeader
        index="02"
        label="Tugas"
        title="Daftar tugas"
        description="Kelola tugas, tenggat, dan prioritas. Filter mengikuti data akun Anda dan dapat dibagikan lewat alamat halaman."
        actions={
          <TaskDialog
            projects={projects}
            triggerLabel="Tugas baru"
            triggerVariant="primary"
          />
        }
      />

      <TaskFiltersBar filters={filters} projects={projects} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.8125rem] text-muted">
          {total} tugas ditemukan. Diurutkan: {SORT_LABELS[filters.sort]}.
        </p>
        {active ? <span className="badge badge-accent">Filter aktif</span> : null}
      </div>

      {tasks.length > 0 ? (
        <>
          <div className="mt-2 hidden border-b border-line pb-2 xl:grid xl:grid-cols-[auto_minmax(0,1fr)_140px_110px_120px_80px_auto] xl:gap-3">
            <span aria-hidden="true" className="w-6" />
            <span className="text-[0.75rem] font-semibold text-muted">Tugas</span>
            <span className="text-[0.75rem] font-semibold text-muted">Proyek</span>
            <span className="text-[0.75rem] font-semibold text-muted">Tenggat</span>
            <span className="text-[0.75rem] font-semibold text-muted">Status</span>
            <span className="text-[0.75rem] font-semibold text-muted">Prioritas</span>
            <span className="sr-only">Aksi</span>
          </div>

          <div className="rule-list mt-2">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                projectName={
                  task.project_id
                    ? (projectNames.get(task.project_id) ?? null)
                    : null
                }
                projects={projects}
                today={today}
              />
            ))}
          </div>

          {limited ? (
            <p className="mt-4 text-[0.8125rem] text-muted">
              Menampilkan {tasks.length} dari {total} tugas. Persempit filter
              untuk melihat sisanya.
            </p>
          ) : null}
        </>
      ) : (
        <div className="mt-6">
          {active ? (
            <EmptyState
              title="Tidak ada tugas yang cocok"
              description="Coba longgarkan satu filter atau hapus pencarian, lalu terapkan lagi."
              action={
                <Link href="/tasks" className="btn btn-secondary">
                  Hapus semua filter
                </Link>
              }
            />
          ) : (
            <EmptyState
              title="Belum ada tugas"
              description="Mulai dengan satu tugas kecil. Anda bisa menambahkan proyek dan tenggat nanti."
              action={
                <TaskDialog
                  projects={projects}
                  triggerLabel="Buat tugas pertama"
                  triggerVariant="primary"
                />
              }
            />
          )}
        </div>
      )}
    </DeleteFeedbackProvider>
  );
}
