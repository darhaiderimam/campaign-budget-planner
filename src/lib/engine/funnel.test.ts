import { describe, expect, it } from "vitest";
import { EngineError } from "@/lib/engine/errors";
import { makeChannel } from "@/lib/engine/fixtures";
import {
  clicksAtSpend,
  impressionsAtSpend,
  linearConversionsPerDollar,
} from "@/lib/engine/funnel";

describe("funnel", () => {
  it("computes CPC linear rate as (1 / cpc) * conversionRate", () => {
    const channel = makeChannel({ costModel: "cpc", cpc: 2, conversionRate: 0.1 });
    expect(linearConversionsPerDollar(channel)).toBeCloseTo(0.05, 12);
  });

  it("computes CPM linear rate as (1000 / cpm) * ctr * conversionRate", () => {
    const channel = makeChannel({
      costModel: "cpm",
      cpm: 10,
      ctr: 0.02,
      conversionRate: 0.05,
    });
    expect(linearConversionsPerDollar(channel)).toBeCloseTo(0.1, 12);
  });

  it("computes impressions only for CPM and clicks for both models", () => {
    const cpm = makeChannel({
      costModel: "cpm",
      cpm: 10,
      ctr: 0.02,
    });
    expect(impressionsAtSpend(cpm, 50)).toBeCloseTo(5000, 12);
    expect(clicksAtSpend(cpm, 50)).toBeCloseTo(100, 12);

    const cpc = makeChannel({ costModel: "cpc", cpc: 2 });
    expect(impressionsAtSpend(cpc, 50)).toBeNull();
    expect(clicksAtSpend(cpc, 50)).toBeCloseTo(25, 12);
  });

  it("rejects invalid CPM and negative spend", () => {
    expect(() =>
      linearConversionsPerDollar(makeChannel({ costModel: "cpm", cpm: 0 })),
    ).toThrow(EngineError);
    expect(() => clicksAtSpend(makeChannel(), -1)).toThrow(EngineError);
  });
});
