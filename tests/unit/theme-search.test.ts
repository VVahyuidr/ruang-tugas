import { describe, expect, it } from "vitest";
import { escapeLikePattern } from "@/lib/tasks/search";
import {
  isThemePreference,
  parseThemeCookie,
  resolveThemePreference,
} from "@/lib/theme";

describe("escapeLikePattern", () => {
  it("mengosongkan wildcard dan backslash", () => {
    expect(escapeLikePattern("50%_off\\test")).toBe("50\\%\\_off\\\\test");
  });

  it("membiarkan teks biasa", () => {
    expect(escapeLikePattern("laporan mingguan")).toBe("laporan mingguan");
  });
});

describe("parseThemeCookie", () => {
  it("hanya menerima terang dan gelap", () => {
    expect(parseThemeCookie("light")).toBe("light");
    expect(parseThemeCookie("dark")).toBe("dark");
    expect(parseThemeCookie("system")).toBeUndefined();
    expect(parseThemeCookie(undefined)).toBeUndefined();
  });
});

describe("isThemePreference", () => {
  it("menerima ketiga preferensi tema", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
  });

  it("menolak nilai lain", () => {
    expect(isThemePreference("sepia")).toBe(false);
    expect(isThemePreference(undefined)).toBe(false);
  });
});

describe("preferensi tema setelah masuk", () => {
  it("memakai tema profil setelah keluar lalu masuk kembali", () => {
    expect(resolveThemePreference("dark", "light")).toBe("dark");
    expect(resolveThemePreference("light", "dark")).toBe("light");
  });

  it("mempertahankan pilihan sistem dari profil", () => {
    expect(resolveThemePreference("system", "dark")).toBe("system");
  });

  it("memakai cookie lama bila profil belum tersedia", () => {
    expect(resolveThemePreference(undefined, "dark")).toBe("dark");
    expect(resolveThemePreference(null, undefined)).toBe("system");
  });
});
