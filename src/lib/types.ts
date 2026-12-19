export type CostModel = "cpm" | "cpc";

export type OptimizeObjective = "conversions" | "revenue" | "profit";

export type ScenarioId = "low" | "expected" | "high";

export interface Channel {
  id: string;
  name: string;
  enabled: boolean;
  locked: boolean;
  costModel: CostModel;
  cpm: number;
  cpc: number;
  ctr: number;
  conversionRate: number;
  valuePerConversion: number;
  saturationScale: number;
  minSpend: number;
  maxSpend: number;
  spend: number;
}

export interface Plan {
  version: 1;
  name: string;
  budget: number;
  objective: OptimizeObjective;
  scenario: ScenarioId;
  channels: Channel[];
}

export interface ChannelMetrics {
  channelId: string;
  name: string;
  enabled: boolean;
  spend: number;
  impressions: number | null;
  clicks: number;
  conversions: number;
  revenue: number;
  cpa: number | null;
  roas: number | null;
  profit: number;
  linearRate: number;
  marginalConversions: number;
  marginalRevenue: number;
  marginalProfit: number;
}

export interface PlanTotals {
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  cpa: number | null;
  roas: number | null;
  profit: number;
  unspent: number;
}

export interface PlanResult {
  channels: ChannelMetrics[];
  totals: PlanTotals;
}

export interface ScenarioMultipliers {
  conversionRate: number;
  cost: number;
}

export interface ScenarioBundle {
  low: PlanResult;
  expected: PlanResult;
  high: PlanResult;
}

export interface OptimizeAllocation {
  channelId: string;
  spend: number;
  locked: boolean;
}

export interface OptimizeResult {
  allocations: OptimizeAllocation[];
  unspent: number;
  objective: OptimizeObjective;
  result: PlanResult;
}

export interface SavedPlan {
  id: string;
  savedAt: string;
  plan: Plan;
}

export type ValidationOk<T> = { ok: true; value: T };
export type ValidationErr = { ok: false; errors: string[] };
export type ValidationResult<T> = ValidationOk<T> | ValidationErr;
