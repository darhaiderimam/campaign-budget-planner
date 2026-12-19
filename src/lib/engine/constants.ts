import type { ScenarioId, ScenarioMultipliers } from "@/lib/types";

export const SCENARIO_MULTIPLIERS: Record<ScenarioId, ScenarioMultipliers> = {
  low: { conversionRate: 0.8, cost: 1.2 },
  expected: { conversionRate: 1, cost: 1 },
  high: { conversionRate: 1.2, cost: 0.8 },
};

export const OPTIMIZER_STEPS = 1000;
