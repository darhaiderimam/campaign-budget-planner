import { EngineError } from "@/lib/engine/errors";
import { isFiniteNumber } from "@/lib/engine/numbers";
import { validateSpend } from "@/lib/engine/validate";

function assertRateAndScale(rate: number, k: number): void {
  if (!isFiniteNumber(rate) || rate < 0) {
    throw new EngineError("Linear rate r must be a finite number ≥ 0.");
  }
  if (!isFiniteNumber(k) || !(k > 0)) {
    throw new EngineError("Saturation scale k must be greater than 0.");
  }
}

function assertSpend(spend: number): void {
  const errors = validateSpend(spend);
  if (errors.length) {
    throw new EngineError(errors[0] ?? "Invalid spend.", errors);
  }
}

export function conversionsAtSpend(
  rate: number,
  k: number,
  spend: number,
): number {
  assertRateAndScale(rate, k);
  assertSpend(spend);
  if (spend === 0 || rate === 0) {
    return 0;
  }
  const conversions = rate * k * (1 - Math.exp(-spend / k));
  if (!isFiniteNumber(conversions) || conversions < 0) {
    throw new EngineError("Could not compute conversions for this spend.");
  }
  return conversions;
}

export function marginalConversionsAtSpend(
  rate: number,
  k: number,
  spend: number,
): number {
  assertRateAndScale(rate, k);
  assertSpend(spend);
  const marginal = rate * Math.exp(-spend / k);
  if (!isFiniteNumber(marginal) || marginal < 0) {
    throw new EngineError("Could not compute marginal conversions.");
  }
  return marginal;
}

export function responseCurve(
  rate: number,
  k: number,
  maxSpend: number,
  steps = 24,
): Array<{ spend: number; conversions: number }> {
  assertRateAndScale(rate, k);
  assertSpend(maxSpend);
  if (!Number.isInteger(steps) || steps < 2) {
    throw new EngineError("Response curve needs at least 2 steps.");
  }

  const points: Array<{ spend: number; conversions: number }> = [];
  for (let i = 0; i <= steps; i += 1) {
    const spend = (maxSpend * i) / steps;
    points.push({
      spend,
      conversions: conversionsAtSpend(rate, k, spend),
    });
  }
  return points;
}
