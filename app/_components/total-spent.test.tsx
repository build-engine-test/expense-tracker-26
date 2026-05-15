/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TotalSpent from "./total-spent";

describe("TotalSpent", () => {
  it("TotalSpent renders prop", () => {
    render(<TotalSpent total={42} />);
    const el = screen.getByTestId("total-spent");
    expect(el.textContent).toBe("Total spent: $42.00");
  });
});
