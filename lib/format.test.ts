import { describe, it, expect } from "vitest";
import { formatUsd } from "./format";

describe("formatUsd", () => {
  it("formatUsd zero", () => {
    expect(formatUsd(0)).toBe("$0.00");
  });

  it("formatUsd decimal", () => {
    expect(formatUsd(12.5)).toBe("$12.50");
  });

  it("formatUsd thousands", () => {
    expect(formatUsd(1234.5)).toBe("$1,234.50");
  });
});
