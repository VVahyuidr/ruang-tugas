import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "@/lib/env";
import { safeNextPath } from "@/lib/navigation";
import { createClient } from "@/lib/supabase/server";

const AUTH_CACHE_HEADERS = {
  "Cache-Control":
    "private, no-cache, no-store, must-revalidate, max-age=0",
  Expires: "0",
  Pragma: "no-cache",
};

function redirectTo(url: string) {
  const response = NextResponse.redirect(url);

  for (const [name, value] of Object.entries(AUTH_CACHE_HEADERS)) {
    response.headers.set(name, value);
  }

  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams.get("next"));

  if (!hasSupabaseEnv()) {
    return redirectTo(`${origin}/login?error=config`);
  }

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return redirectTo(`${origin}${next}`);
      }
    } catch {
      // Fall through to the failure redirect.
    }
  }

  if (tokenHash && type) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as EmailOtpType,
      });
      if (!error) {
        return redirectTo(`${origin}${next}`);
      }
    } catch {
      // Fall through to the failure redirect.
    }
  }

  return redirectTo(`${origin}/login?error=confirm`);
}
