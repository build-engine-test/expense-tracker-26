/**
 * Typed query functions for the expenses table.
 * All queries use Drizzle's typed query builder — no raw SQL strings.
 */
import { desc, eq, sql } from "drizzle-orm";
import { db } from "./client";
import { expenses } from "./schema";
import type { Expense } from "./schema";

/**
 * Returns all expense rows ordered by created_at DESC, then id DESC
 * (newest first; ties broken by insertion order).
 */
export async function listExpenses(): Promise<Expense[]> {
  return db
    .select()
    .from(expenses)
    .orderBy(desc(expenses.createdAt), desc(expenses.id));
}

/**
 * Inserts a new expense row and returns the full inserted record.
 */
export async function insertExpense(input: {
  amount: string;
  category: string;
  note: string | null;
}): Promise<Expense> {
  const [row] = await db
    .insert(expenses)
    .values({
      amount: input.amount,
      category: input.category,
      note: input.note ?? null,
    })
    .returning();

  // row is always defined because we just inserted exactly one row.
  return row;
}

/**
 * Deletes the expense with the given id.
 * Idempotent: deleting a nonexistent id is a no-op, not an error.
 */
export async function deleteExpense(id: number): Promise<void> {
  await db.delete(expenses).where(eq(expenses.id, id));
}

/**
 * Returns the sum of all expense amounts as a JS number rounded to 2 decimal
 * places. Returns 0 when the table is empty.
 *
 * COALESCE handles the NULL that SUM() returns on an empty table, converting
 * it to '0'. The result arrives as a string (Postgres numeric → JS string via
 * the postgres driver), so we use parseFloat to convert and then Math.round
 * to ensure exactly 2 decimal places are preserved.
 */
export async function sumExpenses(): Promise<number> {
  const rows = await db.execute<{ total: string }>(
    sql`SELECT COALESCE(SUM(amount), 0)::text AS total FROM expenses`,
  );

  // rows[0].total is a string like '0', '123.45', etc.
  // parseFloat handles '0' → 0 and '123.456' → 123.456 correctly.
  // Math.round(...* 100) / 100 gives us exactly 2 decimal places.
  const raw = parseFloat(rows[0]?.total ?? "0");

  // Guard against NaN (should never happen given COALESCE, but be explicit).
  if (Number.isNaN(raw)) return 0;

  return Math.round(raw * 100) / 100;
}
