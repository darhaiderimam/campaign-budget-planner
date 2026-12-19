import { describe, expect, it } from "vitest";
import { makeChannel, makePlan } from "@/lib/engine/fixtures";
import { evaluatePlan } from "@/lib/engine/metrics";
import {
  applyScenario,
  applyScenarioToChannel,
  evaluateScenarios,
} from "@/lib/engine/scenario";

describe("scenarios", () => {
  it("applies low and high multipliers to conversion rate and cost", () => {
    const channel = makeChannel({
      costModel: "cpc",
      cpc: 2,
      conversionRate: 0.1,
    });
    const low = applyScenarioToChannel(channel, "low");
    const high = applyScenarioToChannel(channel, "high");

    expect(low.conversionRate).toBeCloseTo(0.08, 12);
    expect(low.cpc).toBeCloseTo(2.4, 12);
    expect(high.conversionRate).toBeCloseTo(0.12, 12);
    expect(high.cpc).toBeCloseTo(1.6, 12);
  });

  it("leaves expected scenario inputs unchanged", () => {
    const plan = makePlan();
    const expected = applyScenario(plan, "expected");
    expect(expected.channels[0]?.conversionRate).toBe(
      plan.channels[0]?.conversionRate,
    );
    expect(evaluatePlan(expected).totals.conversions).toBeCloseTo(
      evaluatePlan(plan).totals.conversions,
      10,
    );
  });

  it("orders scenario conversions low < expected < high for typical inputs", () => {
    const bundle = evaluateScenarios(makePlan());
    expect(bundle.low.totals.conversions).toBeLessThan(
      bundle.expected.totals.conversions,
    );
    expect(bundle.high.totals.conversions).toBeGreaterThan(
      bundle.expected.totals.conversions,
    );
  });
});
