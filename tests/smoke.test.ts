/**
 * End-to-end loop smoke test.
 * Exercises: add → list → delete using an in-memory mock of the queries module.
 * No real database connection required.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Mock next/cache so revalidatePath is a no-op
// ---------------------------------------------------------------------------
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// ---------------------------------------------------------------------------
// In-memory store that backs the queries mock
// ---------------------------------------------------------------------------
type StoredExpense = {
  id: number;
  amount: string;
  category: string;
  note: string | null;
  createdAt: Date;
};

const store = new Map<number, StoredExpense>();
let nextId = 1;

// ---------------------------------------------------------------------------
// Mock @/lib/db/queries with Map-backed implementations
// ---------------------------------------------------------------------------
vi.mock("@/lib/db/queries", () => ({
  listExpenses: vi.fn(async (): Promise<StoredExpense[]> => {
    return Array.from(store.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }),

  insertExpense: vi.fn(
    async (input: {
      amount: string;
      category: string;
      note: string | null;
    }): Promise<StoredExpense> => {
      const id = nextId++;
      const row: StoredExpense = {
        id,
        amount: input.amount,
        category: input.category,
        note: input.note,
        createdAt: new Date(),
      };
      store.set(id, row);
      return row;
    },
  ),

  deleteExpense: vi.fn(async (id: number): Promise<void> => {
    store.delete(id);
  }),

  sumExpenses: vi.fn(async (): Promise<number> => {
    let total = 0;
    for (const row of store.values()) {
      total += parseFloat(row.amount);
    }
    return Math.round(total * 100) / 100;
  }),
}));

// ---------------------------------------------------------------------------
// Import server actions AFTER mocks are set up
// ---------------------------------------------------------------------------
const { addExpense, removeExpense } = await import(
  "@/app/_actions/expenses"
);
const { listExpenses, sumExpenses } = await import("@/lib/db/queries");

// ---------------------------------------------------------------------------
// Reset state before each test
// ---------------------------------------------------------------------------
beforeEach(() => {
  store.clear();
  nextId = 1;
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("add → list → delete loop", () => {
  it("adds an expense, asserts it is listed and summed, then removes it", async () => {
    // --- Add ---
    const addForm = new FormData();
    addForm.set("amount", "12.50");
    addForm.set("category", "coffee");
    addForm.set("note", "");

    const addResult = await addExpense(addForm);
    expect(addResult.ok).toBe(true);

    // --- List ---
    const rows = await listExpenses();
    expect(rows).toHaveLength(1);
    expect(rows[0].category).toBe("coffee");
    expect(rows[0].amount).toBe("12.50");

    // --- Sum ---
    const total = await sumExpenses();
    expect(total).toBe(12.5);

    // --- Delete ---
    const insertedId = rows[0].id;
    const removeForm = new FormData();
    removeForm.set("id", String(insertedId));

    const removeResult = await removeExpense(removeForm);
    expect(removeResult.ok).toBe(true);

    // --- Assert empty ---
    const afterRows = await listExpenses();
    expect(afterRows).toHaveLength(0);

    const afterTotal = await sumExpenses();
    expect(afterTotal).toBe(0);
  });
});
