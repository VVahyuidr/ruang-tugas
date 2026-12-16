import { describe, expect, it } from "vitest";
import {
  collectFieldErrors,
  resetPasswordSchema,
  signInSchema,
} from "@/lib/validation/auth";
import {
  profileSchema,
  projectSchema,
  taskSchema,
  themeSchema,
} from "@/lib/validation/entities";

describe("projectSchema", () => {
  it("memakai warna clay sebagai default", () => {
    const parsed = projectSchema.parse({ name: "Rumah", description: "" });

    expect(parsed.color).toBe("clay");
    expect(parsed.description).toBeNull();
  });

  it("memangkas nama proyek dan menerima field opsional yang kosong", () => {
    const parsed = projectSchema.parse({
      name: "  Rumah  ",
      description: undefined,
      color: undefined,
    });

    expect(parsed.name).toBe("Rumah");
    expect(parsed.description).toBeNull();
    expect(parsed.color).toBe("clay");
  });

  it("menolak nama proyek yang hanya berisi spasi", () => {
    const result = projectSchema.safeParse({ name: "   ", description: "" });

    if (result.success) {
      throw new Error("Schema seharusnya gagal.");
    }

    expect(collectFieldErrors(result.error).name).toBe(
      "Nama proyek wajib diisi.",
    );
  });

  it("menerima warna dari enum project_color", () => {
    for (const color of ["clay", "olive", "ink", "sand"] as const) {
      const parsed = projectSchema.parse({
        name: "Rumah",
        description: null,
        color,
      });
      expect(parsed.color).toBe(color);
    }
  });

  it("menolak warna di luar enum", () => {
    const result = projectSchema.safeParse({
      name: "Rumah",
      description: null,
      color: "indigo",
    });

    expect(result.success).toBe(false);
  });
});

describe("taskSchema", () => {
  const baseTask = {
    title: "Susun ringkasan",
    description: "",
    projectId: "",
    status: "todo",
    priority: "normal",
    dueDate: "",
  };

  it("menerima prioritas normal dan mengosongkan nilai opsional", () => {
    const parsed = taskSchema.parse(baseTask);

    expect(parsed.priority).toBe("normal");
    expect(parsed.projectId).toBeNull();
    expect(parsed.dueDate).toBeNull();
    expect(parsed.description).toBeNull();
  });

  it("menerima field opsional yang tidak dikirim", () => {
    const parsed = taskSchema.parse({
      title: "Susun ringkasan",
      description: undefined,
      projectId: undefined,
      status: "todo",
      priority: "normal",
      dueDate: undefined,
    });

    expect(parsed.description).toBeNull();
    expect(parsed.projectId).toBeNull();
    expect(parsed.dueDate).toBeNull();
  });

  it("memangkas judul dan menolak judul kosong", () => {
    expect(taskSchema.parse({ ...baseTask, title: "  Rapat  " }).title).toBe(
      "Rapat",
    );

    const result = taskSchema.safeParse({ ...baseTask, title: "   " });
    if (result.success) {
      throw new Error("Schema seharusnya gagal.");
    }

    expect(collectFieldErrors(result.error).title).toBe(
      "Judul tugas wajib diisi.",
    );
  });

  it("menerima tanggal kabisat yang valid", () => {
    expect(
      taskSchema.safeParse({ ...baseTask, dueDate: "2028-02-29" }).success,
    ).toBe(true);
  });

  it("menolak prioritas lama medium", () => {
    expect(
      taskSchema.safeParse({ ...baseTask, priority: "medium" }).success,
    ).toBe(false);
  });

  it("menolak tanggal yang tidak ada di kalender", () => {
    expect(
      taskSchema.safeParse({ ...baseTask, dueDate: "2026-02-31" }).success,
    ).toBe(false);
  });

  it("menolak proyek yang bukan UUID", () => {
    expect(
      taskSchema.safeParse({ ...baseTask, projectId: "proyek-1" }).success,
    ).toBe(false);
  });
});

describe("profileSchema", () => {
  it("memangkas nama tampilan yang valid", () => {
    expect(profileSchema.parse({ displayName: "  Sari  " }).displayName).toBe(
      "Sari",
    );
  });

  it("menolak nama tampilan yang hanya berisi spasi", () => {
    const result = profileSchema.safeParse({ displayName: "   " });

    if (result.success) {
      throw new Error("Schema seharusnya gagal.");
    }

    expect(collectFieldErrors(result.error).displayName).toBe(
      "Nama minimal 2 karakter.",
    );
  });

  it("menolak nama tampilan yang terlalu panjang", () => {
    const result = profileSchema.safeParse({
      displayName: "x".repeat(81),
    });

    expect(result.success).toBe(false);
  });
});

describe("themeSchema", () => {
  it("menerima ketiga pilihan tema", () => {
    for (const theme of ["system", "light", "dark"] as const) {
      expect(themeSchema.parse(theme)).toBe(theme);
    }
  });

  it("menolak tema di luar pilihan", () => {
    expect(themeSchema.safeParse("sepia").success).toBe(false);
  });
});

describe("schema autentikasi", () => {
  it("menormalkan email saat masuk", () => {
    const parsed = signInSchema.parse({
      email: "  Pengguna@Contoh.TEST ",
      password: "rahasia123",
    });

    expect(parsed.email).toBe("pengguna@contoh.test");
  });

  it("menolak konfirmasi kata sandi yang berbeda", () => {
    const result = resetPasswordSchema.safeParse({
      password: "rahasia123",
      confirmPassword: "rahasia124",
    });

    expect(result.success).toBe(false);
  });

  it("mengumpulkan error per field", () => {
    const result = resetPasswordSchema.safeParse({
      password: "pendek",
      confirmPassword: "",
    });

    if (result.success) {
      throw new Error("Schema seharusnya gagal.");
    }

    const errors = collectFieldErrors(result.error);
    expect(errors.password).toBeDefined();
    expect(errors.confirmPassword).toBeDefined();
  });
});
