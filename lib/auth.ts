import { cache } from "react";
import { redirect } from "next/navigation";
import type { Profile } from "@/lib/database.types";
import { hasSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type SessionUser = {
  id: string;
  email: string | null;
  profile: Profile;
};

function fallbackProfile(id: string, email: string | null): Profile {
  const now = new Date().toISOString();
  return {
    id,
    display_name: email?.split("@")[0] || "Pengguna",
    theme: "system",
    created_at: now,
    updated_at: now,
  };
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  const id = String(data.claims.sub);
  const email =
    typeof data.claims.email === "string" ? data.claims.email : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, theme, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (profile) {
    return { id, email, profile };
  }

  const { data: created } = await supabase
    .from("profiles")
    .insert({ id, display_name: fallbackProfile(id, email).display_name })
    .select("id, display_name, theme, created_at, updated_at")
    .maybeSingle();

  return { id, email, profile: created ?? fallbackProfile(id, email) };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
