import { describe, expect, it } from "vitest";
import { getTaskOrder } from "@/lib/tasks/order";

describe("getTaskOrder", () => {
  it("mengurutkan tenggat terdekat lebih dulu tanpa null di atas", () => {
    const order = getTaskOrder("due");

    expect(order[0]).toEqual({
      column: "due_date",
      ascending: true,
      nullsFirst: false,
    });
  });

  it("mengurutkan prioritas tinggi lebih dulu", () => {
    const order = getTaskOrder("priority");

    expect(order[0]).toEqual({ column: "priority", ascending: false });
  });

  it("memberi tie-break id yang stabil", () => {
    for (const sort of ["due", "created", "updated", "priority", "title"] as const) {
      const columns = getTaskOrder(sort).map((item) => item.column);
      expect(columns).toContain("id");
    }
  });

  it("mengurutkan pembaruan dan pembuatan terbaru lebih dulu", () => {
    expect(getTaskOrder("created")[0]).toEqual({
      column: "created_at",
      ascending: false,
    });
    expect(getTaskOrder("updated")[0]).toEqual({
      column: "updated_at",
      ascending: false,
    });
  });

  it("mengurutkan judul naik dan tenggat lebih dulu pada prioritas", () => {
    expect(getTaskOrder("title")[0]).toEqual({
      column: "title",
      ascending: true,
    });
    expect(getTaskOrder("priority")[1]).toEqual({
      column: "due_date",
      ascending: true,
      nullsFirst: false,
    });
  });

  it("memakai urutan tenggat untuk nilai yang tidak dikenal", () => {
    expect(getTaskOrder("acak" as never)[0].column).toBe("due_date");
  });
});
