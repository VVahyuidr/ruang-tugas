import { describe, expect, it } from "vitest";
import { escapeLikePattern } from "@/lib/tasks/search";
import {
  isThemePreference,
  parseThemeCookie,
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
