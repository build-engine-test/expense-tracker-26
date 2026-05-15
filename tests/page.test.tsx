/**
 * Acceptance tests for app/page.tsx and app/error.tsx
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

// ── mock the DB query module so tests don't need a real Postgres connection ──
vi.mock("@/lib/db/queries", () => ({
  listExpenses: vi.fn(),
  sumExpenses: vi.fn(),
}));

// ── mock child components to keep integration tests focused on page.tsx ──
vi.mock("@/app/_components/add-expense-form", () => ({
  default: () => <form data-testid="add-expense-form" />,
}));

vi.mock("@/app/_components/total-spent", () => ({
  default: ({ total }: { total: number }) => (
    <p data-testid="total-spent">
      Total spent: ${total.toFixed(2)}
    </p>
  ),
}));

vi.mock("@/app/_components/expense-table", () => ({
  default: ({ expenses }: { expenses: unknown[] }) =>
    expenses.length === 0 ? (
      <p>No expenses yet.</p>
    ) : (
      <table data-testid="expense-table" />
    ),
}));

import { listExpenses, sumExpenses } from "@/lib/db/queries";

describe("page composes the three sections", () => {
  beforeEach(() => {
    vi.mocked(listExpenses).mockResolvedValue([]);
    vi.mocked(sumExpenses).mockResolvedValue(0);
  });

  it("renders h1, form, total-spent, and empty-state", async () => {
    // Import the default export (async server component — returns a Promise<JSX>)
    const { default: HomePage } = await import("@/app/page");
    // Await the async component to get the JSX element
    const element = await HomePage();
    render(element);

    // h1
    expect(screen.getByRole("heading", { level: 1, name: /expense tracker/i })).toBeTruthy();

    // form element rendered by AddExpenseForm mock
    expect(screen.getByTestId("add-expense-form")).toBeTruthy();

    // total-spent section shows $0.00
    const totalEl = screen.getByTestId("total-spent");
    expect(totalEl.textContent).toMatch(/\$0\.00/);

    // empty-state text from ExpenseTable mock
    expect(screen.getByText(/no expenses yet/i)).toBeTruthy();
  });
});

describe("error boundary renders on thrown error", () => {
  it("renders 'Something went wrong' and a 'Try again' button", async () => {
    const { default: ErrorPage } = await import("@/app/error");
    const fakeError = new Error("Test DB failure");
    const mockReset = vi.fn();

    render(<ErrorPage error={fakeError} reset={mockReset} />);

    expect(screen.getByText(/something went wrong/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /try again/i })).toBeTruthy();
  });
});
