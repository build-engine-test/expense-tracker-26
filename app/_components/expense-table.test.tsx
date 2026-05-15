/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Expense } from "@/lib/db/schema";

// Mock the server action
vi.mock("@/app/_actions/expenses", () => ({
  removeExpense: vi.fn(),
}));

import ExpenseTable from "./expense-table";

function makeExpense(overrides: Partial<Expense> = {}): Expense {
  return {
    id: 1,
    amount: "12.50",
    category: "Food",
    note: null,
    createdAt: new Date("2024-01-15T10:30:00Z"),
    ...overrides,
  };
}

describe("ExpenseTable", () => {
  it("empty state: renders no-expenses message and no table rows", () => {
    render(<ExpenseTable expenses={[]} />);
    expect(screen.getByText("No expenses yet.")).toBeDefined();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("renders rows with formatted amount", () => {
    const expenses: Expense[] = [
      makeExpense({ id: 1, amount: "12.50", category: "Coffee" }),
      makeExpense({ id: 2, amount: "3.00", category: "Bus" }),
    ];
    render(<ExpenseTable expenses={expenses} />);

    expect(screen.getByText("$12.50")).toBeDefined();
    expect(screen.getByText("$3.00")).toBeDefined();

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    expect(deleteButtons).toHaveLength(2);

    const hiddenInputs = document
      .querySelectorAll('input[type="hidden"][name="id"]');
    const ids = Array.from(hiddenInputs).map((el) =>
      (el as HTMLInputElement).value,
    );
    expect(ids).toContain("1");
    expect(ids).toContain("2");
  });

  it("null note renders em-dash", () => {
    const expenses: Expense[] = [
      makeExpense({ id: 1, amount: "5.00", category: "Test", note: null }),
    ];
    render(<ExpenseTable expenses={expenses} />);

    const emDashes = screen.getAllByText("—");
    expect(emDashes.length).toBeGreaterThan(0);
    expect(screen.queryByText("null")).toBeNull();
  });
});
