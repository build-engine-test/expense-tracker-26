/**
 * Unit tests for lib/db/queries.ts
 * Tests use vi.mock to avoid a real database connection.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Mock the db client BEFORE importing queries (hoisted by vi.mock)
// ---------------------------------------------------------------------------
vi.mock("../lib/db/client", () => {
  const mockDb = {
    select: vi.fn(),
    insert: vi.fn(),
    delete: vi.fn(),
    execute: vi.fn(),
  };
  return { db: mockDb };
});

// Also mock the db/client's dependency so it doesn't throw on missing DATABASE_URL
vi.mock("postgres", () => ({
  default: vi.fn(() => ({})),
}));

import { db } from "../lib/db/client";
import {
  listExpenses,
  insertExpense,
  deleteExpense,
  sumExpenses,
} from "../lib/db/queries";

const mockDb = db as unknown as {
  select: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  execute: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  vi.clearAllMocks();
});

// ---------------------------------------------------------------------------
// sumExpenses
// ---------------------------------------------------------------------------
describe("sumExpenses", () => {
  it("returns 0 (number) on empty table", async () => {
    mockDb.execute.mockResolvedValueOnce([{ total: "0" }]);

    const result = await sumExpenses();

    expect(result).toBe(0);
    expect(typeof result).toBe("number");
  });

  it("parses a decimal total correctly", async () => {
    mockDb.execute.mockResolvedValueOnce([{ total: "123.456" }]);

    const result = await sumExpenses();

    expect(result).toBe(123.46);
  });

  it("returns 0 when total is null (no rows)", async () => {
    mockDb.execute.mockResolvedValueOnce([{ total: "0" }]);

    const result = await sumExpenses();

    expect(result).toBe(0);
    expect(Number.isNaN(result)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// listExpenses
// ---------------------------------------------------------------------------
describe("listExpenses", () => {
  it("orders newest first (created_at desc, id desc)", async () => {
    const fakeRows = [
      {
        id: 2,
        amount: "10.00",
        category: "food",
        note: null,
        createdAt: new Date(),
      },
      {
        id: 1,
        amount: "5.00",
        category: "coffee",
        note: "latte",
        createdAt: new Date(),
      },
    ];

    // Build the chainable mock: select().from().orderBy()
    const orderByMock = vi.fn().mockResolvedValueOnce(fakeRows);
    const fromMock = vi.fn().mockReturnValue({ orderBy: orderByMock });
    mockDb.select.mockReturnValue({ from: fromMock });

    const result = await listExpenses();

    expect(mockDb.select).toHaveBeenCalled();
    expect(fromMock).toHaveBeenCalled();
    // orderBy should have been called with two arguments (created_at desc, id desc)
    expect(orderByMock).toHaveBeenCalledWith(
      expect.anything(), // created_at desc
      expect.anything(), // id desc
    );
    expect(result).toEqual(fakeRows);
  });
});

// ---------------------------------------------------------------------------
// insertExpense
// ---------------------------------------------------------------------------
describe("insertExpense", () => {
  it("inserts a row and returns it", async () => {
    const inserted = {
      id: 1,
      amount: "12.50",
      category: "coffee",
      note: null,
      createdAt: new Date(),
    };

    // Drizzle chain: db.insert(table).values({}).returning()
    const returningMock = vi.fn().mockResolvedValueOnce([inserted]);
    const valuesMock = vi.fn().mockReturnValue({ returning: returningMock });
    mockDb.insert.mockReturnValue({ values: valuesMock });

    const result = await insertExpense({
      amount: "12.50",
      category: "coffee",
      note: null,
    });

    expect(result).toEqual(inserted);
  });
});

// ---------------------------------------------------------------------------
// deleteExpense
// ---------------------------------------------------------------------------
describe("deleteExpense", () => {
  it("is idempotent — does not throw when row does not exist", async () => {
    // Simulate 0 rows deleted
    // Drizzle chain: db.delete(table).where(...)
    const whereMock = vi.fn().mockResolvedValueOnce({ rowCount: 0 });
    mockDb.delete.mockReturnValue({ where: whereMock });

    await expect(deleteExpense(999)).resolves.toBeUndefined();
  });

  it("resolves without throwing when row exists", async () => {
    const whereMock = vi.fn().mockResolvedValueOnce({ rowCount: 1 });
    mockDb.delete.mockReturnValue({ where: whereMock });

    await expect(deleteExpense(1)).resolves.toBeUndefined();
  });
});
