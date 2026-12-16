import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProjectColor, Task } from "@/lib/database.types";

type Client = SupabaseClient<Database>;

export type ProjectWithCounts = {
  id: string;
  name: string;
  description: string | null;
  color: ProjectColor;
  created_at: string;
  updated_at: string;
  activeCount: number;
  doneCount: number;
};

export function summarizeProjectTasks(
  tasks: Pick<Task, "project_id" | "status">[],
) {
  const counts = new Map<string, { activeCount: number; doneCount: number }>();

  for (const task of tasks) {
    if (!task.project_id) {
      continue;
    }

    const current = counts.get(task.project_id) ?? {
      activeCount: 0,
      doneCount: 0,
    };

    if (task.status === "done") {
      current.doneCount += 1;
    } else {
      current.activeCount += 1;
    }

    counts.set(task.project_id, current);
  }

  return counts;
}

export async function listProjectsWithCounts(
  supabase: Client,
  userId: string,
): Promise<ProjectWithCounts[]> {
  const [projectsResult, tasksResult] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, description, color, created_at, updated_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select("project_id, status")
      .eq("user_id", userId)
      .not("project_id", "is", null),
  ]);

  if (projectsResult.error) {
    throw new Error(
      `Gagal memuat proyek: ${projectsResult.error.message}`,
    );
  }

  if (tasksResult.error) {
    throw new Error(
      `Gagal menghitung tugas proyek: ${tasksResult.error.message}`,
    );
  }

  const counts = summarizeProjectTasks(tasksResult.data ?? []);

  return (projectsResult.data ?? []).map((project) => ({
    ...project,
    ...(counts.get(project.id) ?? { activeCount: 0, doneCount: 0 }),
  }));
}

export async function listProjectOptions(
  supabase: Client,
  userId: string,
) {
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, color")
    .eq("user_id", userId)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat pilihan proyek: ${error.message}`);
  }

  return data ?? [];
}
