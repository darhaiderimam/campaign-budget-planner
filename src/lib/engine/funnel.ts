import type { Channel } from "@/lib/types";
import { EngineError } from "@/lib/engine/errors";
import { isFiniteNumber, safeDiv } from "@/lib/engine/numbers";
import { validateChannel, validateSpend } from "@/lib/engine/validate";

function assertChannel(channel: Channel): void {
  const errors = validateChannel(channel);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid channel.", errors);
  }
}

function assertSpend(spend: number): void {
  const errors = validateSpend(spend);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid spend.", errors);
  }
}

export function linearConversionsPerDollar(channel: Channel): number {
  assertChannel(channel);

  const rate =
    channel.costModel === "cpc"
      ? (safeDiv(1, channel.cpc) ?? 0) * channel.conversionRate
      : (safeDiv(1000, channel.cpm) ?? 0) * channel.ctr * channel.conversionRate;

  if (!isFiniteNumber(rate) || rate < 0) {
    throw new EngineError("Could not compute a valid linear conversion rate.");
  }
  return rate;
}

export function impressionsAtSpend(
  channel: Channel,
  spend: number,
): number | null {
  assertChannel(channel);
  assertSpend(spend);
  if (channel.costModel !== "cpm") {
    return null;
  }
  const thousands = safeDiv(spend, channel.cpm);
  if (thousands === null) {
    throw new EngineError("Could not compute impressions from CPM.");
  }
  const impressions = thousands * 1000;
  if (!isFiniteNumber(impressions)) {
    throw new EngineError("Impressions overflowed.");
  }
  return impressions;
}

export function clicksAtSpend(channel: Channel, spend: number): number {
  assertChannel(channel);
  assertSpend(spend);

  if (channel.costModel === "cpc") {
    const clicks = safeDiv(spend, channel.cpc);
    if (clicks === null || !isFiniteNumber(clicks)) {
      throw new EngineError("Could not compute clicks from CPC.");
    }
    return clicks;
  }

  const impressions = impressionsAtSpend(channel, spend);
  if (impressions === null) {
    throw new EngineError("CPM channels need impressions to compute clicks.");
  }
  const clicks = impressions * channel.ctr;
  if (!isFiniteNumber(clicks)) {
    throw new EngineError("Clicks overflowed.");
  }
  return clicks;
}
