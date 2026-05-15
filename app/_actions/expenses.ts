"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { insertExpense, deleteExpense } from "../../lib/db/queries";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const AddExpenseSchema = z.object({
  amount: z.coerce
    .number()
    .gt(0, "Amount must be greater than 0")
    .lte(99999999.99, "Amount must be at most 99,999,999.99"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be 100 characters or fewer"),
  note: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or fewer")
    .optional()
    .transform((v) => (v === undefined || v === "" ? null : v)),
});

const RemoveExpenseSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "ID must be a positive integer")
    .transform((v) => parseInt(v, 10)),
});

// ---------------------------------------------------------------------------
// Action result types
// ---------------------------------------------------------------------------

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

// ---------------------------------------------------------------------------
// Server actions
// ---------------------------------------------------------------------------

/**
 * Validates and inserts a new expense row.
 * Returns { ok: true } on success or { ok: false, error } on validation failure.
 * Never throws — errors are returned so the caller can render them inline.
 */
export async function addExpense(formData: FormData): Promise<ActionResult> {
  const raw = {
    amount: formData.get("amount"),
    category: formData.get("category"),
    note: formData.get("note") ?? undefined,
  };

  const parsed = AddExpenseSchema.safeParse(raw);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Invalid input",
    };
  }

  const { amount, category, note } = parsed.data;

  await insertExpense({
    amount: amount.toFixed(2),
    category,
    note,
  });

  revalidatePath("/");
  return { ok: true };
}

/**
 * Validates and deletes an expense row by id.
 * Returns { ok: true } on success or { ok: false, error } on validation failure.
 * Never throws — errors are returned so the caller can render them inline.
 */
export async function removeExpense(formData: FormData): Promise<ActionResult> {
  const raw = { id: formData.get("id") };

  const parsed = RemoveExpenseSchema.safeParse(raw);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Invalid id",
    };
  }

  await deleteExpense(parsed.data.id);

  revalidatePath("/");
  return { ok: true };
}
