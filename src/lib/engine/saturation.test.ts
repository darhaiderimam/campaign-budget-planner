import { describe, expect, it } from "vitest";
import { EngineError } from "@/lib/engine/errors";
import {
  conversionsAtSpend,
  marginalConversionsAtSpend,
  responseCurve,
} from "@/lib/engine/saturation";

describe("saturation", () => {
  const r = 0.05;
  const k = 1000;

  it("matches hand-calculated conversions at spend = k", () => {
    // 0.05 * 1000 * (1 - e^-1) = 31.606027941
    expect(conversionsAtSpend(r, k, 1000)).toBeCloseTo(31.606027941, 8);
    expect(conversionsAtSpend(r, k, 0)).toBe(0);
  });

  it("matches hand-calculated marginal conversions", () => {
    expect(marginalConversionsAtSpend(r, k, 0)).toBeCloseTo(0.05, 12);
    expect(marginalConversionsAtSpend(r, k, 1000)).toBeCloseTo(0.01839397206, 10);
  });

  it("is increasing and concave in spend", () => {
    const spends = [0, 200, 400, 800, 1600, 3200];
    const values = spends.map((spend) => conversionsAtSpend(r, k, spend));
    for (let i = 1; i < values.length; i += 1) {
      expect(values[i]!).toBeGreaterThan(values[i - 1]!);
    }
    for (let i = 1; i < values.length - 1; i += 1) {
      const left = values[i]! - values[i - 1]!;
      const right = values[i + 1]! - values[i]!;
      const leftDx = spends[i]! - spends[i - 1]!;
      const rightDx = spends[i + 1]! - spends[i]!;
      expect(right / rightDx).toBeLessThanOrEqual(left / leftDx + 1e-12);
    }
  });

  it("builds a response curve and rejects invalid k", () => {
    const curve = responseCurve(r, k, 1000, 4);
    expect(curve).toHaveLength(5);
    expect(curve[4]?.spend).toBe(1000);
    expect(() => conversionsAtSpend(r, 0, 100)).toThrow(EngineError);
  });
});
