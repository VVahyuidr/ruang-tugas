import { describe, expect, it } from "vitest";
import { escapeLikePattern } from "@/lib/tasks/search";
import { parseThemeCookie } from "@/lib/theme";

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
