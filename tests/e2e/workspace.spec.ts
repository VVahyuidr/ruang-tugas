import { expect, test } from "@playwright/test";
import {
  accountA,
  capture,
  expectNoHorizontalOverflow,
  requireAccounts,
  requireWrites,
  signIn,
  waitForFonts,
} from "./helpers";

const widths = [320, 375, 768, 1024, 1440];
const workspaceRoutes = ["/dashboard", "/tasks", "/projects", "/settings"];

test.describe("workspace dengan akun uji", () => {
  test.beforeEach(async ({ page }) => {
    requireAccounts();
    await signIn(page, accountA.email, accountA.password);
  });

  for (const width of widths) {
    test(`rute workspace tidak meluber horizontal pada ${width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });

      for (const route of workspaceRoutes) {
        await page.goto(route);
        await expect(page.locator("h1")).toBeVisible();
        await waitForFonts(page);
        await expectNoHorizontalOverflow(page);
      }

      await page.goto("/dashboard");
      await capture(page, testInfo, `dashboard-${width}`);
    });
  }

  test("navigasi desktop menandai halaman aktif dan berpindah rute", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/dashboard");

    const nav = page.getByRole("navigation", { name: "Navigasi utama" });
    await expect(nav.getByRole("link", { name: /Dashboard/ })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await nav.getByRole("link", { name: /Tugas/ }).click();
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(nav.getByRole("link", { name: /Tugas/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("menu mobile dapat dibuka, ditutup dengan Escape, dan dipakai", async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/dashboard");

    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();

    const dialog = page.getByRole("dialog", { name: "RuangTugas" });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: /Pengaturan/ }),
    ).toBeVisible();
    await capture(page, testInfo, "mobile-nav-375");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();

    await menu.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: /Tugas/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/tasks$/);
  });

  test("skip link memindahkan fokus ke konten utama", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/dashboard");

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Lewati ke konten" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    await expect(page.locator("#main")).toBeFocused();
  });

  test("dialog proyek memfokuskan field, memvalidasi, dan mengembalikan fokus", async ({
    page,
  }, testInfo) => {
    await page.goto("/projects");

    const trigger = page.getByRole("button", { name: "Proyek baru" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Proyek baru" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Nama proyek")).toBeFocused();

    const describedBy = await dialog.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const description = await page.evaluate(
      (id) => document.getElementById(id)?.textContent ?? "",
      describedBy ?? "",
    );
    expect(description).toContain("Beri nama yang mudah dikenali");

    await dialog.getByRole("button", { name: "Buat proyek" }).click();
    await expect(dialog.getByRole("alert")).toContainText(
      "Periksa kembali isian proyek.",
    );
    await expect(page.locator("#name-error")).toHaveText(
      "Nama proyek wajib diisi.",
    );
    await capture(page, testInfo, "project-dialog-validation");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("dialog tugas menyebut deskripsi dan tombol Batal menutupnya", async ({
    page,
  }) => {
    await page.goto("/tasks");

    const trigger = page.getByRole("button", { name: "Tugas baru" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Tugas baru" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Judul tugas")).toBeFocused();

    const describedBy = await dialog.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const description = await page.evaluate(
      (id) => document.getElementById(id)?.textContent ?? "",
      describedBy ?? "",
    );
    expect(description).toContain("Isi judul");

    await dialog.getByRole("button", { name: "Batal" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("pilihan tema di pengaturan bertahan setelah muat ulang", async ({
    page,
  }, testInfo) => {
    requireWrites();

    await page.goto("/settings");

    const checkedTheme = page.locator('input[name="theme"]:checked');
    const initialTheme = await checkedTheme.getAttribute("value");
    expect(initialTheme).toBeTruthy();

    const targetTheme = initialTheme === "dark" ? "light" : "dark";
    await page.locator(`input[name="theme"][value="${targetTheme}"]`).check();

    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      targetTheme,
    );
    await expect(
      page.getByText("Tema disimpan.", { exact: true }),
    ).toBeVisible();
    await capture(page, testInfo, `settings-theme-${targetTheme}`);

    await page.reload();
    await expect(
      page.locator(`input[name="theme"][value="${targetTheme}"]`),
    ).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      targetTheme,
    );

    await page
      .locator(`input[name="theme"][value="${initialTheme}"]`)
      .check();
    await expect(
      page.getByText("Tema disimpan.", { exact: true }),
    ).toBeVisible();

    if (initialTheme === "system") {
      expect(
        await page.locator("html").getAttribute("data-theme"),
      ).toBeNull();
    } else {
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        initialTheme ?? "",
      );
    }
  });
});
