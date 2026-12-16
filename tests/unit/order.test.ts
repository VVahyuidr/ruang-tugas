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

  it("memakai urutan tenggat untuk nilai yang tidak dikenal", () => {
    expect(getTaskOrder("acak" as never)[0].column).toBe("due_date");
  });
});
