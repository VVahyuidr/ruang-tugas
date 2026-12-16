import { expect, test } from "@playwright/test";
import {
  accountA,
  cleanupProjectAndTask,
  requireAccounts,
  requireWrites,
  signIn,
  uniqueName,
} from "./helpers";

test("hapus proyek mempertahankan tugas tanpa proyek dan menampilkan toast", async ({
  page,
}) => {
  test.setTimeout(180_000);
  requireAccounts();
  requireWrites();

  const projectName = uniqueName("Proyek E2E");
  const taskTitle = uniqueName("Tugas E2E");
  try {
    await signIn(page, accountA.email, accountA.password);

    await page.goto("/projects");
    await page.getByRole("button", { name: "Proyek baru" }).click();
    const projectDialog = page.getByRole("dialog", { name: "Proyek baru" });
    await projectDialog.getByLabel("Nama proyek").fill(projectName);
    await projectDialog.getByRole("button", { name: "Buat proyek" }).click();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();

    await page.goto("/tasks");
    await page.getByRole("button", { name: "Tugas baru" }).click();
    const taskDialog = page.getByRole("dialog", { name: "Tugas baru" });
    await taskDialog.getByLabel("Judul tugas").fill(taskTitle);
    await taskDialog.getByLabel("Proyek").selectOption({ label: projectName });
    await taskDialog.getByRole("button", { name: "Buat tugas" }).click();
    await expect(
      page.getByRole("heading", { name: taskTitle, exact: true }),
    ).toBeVisible();

    await page.goto("/projects");
    await page
      .getByRole("button", { name: `Hapus proyek ${projectName}` })
      .click();
    const deleteProjectDialog = page.getByRole("dialog", {
      name: "Hapus proyek?",
    });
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

    await page.goto(`/tasks?q=${encodeURIComponent(taskTitle)}`);
    const taskArticle = page.locator("article").filter({ hasText: taskTitle });
    await expect(taskArticle).toBeVisible();
    await expect(taskArticle).toContainText("Tanpa proyek");
  } finally {
    await cleanupProjectAndTask(page, projectName, taskTitle);
  }
});

test("hapus proyek yang gagal menampilkan error di dialog dan toast", async ({
  page,
}) => {
  test.setTimeout(180_000);
  requireAccounts();
  requireWrites();

  const projectName = uniqueName("Proyek E2E");
  const taskTitle = uniqueName("Tugas E2E");
  try {
    await signIn(page, accountA.email, accountA.password);

    await page.goto("/projects");
    await page.getByRole("button", { name: "Proyek baru" }).click();
    const projectDialog = page.getByRole("dialog", { name: "Proyek baru" });
    await projectDialog.getByLabel("Nama proyek").fill(projectName);
    await projectDialog.getByRole("button", { name: "Buat proyek" }).click();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: `Hapus proyek ${projectName}` })
      .click();
    const deleteProjectDialog = page.getByRole("dialog", {
      name: "Hapus proyek?",
    });
    await deleteProjectDialog.locator('input[name="id"]').evaluate((input) => {
      if (input instanceof HTMLInputElement) {
        input.value = "00000000-0000-0000-0000-000000000000";
      }
    });
    await deleteProjectDialog
      .getByRole("button", { name: "Hapus proyek", exact: true })
      .click();

    const deleteError = "Proyek tidak dapat dihapus. Muat ulang lalu coba lagi.";
    await expect(deleteProjectDialog.getByRole("alert")).toHaveText(deleteError);
    await expect(
      page.getByRole("status").getByText(deleteError, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();
  } finally {
    await cleanupProjectAndTask(page, projectName, taskTitle);
  }
});

test("hapus proyek dengan sesi berakhir menampilkan error, bukan kegagalan jaringan", async ({
  page,
}) => {
  test.setTimeout(180_000);
  requireAccounts();
  requireWrites();

  const projectName = uniqueName("Proyek E2E");
  const taskTitle = uniqueName("Tugas E2E");
  try {
    await signIn(page, accountA.email, accountA.password);

    await page.goto("/projects");
    await page.getByRole("button", { name: "Proyek baru" }).click();
    const projectDialog = page.getByRole("dialog", { name: "Proyek baru" });
    await projectDialog.getByLabel("Nama proyek").fill(projectName);
    await projectDialog.getByRole("button", { name: "Buat proyek" }).click();
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();

    await page.context().clearCookies({ name: /^sb-/ });

    await page
      .getByRole("button", { name: `Hapus proyek ${projectName}` })
      .click();
    const deleteProjectDialog = page.getByRole("dialog", {
      name: "Hapus proyek?",
    });
    const actionResponse = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/projects",
    );
    await deleteProjectDialog
      .getByRole("button", { name: "Hapus proyek", exact: true })
      .click();

    expect((await actionResponse).status()).toBe(200);

    const sessionError =
      "Sesi sudah berakhir. Masuk kembali untuk menghapus proyek.";
    await expect(deleteProjectDialog.getByRole("alert")).toHaveText(
      sessionError,
    );
    await expect(
      page.getByRole("status").getByText(sessionError, { exact: true }),
    ).toBeVisible();
    await expect(deleteProjectDialog).toBeVisible();

    await signIn(page, accountA.email, accountA.password);
    await page.goto("/projects");
    await expect(
      page.getByRole("heading", { name: projectName, exact: true }),
    ).toBeVisible();
  } finally {
    await cleanupProjectAndTask(page, projectName, taskTitle);
  }
});
