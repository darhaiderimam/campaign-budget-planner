import type { Channel, Plan, ValidationResult } from "@/lib/types";
import { isFiniteNumber } from "@/lib/engine/numbers";

const MAX_NAME = 80;
const MAX_CHANNELS = 24;

function pushIf(errors: string[], condition: boolean, message: string): void {
  if (condition) {
    errors.push(message);
  }
}

export function validateChannel(channel: Channel): string[] {
  const errors: string[] = [];
  const label = channel.name.trim() || channel.id || "Channel";

  pushIf(errors, !channel.id.trim(), `${label}: id is required.`);
  pushIf(errors, !channel.name.trim(), "Channel name is required.");
  pushIf(
    errors,
    channel.name.trim().length > MAX_NAME,
    `${label}: name must be ${MAX_NAME} characters or fewer.`,
  );
  pushIf(
    errors,
    channel.costModel !== "cpm" && channel.costModel !== "cpc",
    `${label}: cost model must be cpm or cpc.`,
  );

  const numericFields: Array<[number, string]> = [
    [channel.cpm, "CPM"],
    [channel.cpc, "CPC"],
    [channel.ctr, "CTR"],
    [channel.conversionRate, "conversion rate"],
    [channel.valuePerConversion, "value per conversion"],
    [channel.saturationScale, "saturation scale k"],
    [channel.minSpend, "min spend"],
    [channel.maxSpend, "max spend"],
    [channel.spend, "spend"],
  ];

  for (const [value, field] of numericFields) {
    pushIf(
      errors,
      !isFiniteNumber(value),
      `${label}: ${field} must be a finite number.`,
    );
  }

  if (channel.costModel === "cpm") {
    pushIf(errors, !(channel.cpm > 0), `${label}: CPM must be greater than 0.`);
    pushIf(
      errors,
      channel.ctr < 0 || channel.ctr > 1,
      `${label}: CTR must be between 0 and 1.`,
    );
  }

  if (channel.costModel === "cpc") {
    pushIf(errors, !(channel.cpc > 0), `${label}: CPC must be greater than 0.`);
  }

  pushIf(
    errors,
    channel.conversionRate < 0 || channel.conversionRate > 1,
    `${label}: conversion rate must be between 0 and 1.`,
  );
  pushIf(
    errors,
    channel.valuePerConversion < 0,
    `${label}: value per conversion cannot be negative.`,
  );
  pushIf(
    errors,
    !(channel.saturationScale > 0),
    `${label}: saturation scale k must be greater than 0.`,
  );
  pushIf(errors, channel.minSpend < 0, `${label}: min spend cannot be negative.`);
  pushIf(errors, channel.maxSpend < 0, `${label}: max spend cannot be negative.`);
  pushIf(
    errors,
    channel.maxSpend < channel.minSpend,
    `${label}: max spend must be at least min spend.`,
  );
  pushIf(errors, channel.spend < 0, `${label}: spend cannot be negative.`);

  return errors;
}

export function validateSpend(spend: number, label = "Spend"): string[] {
  const errors: string[] = [];
  pushIf(errors, !isFiniteNumber(spend), `${label} must be a finite number.`);
  pushIf(errors, spend < 0, `${label} cannot be negative.`);
  return errors;
}

export function validateBudget(budget: number): string[] {
  const errors: string[] = [];
  pushIf(errors, !isFiniteNumber(budget), "Budget must be a finite number.");
  pushIf(errors, budget < 0, "Budget cannot be negative.");
  return errors;
}

export function validatePlan(plan: Plan): string[] {
  const errors: string[] = [];
  pushIf(errors, plan.version !== 1, "Plan version must be 1.");
  pushIf(errors, !plan.name.trim(), "Plan name is required.");
  errors.push(...validateBudget(plan.budget));
  pushIf(
    errors,
    plan.objective !== "conversions" &&
      plan.objective !== "revenue" &&
      plan.objective !== "profit",
    "Objective must be conversions, revenue, or profit.",
  );
  pushIf(
    errors,
    plan.scenario !== "low" &&
      plan.scenario !== "expected" &&
      plan.scenario !== "high",
    "Scenario must be low, expected, or high.",
  );
  pushIf(
    errors,
    plan.channels.length === 0,
    "Add at least one channel.",
  );
  pushIf(
    errors,
    plan.channels.length > MAX_CHANNELS,
    `A plan can include at most ${MAX_CHANNELS} channels.`,
  );

  const ids = new Set<string>();
  for (const channel of plan.channels) {
    errors.push(...validateChannel(channel));
    if (ids.has(channel.id)) {
      errors.push(`Duplicate channel id: ${channel.id}.`);
    }
    ids.add(channel.id);
  }

  const enabled = plan.channels.filter((channel) => channel.enabled);
  pushIf(errors, enabled.length === 0, "Enable at least one channel.");

  return errors;
}

export function parseChannel(channel: Channel): ValidationResult<Channel> {
  const errors = validateChannel(channel);
  return errors.length ? { ok: false, errors } : { ok: true, value: channel };
}

export function parsePlan(plan: Plan): ValidationResult<Plan> {
  const errors = validatePlan(plan);
  return errors.length ? { ok: false, errors } : { ok: true, value: plan };
}

export function assertChannel(channel: Channel): Channel {
  const errors = validateChannel(channel);
  if (errors.length) {
    throw new Error(errors[0]);
  }
  return channel;
}

export function assertPlan(plan: Plan): Plan {
  const errors = validatePlan(plan);
  if (errors.length) {
    throw new Error(errors[0]);
  }
  return plan;
}
