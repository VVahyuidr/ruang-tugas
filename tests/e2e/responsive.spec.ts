import { expect, test } from "@playwright/test";
import {
  capture,
  expectNoHorizontalOverflow,
  waitForFonts,
} from "./helpers";

const widths = [320, 375, 768, 1024, 1440];

for (const width of widths) {
  test(`login tidak meluber horizontal pada ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: "Masuk ke ruang kerja" }),
    ).toBeVisible();
    await waitForFonts(page);
    await expectNoHorizontalOverflow(page);
    await capture(page, testInfo, `login-${width}`);
  });
}

const narrowPages = [
  { path: "/signup", heading: "Buat ruang kerja" },
  { path: "/forgot-password", heading: "Atur ulang kata sandi" },
];

for (const entry of narrowPages) {
  test(`${entry.path} muat pada 320px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(entry.path);
    await expect(
      page.getByRole("heading", { name: entry.heading }),
    ).toBeVisible();
    await waitForFonts(page);
    await expectNoHorizontalOverflow(page);
    await capture(page, testInfo, `${entry.path.slice(1)}-320`);
  });
}
