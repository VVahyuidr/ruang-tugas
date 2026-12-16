import { expect, test } from "@playwright/test";
import {
  capture,
  supabaseConfigured,
  tabTo,
} from "./helpers";

const publicPages = [
  {
    path: "/login",
    heading: "Masuk ke ruang kerja",
    field: "Email",
    submit: "Masuk",
  },
  {
    path: "/signup",
    heading: "Buat ruang kerja",
    field: "Nama tampilan",
    submit: "Buat akun",
  },
  {
    path: "/forgot-password",
    heading: "Atur ulang kata sandi",
    field: "Email",
    submit: "Kirim tautan",
  },
];

for (const entry of publicPages) {
  test(`${entry.path} terbuka saat belum masuk`, async ({ page }) => {
    await page.goto(entry.path);

    await expect(
      page.getByRole("heading", { level: 1, name: entry.heading }),
    ).toBeVisible();
    await expect(page.getByLabel(entry.field)).toBeVisible();
    await expect(
      page.getByRole("button", { name: entry.submit, exact: true }),
    ).toBeVisible();

    if (supabaseConfigured) {
      await expect(page.getByLabel(entry.field)).toBeEnabled();
      await expect(
        page.getByRole("button", { name: entry.submit, exact: true }),
      ).toBeEnabled();
    }
  });
}

const protectedRoutes = ["/dashboard", "/tasks", "/projects", "/settings"];

for (const route of protectedRoutes) {
  test(`${route} mengarahkan pengunjung ke login dengan next`, async ({
    page,
  }) => {
    test.skip(
      !supabaseConfigured,
      "Redirect proxy membutuhkan NEXT_PUBLIC_SUPABASE_*.",
    );

    await page.goto(route);

    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/login" && url.searchParams.get("next") === route,
      { timeout: 25_000 },
    );
    await expect(
      page.getByRole("heading", { name: "Masuk ke ruang kerja" }),
    ).toBeVisible();
  });
}

test("login menampilkan pesan validasi untuk isian kosong", async ({
  page,
}, testInfo) => {
  test.skip(
    !supabaseConfigured,
    "Server action validasi membutuhkan NEXT_PUBLIC_SUPABASE_*.",
  );

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();

  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Periksa kembali email dan kata sandi.",
  );
  await expect(page.locator("#email-error")).toHaveText("Email wajib diisi.");
  await expect(page.locator("#password-error")).toHaveText(
    "Kata sandi wajib diisi.",
  );
  await expect(page.getByLabel("Email")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Kata sandi")).toHaveAttribute(
    "aria-invalid",
    "true",
  );

  await capture(page, testInfo, "login-validation");
});

test("daftar menampilkan pesan validasi per field", async ({
  page,
}, testInfo) => {
  test.skip(
    !supabaseConfigured,
    "Server action validasi membutuhkan NEXT_PUBLIC_SUPABASE_*.",
  );

  await page.goto("/signup");
  await page.getByLabel("Nama tampilan").fill("A");
  await page.getByLabel("Email").fill("bukan-email");
  await page.getByLabel("Kata sandi").fill("pendek");
  await page.getByRole("button", { name: "Buat akun", exact: true }).click();

  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Periksa kembali isian pendaftaran.",
  );
  await expect(page.locator("#displayName-error")).toHaveText(
    "Nama minimal 2 karakter.",
  );
  await expect(page.locator("#email-error")).toHaveText(
    "Masukkan alamat email yang valid.",
  );
  await expect(page.locator("#password-error")).toHaveText(
    "Kata sandi minimal 8 karakter.",
  );

  await capture(page, testInfo, "signup-validation");
});

test("lupa kata sandi menampilkan pesan validasi email", async ({
  page,
}, testInfo) => {
  test.skip(
    !supabaseConfigured,
    "Server action validasi membutuhkan NEXT_PUBLIC_SUPABASE_*.",
  );

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("bukan-email");
  await page.getByRole("button", { name: "Kirim tautan", exact: true }).click();

  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Masukkan email yang valid.",
  );
  await expect(page.locator("#email-error")).toHaveText(
    "Masukkan alamat email yang valid.",
  );

  await capture(page, testInfo, "forgot-password-validation");
});

test("fokus keyboard terlihat dan urutannya masuk akal di login", async ({
  page,
}, testInfo) => {
  test.skip(
    !supabaseConfigured,
    "Field login dinonaktifkan tanpa NEXT_PUBLIC_SUPABASE_*.",
  );

  await page.goto("/login");

  await tabTo(page, "#email");
  const outline = await page.locator("#email").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      width: style.outlineWidth,
      style: style.outlineStyle,
    };
  });
  expect(outline.width).toBe("2px");
  expect(outline.style).toBe("solid");

  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Kata sandi")).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Lupa kata sandi?" }),
  ).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Masuk", exact: true }),
  ).toBeFocused();

  await capture(page, testInfo, "login-focus");
});
