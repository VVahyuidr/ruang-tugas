import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const userAEmail = process.env.TEST_USER_A_EMAIL;
const userAPassword = process.env.TEST_USER_A_PASSWORD;
const userBEmail = process.env.TEST_USER_B_EMAIL;
const userBPassword = process.env.TEST_USER_B_PASSWORD;

const configured = Boolean(
  url && key && userAEmail && userAPassword && userBEmail && userBPassword,
);

const reason =
  "Tes RLS dilewati: isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, TEST_USER_A_*, dan TEST_USER_B_* di .env.local.";

function createTestClient(): SupabaseClient<Database> {
  return createClient<Database>(url!, key!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

describe.skipIf(!configured)(`RLS RuangTugas (${reason})`, () => {
  const prefix = `rls-${Date.now()}`;
  const clientA = createTestClient();
  const clientB = createTestClient();
  let userAId = "";
  let userBId = "";

  beforeAll(async () => {
    const signInA = await clientA.auth.signInWithPassword({
      email: userAEmail!,
      password: userAPassword!,
    });
    const signInB = await clientB.auth.signInWithPassword({
      email: userBEmail!,
      password: userBPassword!,
    });

    if (signInA.error || signInB.error) {
      throw new Error(
        "Akun uji tidak dapat masuk. Pastikan kedua akun sudah dikonfirmasi dan kredensial di .env.local benar.",
      );
    }

    const claimsA = await clientA.auth.getClaims();
    const claimsB = await clientB.auth.getClaims();
    userAId = String(claimsA.data?.claims?.sub ?? "");
    userBId = String(claimsB.data?.claims?.sub ?? "");
    expect(userAId).not.toBe("");
    expect(userBId).not.toBe("");
    expect(userAId).not.toBe(userBId);
  });

  afterAll(async () => {
    await clientA
      .from("tasks")
      .delete()
      .like("title", `${prefix}%`);
    await clientA
      .from("projects")
      .delete()
      .like("name", `${prefix}%`);
    await clientA.auth.signOut();
    await clientB.auth.signOut();
  });

  it("mengizinkan pemilik membaca dan menulis proyeknya", async () => {
    const { data, error } = await clientA
      .from("projects")
      .insert({ user_id: userAId, name: `${prefix} proyek A` })
      .select()
      .single();

    expect(error).toBeNull();
    expect(data?.user_id).toBe(userAId);
    expect(data?.color).toBe("clay");

    const { data: ownRows } = await clientA
      .from("projects")
      .select("id")
      .eq("id", data!.id);
    expect(ownRows).toHaveLength(1);
  });

  it("menyimpan warna proyek dari enum project_color", async () => {
    const { data, error } = await clientA
      .from("projects")
      .insert({
        user_id: userAId,
        name: `${prefix} proyek warna`,
        color: "olive",
      })
      .select("id, color")
      .single();

    expect(error).toBeNull();
    expect(data?.color).toBe("olive");
  });

  it("menolak pengguna lain membaca, mengubah, dan menghapus proyek", async () => {
    const { data: project } = await clientA
      .from("projects")
      .insert({ user_id: userAId, name: `${prefix} proyek privat` })
      .select()
      .single();

    const { data: readRows } = await clientB
      .from("projects")
      .select("id")
      .eq("id", project!.id);
    expect(readRows).toEqual([]);

    const { data: updatedRows } = await clientB
      .from("projects")
      .update({ name: `${prefix} dibajak` })
      .eq("id", project!.id)
      .select();
    expect(updatedRows).toEqual([]);

    const { data: deletedRows } = await clientB
      .from("projects")
      .delete()
      .eq("id", project!.id)
      .select();
    expect(deletedRows).toEqual([]);

    const { data: stillThere } = await clientA
      .from("projects")
      .select("name")
      .eq("id", project!.id)
      .single();
    expect(stillThere?.name).toBe(`${prefix} proyek privat`);
  });

  it("mempertahankan tugas dan mengosongkan proyek saat proyek dihapus", async () => {
    const { data: project, error: projectError } = await clientA
      .from("projects")
      .insert({ user_id: userAId, name: `${prefix} proyek dihapus` })
      .select()
      .single();

    expect(projectError).toBeNull();

    const { data: task, error: taskError } = await clientA
      .from("tasks")
      .insert({
        user_id: userAId,
        project_id: project!.id,
        title: `${prefix} tugas tanpa proyek`,
      })
      .select()
      .single();

    expect(taskError).toBeNull();

    const { error: deleteError } = await clientA
      .from("projects")
      .delete()
      .eq("id", project!.id);
    expect(deleteError).toBeNull();

    const { data: remaining, error: remainingError } = await clientA
      .from("tasks")
      .select("id, project_id")
      .eq("id", task!.id)
      .single();

    expect(remainingError).toBeNull();
    expect(remaining?.project_id).toBeNull();
  });

  it("mengizinkan pemilik mengelola tugas dan menolak pengguna lain", async () => {
    const { data: task, error } = await clientA
      .from("tasks")
      .insert({
        user_id: userAId,
        title: `${prefix} tugas A`,
        status: "todo",
        priority: "normal",
      })
      .select()
      .single();

    expect(error).toBeNull();
    expect(task?.priority).toBe("normal");

    const { data: ownRows } = await clientA
      .from("tasks")
      .select("id")
      .eq("id", task!.id);
    expect(ownRows).toHaveLength(1);

    const { data: otherRows } = await clientB
      .from("tasks")
      .select("id")
      .eq("id", task!.id);
    expect(otherRows).toEqual([]);

    const { data: otherUpdate } = await clientB
      .from("tasks")
      .update({ title: `${prefix} diubah B` })
      .eq("id", task!.id)
      .select();
    expect(otherUpdate).toEqual([]);

    const { data: otherDelete } = await clientB
      .from("tasks")
      .delete()
      .eq("id", task!.id)
      .select();
    expect(otherDelete).toEqual([]);

    const { error: ownerUpdateError } = await clientA
      .from("tasks")
      .update({ status: "done", completed_at: new Date().toISOString() })
      .eq("id", task!.id);
    expect(ownerUpdateError).toBeNull();
  });

  it("menolak tugas yang menautkan proyek milik pengguna lain", async () => {
    const { data: project } = await clientA
      .from("projects")
      .insert({ user_id: userAId, name: `${prefix} proyek tertaut` })
      .select()
      .single();

    const { error } = await clientB.from("tasks").insert({
      user_id: userBId,
      project_id: project!.id,
      title: `${prefix} tugas lintas pengguna`,
    });

    expect(error).not.toBeNull();

    const { error: spoofedOwnerError } = await clientB.from("tasks").insert({
      user_id: userAId,
      title: `${prefix} pemilik palsu`,
    });

    expect(spoofedOwnerError).not.toBeNull();
  });

  it("membatasi profil pada pemiliknya", async () => {
    const { data: ownProfile } = await clientA
      .from("profiles")
      .select("id")
      .eq("id", userAId)
      .maybeSingle();
    expect(ownProfile?.id).toBe(userAId);

    const { data: otherProfile } = await clientB
      .from("profiles")
      .select("id")
      .eq("id", userAId);
    expect(otherProfile).toEqual([]);

    const { data: otherUpdate } = await clientB
      .from("profiles")
      .update({ display_name: "Diubah pengguna lain" })
      .eq("id", userAId)
      .select();
    expect(otherUpdate).toEqual([]);
  });
});
