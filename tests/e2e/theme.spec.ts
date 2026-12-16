import { expect, test, type Page } from "@playwright/test";
import { baseURL, capture } from "./helpers";

const THEME_COLORS = {
  light: {
    background: "rgb(245, 241, 232)",
    scheme: "light",
  },
  dark: {
    background: "rgb(20, 19, 15)",
    scheme: "dark",
  },
} as const;

async function setThemeCookie(page: Page, value: "light" | "dark") {
  await page.context().addCookies([
    {
      name: "rt-theme",
      value,
      url: baseURL,
    },
  ]);
}

async function readTheme(page: Page) {
  return page.evaluate(() => ({
    attribute: document.documentElement.dataset.theme ?? null,
    background: getComputedStyle(document.body).backgroundColor,
    scheme: getComputedStyle(document.documentElement).colorScheme,
  }));
}

test("cookie tema terang menghasilkan tampilan terang", async ({
  page,
}, testInfo) => {
  await setThemeCookie(page, "light");
  await page.goto("/login");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const theme = await readTheme(page);
  expect(theme.background).toBe(THEME_COLORS.light.background);
  expect(theme.scheme).toBe(THEME_COLORS.light.scheme);

  await capture(page, testInfo, "theme-light");
});

test("cookie tema gelap menghasilkan tampilan gelap", async ({
  page,
}, testInfo) => {
  await setThemeCookie(page, "dark");
  await page.goto("/login");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const theme = await readTheme(page);
  expect(theme.background).toBe(THEME_COLORS.dark.background);
  expect(theme.scheme).toBe(THEME_COLORS.dark.scheme);

  await capture(page, testInfo, "theme-dark");
});

test.describe("tanpa cookie tema", () => {
  test.use({ colorScheme: "dark" });

  test("tampilan mengikuti preferensi sistem gelap", async ({
    page,
  }, testInfo) => {
    await page.goto("/login");

    const theme = await readTheme(page);
    expect(theme.attribute).toBeNull();
    expect(theme.background).toBe(THEME_COLORS.dark.background);
    expect(theme.scheme).toBe(THEME_COLORS.dark.scheme);

    await capture(page, testInfo, "theme-system-dark");
  });
});
