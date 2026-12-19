import { describe, expect, it } from "vitest";
import { makeChannel, makePlan } from "@/lib/engine/fixtures";
import { evaluateChannel, evaluatePlan, sumTotals } from "@/lib/engine/metrics";
import { conversionsAtSpend } from "@/lib/engine/saturation";

describe("metrics", () => {
  it("computes channel revenue, ROAS, CPA and profit from saturated conversions", () => {
    const channel = makeChannel({
      costModel: "cpc",
      cpc: 2,
      conversionRate: 0.1,
      valuePerConversion: 40,
      saturationScale: 1000,
    });
    const metrics = evaluateChannel(channel, 1000);
    const conversions = conversionsAtSpend(0.05, 1000, 1000);
    const revenue = conversions * 40;

    expect(metrics.conversions).toBeCloseTo(conversions, 10);
    expect(metrics.revenue).toBeCloseTo(revenue, 10);
    expect(metrics.clicks).toBeCloseTo(500, 10);
    expect(metrics.cpa).toBeCloseTo(1000 / conversions, 10);
    expect(metrics.roas).toBeCloseTo(revenue / 1000, 10);
    expect(metrics.profit).toBeCloseTo(revenue - 1000, 10);
  });

  it("returns null CPA and ROAS when conversions or spend are zero", () => {
    const metrics = evaluateChannel(makeChannel(), 0);
    expect(metrics.conversions).toBe(0);
    expect(metrics.cpa).toBeNull();
    expect(metrics.roas).toBeNull();
    expect(metrics.profit).toBe(0);
  });

  it("zeros disabled channels and sums enabled totals", () => {
    const plan = makePlan({
      channels: [
        makeChannel({ spend: 1000 }),
        makeChannel({
          id: "meta",
          name: "Meta Ads",
          enabled: false,
          costModel: "cpm",
          cpm: 10,
          ctr: 0.02,
          conversionRate: 0.05,
          spend: 4000,
        }),
      ],
    });
    const result = evaluatePlan(plan);
    expect(result.channels[1]?.spend).toBe(0);
    expect(result.totals.spend).toBe(1000);
    expect(result.totals.unspent).toBe(4000);
  });

  it("blends ROAS and CPA across enabled channels", () => {
    const a = evaluateChannel(makeChannel({ id: "a", spend: 1000 }), 1000);
    const b = evaluateChannel(
      makeChannel({
        id: "b",
        name: "B",
        spend: 500,
        cpc: 2.5,
        conversionRate: 0.08,
      }),
      500,
    );
    const totals = sumTotals([a, b], 1500);
    expect(totals.roas).toBeCloseTo(totals.revenue / totals.spend, 12);
    expect(totals.cpa).toBeCloseTo(totals.spend / totals.conversions, 12);
  });
});
