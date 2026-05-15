/**
 * Unit tests for server actions in app/_actions/expenses.ts
 *
 * These tests mock the DB query functions so no real DB connection is needed.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the query module before importing the actions
vi.mock("../../lib/db/queries", () => ({
  insertExpense: vi.fn().mockResolvedValue({
    id: 1,
    amount: "12.50",
    category: "coffee",
    note: null,
    createdAt: new Date(),
  }),
  deleteExpense: vi.fn().mockResolvedValue(undefined),
}));

// Mock next/cache revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { addExpense, removeExpense } from "./expenses";
import { insertExpense, deleteExpense } from "../../lib/db/queries";

describe("addExpense", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects amount <= 0", async () => {
    const fd = new FormData();
    fd.append("amount", "0");
    fd.append("category", "food");

    const result = await addExpense(fd);

    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).toMatch(
      /greater than 0/i,
    );
    expect(insertExpense).not.toHaveBeenCalled();
  });

  it("normalizes empty note to null", async () => {
    const fd = new FormData();
    fd.append("amount", "10.00");
    fd.append("category", "food");
    fd.append("note", "");

    const result = await addExpense(fd);

    expect(result.ok).toBe(true);
    expect(insertExpense).toHaveBeenCalledWith(
      expect.objectContaining({ note: null }),
    );
  });

  it("formats amount to 2 decimals", async () => {
    const fd = new FormData();
    fd.append("amount", "12.5");
    fd.append("category", "coffee");

    const result = await addExpense(fd);

    expect(result.ok).toBe(true);
    expect(insertExpense).toHaveBeenCalledWith(
      expect.objectContaining({ amount: "12.50" }),
    );
  });
});

describe("removeExpense", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects non-integer id", async () => {
    const fd = new FormData();
    fd.append("id", "abc");

    const result = await removeExpense(fd);

    expect(result.ok).toBe(false);
    expect(deleteExpense).not.toHaveBeenCalled();
  });
});
