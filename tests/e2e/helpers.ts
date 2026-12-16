import { expect, test, type Page, type TestInfo } from "@playwright/test";

export const baseURL =
  process.env.E2E_BASE_URL?.trim() || "http://localhost:3000";

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export const accountA = {
  email: process.env.E2E_USER_A_EMAIL ?? "",
  password: process.env.E2E_USER_A_PASSWORD ?? "",
};

export const accountB = {
  email: process.env.E2E_USER_B_EMAIL ?? "",
  password: process.env.E2E_USER_B_PASSWORD ?? "",
};

export function hasAccounts() {
  return Boolean(
    accountA.email &&
      accountA.password &&
      accountB.email &&
      accountB.password,
  );
}

export function requireAccounts() {
  test.skip(
    !supabaseConfigured,
    "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belum tersedia.",
  );
  test.skip(
    !hasAccounts(),
    "E2E_USER_A_* dan E2E_USER_B_* belum diisi di .env.local.",
  );
}

function supabaseProjectRef() {
  try {
    return (
      new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname.split(".")[0] ??
      ""
    );
  } catch {
    return "";
  }
}

export function requireWrites() {
  test.skip(
    process.env.E2E_ALLOW_WRITES !== "1",
    "Tes menulis data dilewati. Set E2E_ALLOW_WRITES=1 hanya untuk proyek Supabase khusus pengujian.",
  );
  test.skip(
    !process.env.E2E_TEST_PROJECT_REF ||
      supabaseProjectRef() !== process.env.E2E_TEST_PROJECT_REF,
    "E2E_TEST_PROJECT_REF belum diisi atau tidak cocok dengan NEXT_PUBLIC_SUPABASE_URL. Tes tulis hanya boleh ke proyek khusus pengujian.",
  );
}

export function uniqueName(prefix: string) {
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix} ${stamp}-${random}`;
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(
    /\/(dashboard|tasks|projects|settings)(\?.*)?$/,
    { timeout: 25_000 },
  );
}

export async function signOut(page: Page) {
  await page.goto("/settings");
  await page
    .getByRole("button", { name: "Keluar dari akun ini" })
    .click();
  await expect(page).toHaveURL(/\/login$/, { timeout: 25_000 });
}

export async function ensureSignedInAs(
  page: Page,
  email: string,
  password: string,
) {
  await page.goto("/login");
  if (new URL(page.url()).pathname !== "/login") {
    await signOut(page);
  }
  await signIn(page, email, password);
}

export async function waitForFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

export async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    return {
      clientWidth: root.clientWidth,
      rootScrollWidth: root.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
    };
  });

  expect(
    metrics.rootScrollWidth,
    `Dokumen melebar: scrollWidth ${metrics.rootScrollWidth}px > clientWidth ${metrics.clientWidth}px.`,
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);

  expect(
    metrics.bodyScrollWidth,
    `Body melebar: scrollWidth ${metrics.bodyScrollWidth}px > clientWidth ${metrics.clientWidth}px.`,
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

export async function tabTo(page: Page, selector: string, maxTabs = 20) {
  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press("Tab");
    const reached = await page.evaluate((target) => {
      const active = document.activeElement;
      return active instanceof Element && active.matches(target);
    }, selector);

    if (reached) {
      return;
    }
  }

  throw new Error(
    `Fokus tidak sampai ke ${selector} setelah ${maxTabs} kali Tab.`,
  );
}

export async function capture(
  page: Page,
  testInfo: TestInfo,
  name: string,
) {
  await page.screenshot({
    path: testInfo.outputPath(`${name}.png`),
    fullPage: true,
  });
}

export async function cleanupProjectAndTask(
  page: Page,
  projectName: string,
  taskTitle: string,
) {
  try {
    await ensureSignedInAs(page, accountA.email, accountA.password);
  } catch {
    // Pembersihan bersifat best-effort agar kegagalan asli tetap terlihat.
    return;
  }

  try {
    await page.goto(`/tasks?q=${encodeURIComponent(taskTitle)}`);
    const deleteTask = page.getByRole("button", {
      name: `Hapus tugas ${taskTitle}`,
    });
    if (await deleteTask.isVisible().catch(() => false)) {
      await deleteTask.click();
      await page
        .getByRole("dialog", { name: "Hapus tugas?" })
        .getByRole("button", { name: "Hapus tugas", exact: true })
        .click();
      await expect(deleteTask).toHaveCount(0);
    }
  } catch {
    // Lanjut ke pembersihan proyek meski pembersihan tugas gagal.
  }

  try {
    await page.goto("/projects");
    const deleteProject = page.getByRole("button", {
      name: `Hapus proyek ${projectName}`,
    });
    if (await deleteProject.isVisible().catch(() => false)) {
      await deleteProject.click();
      await page
        .getByRole("dialog", { name: "Hapus proyek?" })
        .getByRole("button", { name: "Hapus proyek", exact: true })
        .click();
      await expect(deleteProject).toHaveCount(0);
    }
  } catch {
    // Pembersihan proyek juga best-effort.
  }
}
