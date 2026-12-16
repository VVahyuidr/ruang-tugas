import { expect, test } from "@playwright/test";
import {
  accountA,
  accountB,
  capture,
  cleanupProjectAndTask,
  requireAccounts,
  requireWrites,
  signIn,
  signOut,
  uniqueName,
} from "./helpers";

test("alur proyek dan tugas lengkap serta isolasi data antar pengguna", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  requireAccounts();
  requireWrites();

  const projectName = uniqueName("Proyek E2E");
  const taskTitle = uniqueName("Tugas E2E");
  let cleanedUp = false;

  try {
    await signIn(page, accountA.email, accountA.password);

    await page.goto("/projects");
    await page.getByRole("button", { name: "Proyek baru" }).click();
    const projectDialog = page.getByRole("dialog", { name: "Proyek baru" });
    await projectDialog.getByLabel("Nama proyek").fill(projectName);
    await projectDialog
      .getByLabel("Deskripsi")
      .fill("Dibuat oleh tes Playwright.");
    await projectDialog.getByRole("button", { name: "Buat proyek" }).click();

    await expect(
      page.getByText("Proyek dibuat.", { exact: true }),
    ).toBeVisible();
    await expect(projectDialog).toBeHidden();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();
    await capture(page, testInfo, "flow-project-created");

    await page.goto("/tasks");
    await page.getByRole("button", { name: "Tugas baru" }).click();
    const taskDialog = page.getByRole("dialog", { name: "Tugas baru" });
    await taskDialog.getByLabel("Judul tugas").fill(taskTitle);
    await taskDialog
      .getByLabel("Deskripsi")
      .fill("Dibuat oleh tes Playwright.");
    await taskDialog.getByLabel("Proyek").selectOption({ label: projectName });
    await taskDialog.getByLabel("Prioritas").selectOption("high");
    await taskDialog.getByRole("button", { name: "Buat tugas" }).click();

    await expect(
      page.getByText("Tugas dibuat.", { exact: true }),
    ).toBeVisible();
    await expect(taskDialog).toBeHidden();
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: `Tandai selesai tugas: ${taskTitle}` })
      .click();
    await expect(
      page.getByText("Tugas ditandai selesai.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: `Buka lagi tugas: ${taskTitle}` }),
    ).toHaveAttribute("aria-pressed", "true");
    await capture(page, testInfo, "flow-task-done");

    await page.getByLabel("Cari judul").fill(taskTitle);
    await page.getByRole("button", { name: "Terapkan filter" }).click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === "/tasks" && url.searchParams.get("q") === taskTitle,
    );
    await expect(page.getByText(/^1 tugas ditemukan\./)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toBeVisible();
    await capture(page, testInfo, "flow-filter");

    await signOut(page);
    await signIn(page, accountB.email, accountB.password);

    await page.goto("/tasks");
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toHaveCount(0);

    await page.goto("/projects");
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toHaveCount(0);
    await capture(page, testInfo, "flow-isolation-user-b");

    await signOut(page);
    await signIn(page, accountA.email, accountA.password);

    await page.goto(`/tasks?q=${encodeURIComponent(taskTitle)}`);
    await page
      .getByRole("button", { name: `Hapus tugas ${taskTitle}` })
      .click();
    const deleteTaskDialog = page.getByRole("dialog", { name: "Hapus tugas?" });
    const deleteTaskConfirm = deleteTaskDialog.getByRole("button", {
      name: "Hapus tugas",
      exact: true,
    });

    await deleteTaskDialog.locator('input[name="id"]').evaluate((input) => {
      if (input instanceof HTMLInputElement) {
        input.value = "00000000-0000-0000-0000-000000000000";
      }
    });
    await deleteTaskConfirm.click();
    const deleteError = "Tugas tidak dapat dihapus. Muat ulang lalu coba lagi.";
    await expect(deleteTaskDialog.getByRole("alert")).toHaveText(deleteError);
    await expect(
      page.getByRole("status").getByText(deleteError, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toBeVisible();

    await deleteTaskDialog.getByRole("button", { name: "Batal" }).click();
    await expect(deleteTaskDialog).toBeHidden();
    await page
      .getByRole("button", { name: `Hapus tugas ${taskTitle}` })
      .click();
    await deleteTaskConfirm.click();
    await expect(
      page.getByText("Tugas dihapus.", { exact: true }),
    ).toBeVisible();
    await expect(deleteTaskDialog).toBeHidden();
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toHaveCount(0);

    await page.goto("/projects");
    const deleteProjectDialog = page.getByRole("dialog", {
      name: "Hapus proyek?",
    });
    await page
      .getByRole("button", { name: `Hapus proyek ${projectName}` })
      .click();
    await deleteProjectDialog
      .getByRole("button", { name: "Hapus proyek", exact: true })
      .click();
    await expect(
      page.getByText("Proyek dihapus. Tugasnya tetap tersimpan.", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(deleteProjectDialog).toBeHidden();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toHaveCount(0);

    cleanedUp = true;
  } finally {
    if (!cleanedUp) {
      await cleanupProjectAndTask(page, projectName, taskTitle);
    }
  }
});
