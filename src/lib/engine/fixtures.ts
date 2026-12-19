import type { Channel, Plan } from "@/lib/types";

export function makeChannel(
  overrides: Partial<Channel> = {},
): Channel {
  return {
    id: "search",
    name: "Google Search Ads",
    enabled: true,
    locked: false,
    costModel: "cpc",
    cpm: 12,
    cpc: 2,
    ctr: 0.04,
    conversionRate: 0.1,
    valuePerConversion: 40,
    saturationScale: 1000,
    minSpend: 0,
    maxSpend: 20000,
    spend: 1000,
    ...overrides,
  };
}

export function makePlan(overrides: Partial<Plan> = {}): Plan {
  return {
    version: 1,
    name: "Test plan",
    budget: 5000,
    objective: "conversions",
    scenario: "expected",
    channels: [
      makeChannel(),
      makeChannel({
        id: "meta",
        name: "Meta Ads",
        costModel: "cpm",
        cpm: 10,
        cpc: 1.5,
        ctr: 0.02,
        conversionRate: 0.05,
        valuePerConversion: 35,
        saturationScale: 2500,
        spend: 1500,
      }),
    ],
    ...overrides,
  };
}
