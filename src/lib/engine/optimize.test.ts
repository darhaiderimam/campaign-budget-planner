import { describe, expect, it } from "vitest";
import { EngineError } from "@/lib/engine/errors";
import { makeChannel, makePlan } from "@/lib/engine/fixtures";
import { evaluatePlan } from "@/lib/engine/metrics";
import {
  applyOptimizedSpends,
  evenSplit,
  optimizePlan,
  optimizedBeatsEvenSplit,
} from "@/lib/engine/optimize";
import type { Plan } from "@/lib/types";

function twoChannelPlan(): Plan {
  return makePlan({
    budget: 2000,
    channels: [
      makeChannel({
        id: "a",
        name: "A",
        cpc: 1,
        conversionRate: 0.2,
        valuePerConversion: 20,
        saturationScale: 4000,
        minSpend: 100,
        maxSpend: 1800,
        spend: 1000,
      }),
      makeChannel({
        id: "b",
        name: "B",
        cpc: 4,
        conversionRate: 0.1,
        valuePerConversion: 20,
        saturationScale: 2500,
        minSpend: 100,
        maxSpend: 1800,
        spend: 1000,
      }),
    ],
  });
}

describe("optimizer", () => {
  it("throws when minimums already exceed the budget", () => {
    const plan = makePlan({
      budget: 100,
      channels: [
        makeChannel({ minSpend: 80, maxSpend: 200, spend: 80 }),
        makeChannel({
          id: "b",
          name: "B",
          minSpend: 80,
          maxSpend: 200,
          spend: 80,
        }),
      ],
    });
    expect(() => optimizePlan(plan, "conversions")).toThrow(EngineError);
  });

  it("respects min/max, never exceeds the budget, and skips locked channels", () => {
    const plan = makePlan({
      budget: 3000,
      channels: [
        makeChannel({
          id: "locked",
          name: "Locked",
          locked: true,
          spend: 700,
          minSpend: 200,
          maxSpend: 1500,
        }),
        makeChannel({
          id: "open",
          name: "Open",
          minSpend: 100,
          maxSpend: 1200,
          spend: 100,
        }),
      ],
    });
    const result = optimizePlan(plan, "conversions");
    const locked = result.allocations.find((row) => row.channelId === "locked");
    const open = result.allocations.find((row) => row.channelId === "open");
    const spent = result.allocations.reduce((sum, row) => sum + row.spend, 0);

    expect(locked?.spend).toBe(700);
    expect(open?.spend).toBeGreaterThanOrEqual(100);
    expect(open?.spend).toBeLessThanOrEqual(1200);
    expect(spent).toBeLessThanOrEqual(3000 + 1e-6);
    expect(spent + result.unspent).toBeCloseTo(3000, 6);
  });

  it("stops profit allocation when the best marginal profit is not positive", () => {
    const plan = makePlan({
      budget: 5000,
      channels: [
        makeChannel({
          cpc: 8,
          conversionRate: 0.02,
          valuePerConversion: 10,
          saturationScale: 800,
          minSpend: 0,
          maxSpend: 5000,
          spend: 0,
        }),
      ],
    });
    const result = optimizePlan(plan, "profit");
    expect(result.unspent).toBeGreaterThan(0);
    expect(result.allocations[0]?.spend).toBeLessThan(5000);
  });

  it("beats an even split on the chosen objective", () => {
    const plan = twoChannelPlan();
    expect(optimizedBeatsEvenSplit(plan, "conversions")).toBe(true);
    expect(optimizedBeatsEvenSplit(plan, "revenue")).toBe(true);
    expect(optimizedBeatsEvenSplit(plan, "profit")).toBe(true);
  });

  it("matches a brute-force search on a 2-channel conversion case", () => {
    const plan = twoChannelPlan();
    const optimized = optimizePlan(plan, "conversions");
    const optimizedScore = evaluatePlan(
      applyOptimizedSpends(plan, optimized),
    ).totals.conversions;

    const a = plan.channels[0]!;
    const b = plan.channels[1]!;
    let best = Number.NEGATIVE_INFINITY;
    const steps = 200;
    for (let i = 0; i <= steps; i += 1) {
      const spendA = a.minSpend + ((plan.budget - a.minSpend - b.minSpend) * i) / steps;
      const spendB = plan.budget - spendA;
      if (spendA > a.maxSpend || spendB < b.minSpend || spendB > b.maxSpend) {
        continue;
      }
      const candidate: Plan = {
        ...plan,
        channels: [
          { ...a, spend: spendA },
          { ...b, spend: spendB },
        ],
      };
      best = Math.max(best, evaluatePlan(candidate).totals.conversions);
    }

    expect(optimizedScore).toBeGreaterThan(best - 0.05);
    expect(evaluatePlan(evenSplit(plan)).totals.spend).toBeLessThanOrEqual(
      plan.budget + 1e-6,
    );
  });
});
