"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import type { ActionResult, FormState } from "@/lib/form-state";
import { createClient } from "@/lib/supabase/server";
import {
  collectFieldErrors,
  isTaskStatus,
  taskSchema,
} from "@/lib/validation/entities";

const uuidSchema = z.uuid();

function revalidateTaskViews() {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
}

async function assertProjectOwnership(
  projectId: string,
  userId: string,
) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  return Boolean(data);
}

export async function saveTaskAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const idValue = formData.get("id");
  const id = typeof idValue === "string" && idValue ? idValue : null;

  if (id && !uuidSchema.safeParse(id).success) {
    return { status: "error", message: "Tugas tidak ditemukan." };
  }

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    projectId: formData.get("projectId"),
    status: formData.get("status"),
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali isian tugas.",
      errors: collectFieldErrors(parsed.error),
      values: {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        projectId: String(formData.get("projectId") ?? ""),
        status: String(formData.get("status") ?? ""),
        priority: String(formData.get("priority") ?? ""),
        dueDate: String(formData.get("dueDate") ?? ""),
      },
    };
  }

  const { projectId, status } = parsed.data;

  if (projectId && !(await assertProjectOwnership(projectId, user.id))) {
    return {
      status: "error",
      message: "Proyek yang dipilih tidak tersedia untuk akun ini.",
      errors: { projectId: "Pilih proyek milik Anda." },
    };
  }

  const supabase = await createClient();

  if (id) {
    const { data: existing } = await supabase
      .from("tasks")
      .select("id, completed_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existing) {
      return { status: "error", message: "Tugas tidak ditemukan." };
    }

    const completedAt =
      status === "done"
        ? existing.completed_at ?? new Date().toISOString()
        : null;

    const { error } = await supabase
      .from("tasks")
      .update({
        title: parsed.data.title,
        description: parsed.data.description,
        project_id: projectId,
        status,
        priority: parsed.data.priority,
        due_date: parsed.data.dueDate,
        completed_at: completedAt,
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return {
        status: "error",
        message: "Perubahan tugas belum tersimpan. Coba lagi.",
      };
    }

    revalidateTaskViews();
    return { status: "success", message: "Perubahan tugas disimpan." };
  }

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    project_id: projectId,
    status,
    priority: parsed.data.priority,
    due_date: parsed.data.dueDate,
    completed_at: status === "done" ? new Date().toISOString() : null,
  });

  if (error) {
    return {
      status: "error",
      message: "Tugas belum bisa dibuat. Coba lagi.",
    };
  }

  revalidateTaskViews();
  return { status: "success", message: "Tugas dibuat." };
}

export async function toggleTaskAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const id = formData.get("id");

  if (typeof id !== "string" || !uuidSchema.safeParse(id).success) {
    return { status: "error", message: "Tugas tidak ditemukan." };
  }

  const supabase = await createClient();
  const { data: task } = await supabase
    .from("tasks")
    .select("id, status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!task) {
    return { status: "error", message: "Tugas tidak ditemukan." };
  }

  const nextStatus = task.status === "done" ? "todo" : "done";
  const { error } = await supabase
    .from("tasks")
    .update({
      status: nextStatus,
      completed_at: nextStatus === "done" ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return {
      status: "error",
      message: "Status tugas belum berubah. Coba lagi.",
    };
  }

  revalidateTaskViews();
  return {
    status: "success",
    message:
      nextStatus === "done" ? "Tugas ditandai selesai." : "Tugas dibuka lagi.",
  };
}

export async function deleteTaskAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const id = formData.get("id");

  if (typeof id !== "string" || !uuidSchema.safeParse(id).success) {
    return { status: "error", message: "Tugas tidak ditemukan." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      status: "error",
      message: "Tugas tidak dapat dihapus. Muat ulang lalu coba lagi.",
    };
  }

  revalidateTaskViews();
  return { status: "success", message: "Tugas dihapus." };
}

export async function setTaskStatusAction(
  id: string,
  status: string,
): Promise<ActionResult> {
  const user = await requireUser();
  if (!uuidSchema.safeParse(id).success || !isTaskStatus(status)) {
    return { status: "error", message: "Status tugas tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      status,
      completed_at: status === "done" ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { status: "error", message: "Status tugas belum berubah." };
  }

  revalidateTaskViews();
  return { status: "success" };
}
