import { z } from "zod";
import type { Plan, SavedPlan } from "@/lib/types";

const finiteNumber = z.number().refine((value) => Number.isFinite(value), {
  message: "Must be a finite number.",
});

export const ChannelSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  enabled: z.boolean(),
  locked: z.boolean(),
  costModel: z.enum(["cpm", "cpc"]),
  cpm: finiteNumber,
  cpc: finiteNumber,
  ctr: finiteNumber,
  conversionRate: finiteNumber,
  valuePerConversion: finiteNumber,
  saturationScale: finiteNumber,
  minSpend: finiteNumber,
  maxSpend: finiteNumber,
  spend: finiteNumber,
});

export const PlanSchema = z.object({
  version: z.literal(1),
  name: z.string().min(1),
  budget: finiteNumber,
  objective: z.enum(["conversions", "revenue", "profit"]),
  scenario: z.enum(["low", "expected", "high"]),
  channels: z.array(ChannelSchema).min(1).max(24),
});

export const SavedPlanSchema = z.object({
  id: z.string().min(1),
  savedAt: z.string().min(1),
  plan: PlanSchema,
});

export const SavedPlanListSchema = z.array(SavedPlanSchema).max(3);

export function parsePlanData(data: unknown):
  | { ok: true; value: Plan }
  | { ok: false; errors: string[] } {
  const parsed = PlanSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => issue.message),
    };
  }
  return { ok: true, value: parsed.data };
}

export function parseSavedPlans(data: unknown):
  | { ok: true; value: SavedPlan[] }
  | { ok: false; errors: string[] } {
  const parsed = SavedPlanListSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => issue.message),
    };
  }
  return { ok: true, value: parsed.data };
}
