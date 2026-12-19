import { describe, expect, it } from "vitest";
import { isFiniteNumber, safeDiv } from "@/lib/engine/numbers";

describe("numbers", () => {
  it("rejects NaN and Infinity", () => {
    expect(isFiniteNumber(Number.NaN)).toBe(false);
    expect(isFiniteNumber(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isFiniteNumber(12.5)).toBe(true);
  });

  it("guards divide-by-zero and non-finite inputs", () => {
    expect(safeDiv(10, 0)).toBeNull();
    expect(safeDiv(Number.NaN, 2)).toBeNull();
    expect(safeDiv(10, Number.POSITIVE_INFINITY)).toBeNull();
    expect(safeDiv(9, 3)).toBe(3);
  });
});
