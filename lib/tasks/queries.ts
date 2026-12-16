import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Task } from "@/lib/database.types";
import {
  addDaysIso,
  todayIso,
} from "@/lib/tasks/date";
import type { TaskFilters } from "@/lib/tasks/filters";
import { getTaskOrder } from "@/lib/tasks/order";
import { escapeLikePattern } from "@/lib/tasks/search";

type Client = SupabaseClient<Database>;

function fail(context: string, error: { message: string }): never {
  throw new Error(`${context}: ${error.message}`);
}

function countOrFail(
  result: { count: number | null; error: { message: string } | null },
  context: string,
) {
  if (result.error) {
    fail(context, result.error);
  }

  if (typeof result.count !== "number") {
    throw new Error(`${context}: jumlah tidak tersedia.`);
  }

  return result.count;
}

export async function listTasks(
  supabase: Client,
  userId: string,
  filters: TaskFilters,
): Promise<{ tasks: Task[]; total: number }> {
  const today = todayIso();
  let query = supabase
    .from("tasks")
    .select("*", { count: "exact" })
    .eq("user_id", userId);

  if (filters.q) {
    query = query.ilike("title", `%${escapeLikePattern(filters.q)}%`);
  }

  if (filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.priority !== "all") {
    query = query.eq("priority", filters.priority);
  }

  if (filters.project !== "all") {
    query = query.eq("project_id", filters.project);
  }

  switch (filters.due) {
    case "overdue":
      query = query.lt("due_date", today).neq("status", "done");
      break;
    case "today":
      query = query.eq("due_date", today).neq("status", "done");
      break;
    case "week":
      query = query
        .gte("due_date", today)
        .lte("due_date", addDaysIso(today, 7))
        .neq("status", "done");
      break;
    case "none":
      query = query.is("due_date", null);
      break;
    default:
      break;
  }

  for (const order of getTaskOrder(filters.sort)) {
    query = query.order(order.column, {
      ascending: order.ascending,
      nullsFirst: order.nullsFirst,
    });
  }

  const { data, error, count } = await query.limit(200);

  if (error) {
    fail("Gagal memuat tugas", error);
  }

  return { tasks: data ?? [], total: count ?? data?.length ?? 0 };
}

export async function getDashboardCounts(
  supabase: Client,
  userId: string,
) {
  const today = todayIso();
  const weekEnd = addDaysIso(today, 7);

  const [active, done, dueSoon] = await Promise.all([
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .neq("status", "done"),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "done"),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .neq("status", "done")
      .gte("due_date", today)
      .lte("due_date", weekEnd),
  ]);

  return {
    active: countOrFail(active, "Gagal menghitung tugas aktif"),
    done: countOrFail(done, "Gagal menghitung tugas selesai"),
    dueSoon: countOrFail(dueSoon, "Gagal menghitung tenggat dekat"),
  };
}

export async function getFocusTasks(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .neq("status", "done")
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("priority", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) {
    fail("Gagal memuat tugas utama", error);
  }

  return data ?? [];
}

export async function getRecentTasks(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(5);

  if (error) {
    fail("Gagal memuat pembaruan terbaru", error);
  }

  return data ?? [];
}
