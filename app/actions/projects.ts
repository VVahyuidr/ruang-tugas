"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth";
import type { ActionResult, FormState } from "@/lib/form-state";
import { createClient } from "@/lib/supabase/server";
import {
  collectFieldErrors,
  projectSchema,
} from "@/lib/validation/entities";

const uuidSchema = z.uuid();

function revalidateProjectViews() {
  revalidatePath("/projects");
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function saveProjectAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const idValue = formData.get("id");
  const id = typeof idValue === "string" && idValue ? idValue : null;

  if (id && !uuidSchema.safeParse(id).success) {
    return { status: "error", message: "Proyek tidak ditemukan." };
  }

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    color: formData.get("color"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali isian proyek.",
      errors: collectFieldErrors(parsed.error),
      values: {
        name: String(formData.get("name") ?? ""),
        description: String(formData.get("description") ?? ""),
        color: String(formData.get("color") ?? ""),
      },
    };
  }

  const supabase = await createClient();

  if (id) {
    const { data, error } = await supabase
      .from("projects")
      .update({
        name: parsed.data.name,
        description: parsed.data.description,
        color: parsed.data.color,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      return {
        status: "error",
        message: "Perubahan proyek belum tersimpan. Coba lagi.",
        values: {
          name: parsed.data.name,
          description: parsed.data.description ?? "",
          color: parsed.data.color,
        },
      };
    }

    revalidateProjectViews();
    return { status: "success", message: "Perubahan proyek disimpan." };
  }

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    name: parsed.data.name,
    description: parsed.data.description,
    color: parsed.data.color,
  });

  if (error) {
    return {
      status: "error",
      message: "Proyek belum bisa dibuat. Coba lagi.",
      values: {
        name: parsed.data.name,
        description: parsed.data.description ?? "",
        color: parsed.data.color,
      },
    };
  }

  revalidateProjectViews();
  return { status: "success", message: "Proyek dibuat." };
}

export async function deleteProjectAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      status: "error",
      message: "Sesi sudah berakhir. Masuk kembali untuk menghapus proyek.",
    };
  }
  const id = formData.get("id");

  if (typeof id !== "string" || !uuidSchema.safeParse(id).success) {
    return { status: "error", message: "Proyek tidak ditemukan." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      status: "error",
      message: "Proyek tidak dapat dihapus. Muat ulang lalu coba lagi.",
    };
  }

  revalidateProjectViews();
  return { status: "success", message: "Proyek dihapus. Tugasnya tetap tersimpan." };
}
