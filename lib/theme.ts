import type { ThemePreference } from "@/lib/database.types";

export const THEME_COOKIE = "rt-theme";
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseThemeCookie(
  value: string | undefined,
): "light" | "dark" | undefined {
  return value === "light" || value === "dark" ? value : undefined;
}

export function themeCookieOptions() {
  return {
    path: "/",
    maxAge: THEME_COOKIE_MAX_AGE,
    sameSite: "lax" as const,
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
  };
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function resolveThemePreference(
  profileTheme: ThemePreference | null | undefined,
  cookieTheme: "light" | "dark" | undefined,
): ThemePreference {
  return profileTheme ?? cookieTheme ?? "system";
}
