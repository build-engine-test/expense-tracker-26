/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ActionResult } from "@/app/_actions/expenses";

const { mockUseActionState } = vi.hoisted(() => ({
  mockUseActionState: vi.fn(),
}));

vi.mock("react", async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const actual: any = await importOriginal();
  return { ...actual, useActionState: mockUseActionState };
});

import AddExpenseForm from "./add-expense-form";

describe("AddExpenseForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all three fields", () => {
    mockUseActionState.mockReturnValue([null, vi.fn(), false]);

    render(<AddExpenseForm />);

    const amountInput = screen.getByRole("spinbutton");
    expect(amountInput.getAttribute("name")).toBe("amount");

    const textboxes = screen.getAllByRole("textbox");
    const names = textboxes.map((el) => el.getAttribute("name"));
    expect(names).toContain("category");
    expect(names).toContain("note");

    expect(screen.getByRole("button", { name: /add expense/i })).toBeDefined();
  });

  it("shows error message from action", () => {
    const state: ActionResult = { ok: false, error: "Amount must be greater than 0" };
    mockUseActionState.mockReturnValue([state, vi.fn(), false]);

    render(<AddExpenseForm />);

    expect(screen.getByText("Amount must be greater than 0")).toBeDefined();
  });
});
