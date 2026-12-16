import type { Metadata } from "next";
import Link from "next/link";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { PageHeader } from "@/components/ui/page-header";
import { StatusLabel } from "@/components/ui/task-meta";
import { requireUser } from "@/lib/auth";
import type { Task } from "@/lib/database.types";
import { listProjectOptions } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import {
  formatDateId,
  formatDateTimeId,
  getDueTone,
  todayIso,
} from "@/lib/tasks/date";
import {
  getDashboardCounts,
  getFocusTasks,
  getRecentTasks,
} from "@/lib/tasks/queries";

export const metadata: Metadata = {
  title: "Dashboard",
};

function MiniTask({
  task,
  projectName,
  today,
  showUpdated,
}: {
  task: Task;
  projectName: string | null;
  today: string;
  showUpdated?: boolean;
}) {
  const tone = getDueTone(task.due_date, today, task.status);

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <span className="shrink-0 text-[0.75rem]">
          <StatusLabel status={task.status} />
        </span>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.75rem] text-muted">
        <span>{projectName ?? "Tanpa proyek"}</span>
        {task.due_date ? (
          <span className={tone === "overdue" ? "font-medium text-danger" : ""}>
            {formatDateId(task.due_date)}
            {tone === "overdue" ? " (lewat tenggat)" : ""}
          </span>
        ) : (
          <span>Tanpa tenggat</span>
        )}
        {showUpdated ? (
          <span>Diubah {formatDateTimeId(task.updated_at)}</span>
        ) : null}
      </p>
    </li>
  );
}

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;
  const passwordUpdated = params.status === "password-updated";
  const user = await requireUser();
  const supabase = await createClient();

  const [counts, focusTasks, recentTasks, projects] = await Promise.all([
    getDashboardCounts(supabase, user.id),
    getFocusTasks(supabase, user.id),
    getRecentTasks(supabase, user.id),
    listProjectOptions(supabase, user.id),
  ]);

  const projectNames = new Map(
    projects.map((project) => [project.id, project.name]),
  );
  const today = todayIso();
  const firstName = user.profile.display_name.split(/\s+/)[0];
  const projectName = (task: Task) =>
    task.project_id ? (projectNames.get(task.project_id) ?? null) : null;

  const stats = [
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

  return (
    <>
      <PageHeader
        index="01"
        label="Dashboard"
        title={`Selamat datang kembali, ${firstName}.`}
        description="Ringkasan ini dihitung dari tugas milik akun Anda. Mulai dari yang paling dekat tenggatnya."
        actions={
          <>
            <TaskDialog
              projects={projects}
              triggerLabel="Tugas baru"
              triggerVariant="primary"
            />
            <Link href="/tasks" className="btn btn-secondary">
              Semua tugas
            </Link>
          </>
        }
      />

      {passwordUpdated ? (
        <p
          role="status"
          className="mb-6 rounded-md border border-success/40 bg-success-soft px-3 py-2.5 text-[0.8125rem] text-success"
        >
          Kata sandi diperbarui. Gunakan kata sandi baru saat masuk berikutnya.
        </p>
      ) : null}

      <section aria-label="Ringkasan tugas" className="panel grid sm:grid-cols-3">
        {stats.map((stat, position) => (
          <div
            key={stat.label}
            className={[
              "px-5 py-5",
              position > 0
                ? "border-t border-line sm:border-l sm:border-t-0"
                : "",
            ].join(" ")}
          >
            <p className="flex items-center gap-2">
              <span className="index-numeral">{stat.index}</span>
              <span className="text-[0.75rem] font-medium text-muted">
                {stat.label}
              </span>
            </p>
            <p className="stat-number mt-3">{stat.value}</p>
            <p className="mt-1 text-[0.75rem] text-muted">{stat.note}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-6 min-[900px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section className="panel">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="section-title">Fokus berikutnya</h2>
            <span className="index-numeral">01</span>
          </div>

          {focusTasks.length > 0 ? (
            <ul className="rule-list px-5">
              {focusTasks.map((task) => (
                <MiniTask
                  key={task.id}
                  task={task}
                  projectName={projectName(task)}
                  today={today}
                />
              ))}
            </ul>
          ) : (
            <div className="px-5 py-8">
              <p className="text-sm font-semibold">Tidak ada tugas aktif.</p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Semua tugas sudah selesai, atau Anda belum membuat tugas.
              </p>
            </div>
          )}

          <div className="border-t border-line px-5 py-3">
            <Link href="/tasks" className="link-quiet text-[0.8125rem]">
              Buka semua tugas
            </Link>
          </div>
        </section>

        <section className="panel">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="section-title">Pembaruan terbaru</h2>
            <span className="index-numeral">02</span>
          </div>

          {recentTasks.length > 0 ? (
            <ul className="rule-list px-5">
              {recentTasks.map((task) => (
                <MiniTask
                  key={task.id}
                  task={task}
                  projectName={projectName(task)}
                  today={today}
                  showUpdated
                />
              ))}
            </ul>
          ) : (
            <div className="px-5 py-8">
              <p className="text-sm font-semibold">Belum ada pembaruan.</p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Tugas yang Anda ubah akan muncul di sini.
              </p>
            </div>
          )}

          <div className="border-t border-line px-5 py-3">
            <Link href="/projects" className="link-quiet text-[0.8125rem]">
              Lihat proyek
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
