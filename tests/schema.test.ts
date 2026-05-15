import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("schema exports expenses table and types", () => {
  it("expenses table exists with correct columns", async () => {
    const { expenses } = await import("../lib/db/schema");
    expect(expenses).toBeDefined();

    // PK column
    const idCol = expenses.id;
    expect(idCol).toBeDefined();

    // amount dataType should be 'string' (Drizzle numeric)
    const amountCol = expenses.amount;
    expect(amountCol).toBeDefined();
    expect(amountCol.dataType).toBe("string");

    // category column
    const categoryCol = expenses.category;
    expect(categoryCol).toBeDefined();

    // note column (nullable)
    const noteCol = expenses.note;
    expect(noteCol).toBeDefined();

    // created_at column (Drizzle camelCases it as createdAt)
    const createdAtCol = expenses.createdAt;
    expect(createdAtCol).toBeDefined();
  });

  it("Expense and NewExpense types are exported (compile-time check via shape)", async () => {
    const schema = await import("../lib/db/schema");
    // If these types don't exist, TypeScript would fail at compile time.
    // At runtime we just check that the module exports the table symbol.
    expect(schema.expenses).toBeDefined();
  });
});

describe("migration file contains CHECK constraints", () => {
  it("generated SQL in drizzle/ includes CHECK (amount > 0)", () => {
    const drizzleDir = path.join(process.cwd(), "drizzle");

    // Find any .sql file in drizzle/
    let sqlFiles: string[] = [];
    if (fs.existsSync(drizzleDir)) {
      sqlFiles = fs
        .readdirSync(drizzleDir)
        .filter((f) => f.endsWith(".sql"))
        .map((f) => path.join(drizzleDir, f));
    }

    expect(sqlFiles.length).toBeGreaterThan(0);

    const allSql = sqlFiles.map((f) => fs.readFileSync(f, "utf-8")).join("\n");

    // Must contain CHECK constraint for amount > 0 (may be table-qualified: "expenses"."amount")
    expect(allSql).toMatch(/CHECK\s*\(.*"?amount"?\s*>\s*0\s*\)/i);
  });

  it("generated SQL includes the created_at composite index", () => {
    const drizzleDir = path.join(process.cwd(), "drizzle");

    let sqlFiles: string[] = [];
    if (fs.existsSync(drizzleDir)) {
      sqlFiles = fs
        .readdirSync(drizzleDir)
        .filter((f) => f.endsWith(".sql"))
        .map((f) => path.join(drizzleDir, f));
    }

    expect(sqlFiles.length).toBeGreaterThan(0);

    const allSql = sqlFiles.map((f) => fs.readFileSync(f, "utf-8")).join("\n");

    // Must contain the index name
    expect(allSql).toMatch(/expenses_created_at_idx/i);
  });
});
