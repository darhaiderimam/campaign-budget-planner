import type {
  Channel,
  ChannelMetrics,
  Plan,
  PlanResult,
  PlanTotals,
} from "@/lib/types";
import { EngineError } from "@/lib/engine/errors";
import { clicksAtSpend, impressionsAtSpend, linearConversionsPerDollar } from "@/lib/engine/funnel";
import { isFiniteNumber, safeDiv } from "@/lib/engine/numbers";
import {
  conversionsAtSpend,
  marginalConversionsAtSpend,
} from "@/lib/engine/saturation";
import { validateChannel, validatePlan, validateSpend } from "@/lib/engine/validate";

function finiteOrThrow(value: number, label: string): number {
  if (!isFiniteNumber(value)) {
    throw new EngineError(`${label} is not a finite number.`);
  }
  return value;
}

export function evaluateChannel(channel: Channel, spend = channel.spend): ChannelMetrics {
  const channelErrors = validateChannel(channel);
  if (channelErrors.length) {
    throw new EngineError(channelErrors[0] ?? "Invalid channel.", channelErrors);
  }
  const spendErrors = validateSpend(spend, `${channel.name} spend`);
  if (spendErrors.length) {
    throw new EngineError(spendErrors[0] ?? "Invalid spend.", spendErrors);
  }

  const appliedSpend = channel.enabled ? spend : 0;
  const linearRate = linearConversionsPerDollar(channel);
  const conversions = conversionsAtSpend(
    linearRate,
    channel.saturationScale,
    appliedSpend,
  );
  const revenue = finiteOrThrow(
    conversions * channel.valuePerConversion,
    "Revenue",
  );
  const impressions = impressionsAtSpend(channel, appliedSpend);
  const clicks = clicksAtSpend(channel, appliedSpend);
  const cpa = conversions === 0 ? null : safeDiv(appliedSpend, conversions);
  const roas = appliedSpend === 0 ? null : safeDiv(revenue, appliedSpend);
  const profit = finiteOrThrow(revenue - appliedSpend, "Profit");
  const marginalConversions = marginalConversionsAtSpend(
    linearRate,
    channel.saturationScale,
    appliedSpend,
  );
  const marginalRevenue = finiteOrThrow(
    marginalConversions * channel.valuePerConversion,
    "Marginal revenue",
  );
  const marginalProfit = finiteOrThrow(marginalRevenue - 1, "Marginal profit");

  return {
    channelId: channel.id,
    name: channel.name,
    enabled: channel.enabled,
    spend: appliedSpend,
    impressions,
    clicks,
    conversions,
    revenue,
    cpa,
    roas,
    profit,
    linearRate,
    marginalConversions,
    marginalRevenue,
    marginalProfit,
  };
}

export function evaluatePlan(plan: Plan): PlanResult {
  const errors = validatePlan(plan);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid plan.", errors);
  }

  const channels = plan.channels.map((channel) =>
    evaluateChannel(channel, channel.enabled ? channel.spend : 0),
  );

  return {
    channels,
    totals: sumTotals(channels, plan.budget),
  };
}

export function sumTotals(
  channels: ChannelMetrics[],
  budget: number,
): PlanTotals {
  let spend = 0;
  let impressions = 0;
  let clicks = 0;
  let conversions = 0;
  let revenue = 0;

  for (const channel of channels) {
    if (!channel.enabled) {
      continue;
    }
    spend += channel.spend;
    impressions += channel.impressions ?? 0;
    clicks += channel.clicks;
    conversions += channel.conversions;
    revenue += channel.revenue;
  }

  spend = finiteOrThrow(spend, "Total spend");
  impressions = finiteOrThrow(impressions, "Total impressions");
  clicks = finiteOrThrow(clicks, "Total clicks");
  conversions = finiteOrThrow(conversions, "Total conversions");
  revenue = finiteOrThrow(revenue, "Total revenue");

  const profit = finiteOrThrow(revenue - spend, "Total profit");
  const unspent = finiteOrThrow(Math.max(0, budget - spend), "Unspent budget");

  return {
    spend,
    impressions,
    clicks,
    conversions,
    revenue,
    cpa: conversions === 0 ? null : safeDiv(spend, conversions),
    roas: spend === 0 ? null : safeDiv(revenue, spend),
    profit,
    unspent,
  };
}
