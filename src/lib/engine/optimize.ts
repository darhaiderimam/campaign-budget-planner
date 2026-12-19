import type {
  Channel,
  OptimizeObjective,
  OptimizeResult,
  Plan,
} from "@/lib/types";
import { OPTIMIZER_STEPS } from "@/lib/engine/constants";
import { EngineError } from "@/lib/engine/errors";
import { evaluateChannel, evaluatePlan } from "@/lib/engine/metrics";
import { isFiniteNumber } from "@/lib/engine/numbers";
import { validatePlan } from "@/lib/engine/validate";

const EPSILON = 1e-9;

function marginalReturn(
  channel: Channel,
  spend: number,
  objective: OptimizeObjective,
): number {
  const metrics = evaluateChannel(channel, spend);
  if (objective === "conversions") {
    return metrics.marginalConversions;
  }
  if (objective === "revenue") {
    return metrics.marginalRevenue;
  }
  return metrics.marginalProfit;
}

function objectiveValue(plan: Plan, objective: OptimizeObjective): number {
  const totals = evaluatePlan(plan).totals;
  if (objective === "conversions") {
    return totals.conversions;
  }
  if (objective === "revenue") {
    return totals.revenue;
  }
  return totals.profit;
}

export function evenSplit(plan: Plan): Plan {
  const errors = validatePlan(plan);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid plan.", errors);
  }

  const unlocked = plan.channels.filter(
    (channel) => channel.enabled && !channel.locked,
  );
  const lockedSpend = plan.channels
    .filter((channel) => channel.enabled && channel.locked)
    .reduce((sum, channel) => sum + channel.spend, 0);
  const remainingBudget = plan.budget - lockedSpend;
  if (remainingBudget < -EPSILON) {
    throw new EngineError("Locked spends already exceed the budget.");
  }

  const share = unlocked.length ? remainingBudget / unlocked.length : 0;
  return {
    ...plan,
    channels: plan.channels.map((channel) => {
      if (!channel.enabled) {
        return { ...channel, spend: 0 };
      }
      if (channel.locked) {
        return channel;
      }
      const spend = Math.min(
        channel.maxSpend,
        Math.max(channel.minSpend, share),
      );
      return { ...channel, spend };
    }),
  };
}

export function optimizePlan(
  plan: Plan,
  objective: OptimizeObjective = plan.objective,
): OptimizeResult {
  const errors = validatePlan(plan);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid plan.", errors);
  }
  if (
    objective !== "conversions" &&
    objective !== "revenue" &&
    objective !== "profit"
  ) {
    throw new EngineError("Objective must be conversions, revenue, or profit.");
  }
  if (!isFiniteNumber(plan.budget) || plan.budget < 0) {
    throw new EngineError("Budget must be a finite number.");
  }

  const channels = plan.channels.map((channel) => ({ ...channel }));
  const working: Plan = { ...plan, objective, channels };

  for (const channel of channels) {
    if (!channel.enabled) {
      channel.spend = 0;
      continue;
    }
    if (channel.locked) {
      if (channel.spend < channel.minSpend - EPSILON) {
        throw new EngineError(
          `${channel.name}: locked spend is below min spend.`,
        );
      }
      if (channel.spend > channel.maxSpend + EPSILON) {
        throw new EngineError(
          `${channel.name}: locked spend is above max spend.`,
        );
      }
      continue;
    }
    channel.spend = channel.minSpend;
  }

  const reserved = channels
    .filter((channel) => channel.enabled)
    .reduce((sum, channel) => sum + channel.spend, 0);

  if (reserved - plan.budget > EPSILON) {
    throw new EngineError(
      "Minimum spends and locked spends already exceed the budget.",
    );
  }

  let remaining = plan.budget - reserved;
  const step = plan.budget > 0 ? plan.budget / OPTIMIZER_STEPS : 0;

  while (remaining > EPSILON && step > 0) {
    let bestIndex = -1;
    let bestMarginal = Number.NEGATIVE_INFINITY;

    for (let i = 0; i < channels.length; i += 1) {
      const channel = channels[i];
      if (!channel || !channel.enabled || channel.locked) {
        continue;
      }
      if (channel.spend >= channel.maxSpend - EPSILON) {
        continue;
      }
      const marginal = marginalReturn(channel, channel.spend, objective);
      if (marginal > bestMarginal) {
        bestMarginal = marginal;
        bestIndex = i;
      }
    }

    if (bestIndex < 0) {
      break;
    }
    if (objective === "profit" && bestMarginal <= 0) {
      break;
    }

    const chosen = channels[bestIndex];
    if (!chosen) {
      break;
    }
    const room = chosen.maxSpend - chosen.spend;
    const delta = Math.min(step, remaining, room);
    if (delta <= EPSILON) {
      break;
    }
    chosen.spend += delta;
    remaining -= delta;
  }

  const resultPlan: Plan = {
    ...working,
    channels: channels.map((channel) => ({
      ...channel,
      spend: channel.enabled ? channel.spend : 0,
    })),
  };

  const result = evaluatePlan(resultPlan);
  return {
    allocations: resultPlan.channels.map((channel) => ({
      channelId: channel.id,
      spend: channel.spend,
      locked: channel.locked,
    })),
    unspent: Math.max(0, remaining),
    objective,
    result,
  };
}

export function applyOptimizedSpends(plan: Plan, result: OptimizeResult): Plan {
  const spendById = new Map(
    result.allocations.map((allocation) => [allocation.channelId, allocation.spend]),
  );
  return {
    ...plan,
    objective: result.objective,
    channels: plan.channels.map((channel) => ({
      ...channel,
      spend: spendById.get(channel.id) ?? 0,
    })),
  };
}

export function optimizedBeatsEvenSplit(
  plan: Plan,
  objective: OptimizeObjective,
): boolean {
  const optimized = optimizePlan(plan, objective);
  const even = evenSplit(plan);
  return (
    objectiveValue(applyOptimizedSpends(plan, optimized), objective) + EPSILON >=
    objectiveValue(even, objective)
  );
}
