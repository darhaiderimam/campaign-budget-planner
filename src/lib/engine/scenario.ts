import type { Channel, Plan, ScenarioBundle, ScenarioId } from "@/lib/types";
import { SCENARIO_MULTIPLIERS } from "@/lib/engine/constants";
import { EngineError } from "@/lib/engine/errors";
import { evaluatePlan } from "@/lib/engine/metrics";
import { isFiniteNumber } from "@/lib/engine/numbers";
import { validatePlan } from "@/lib/engine/validate";

export function applyScenarioToChannel(
  channel: Channel,
  scenario: ScenarioId,
): Channel {
  const multipliers = SCENARIO_MULTIPLIERS[scenario];
  if (!multipliers) {
    throw new EngineError("Unknown scenario.");
  }

  const conversionRate = channel.conversionRate * multipliers.conversionRate;
  const cpm = channel.cpm * multipliers.cost;
  const cpc = channel.cpc * multipliers.cost;

  if (
    !isFiniteNumber(conversionRate) ||
    !isFiniteNumber(cpm) ||
    !isFiniteNumber(cpc)
  ) {
    throw new EngineError("Scenario multipliers produced a non-finite value.");
  }

  return {
    ...channel,
    conversionRate: Math.min(1, Math.max(0, conversionRate)),
    cpm: channel.costModel === "cpm" ? cpm : channel.cpm,
    cpc: channel.costModel === "cpc" ? cpc : channel.cpc,
  };
}

export function applyScenario(plan: Plan, scenario: ScenarioId): Plan {
  const errors = validatePlan(plan);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid plan.", errors);
  }
  return {
    ...plan,
    scenario,
    channels: plan.channels.map((channel) =>
      applyScenarioToChannel(channel, scenario),
    ),
  };
}

export function evaluateScenarios(plan: Plan): ScenarioBundle {
  return {
    low: evaluatePlan(applyScenario(plan, "low")),
    expected: evaluatePlan(applyScenario(plan, "expected")),
    high: evaluatePlan(applyScenario(plan, "high")),
  };
}
