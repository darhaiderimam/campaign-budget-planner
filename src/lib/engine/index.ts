export { OPTIMIZER_STEPS, SCENARIO_MULTIPLIERS } from "@/lib/engine/constants";
export { EngineError } from "@/lib/engine/errors";
export {
  applyOptimizedSpends,
  evenSplit,
  optimizePlan,
  optimizedBeatsEvenSplit,
} from "@/lib/engine/optimize";
export {
  applyScenario,
  applyScenarioToChannel,
  evaluateScenarios,
} from "@/lib/engine/scenario";
export {
  clicksAtSpend,
  impressionsAtSpend,
  linearConversionsPerDollar,
} from "@/lib/engine/funnel";
export { evaluateChannel, evaluatePlan, sumTotals } from "@/lib/engine/metrics";
export {
  isFiniteNumber,
  safeDiv,
} from "@/lib/engine/numbers";
export {
  conversionsAtSpend,
  marginalConversionsAtSpend,
  responseCurve,
} from "@/lib/engine/saturation";
export {
  assertChannel,
  assertPlan,
  parseChannel,
  parsePlan,
  validateBudget,
  validateChannel,
  validatePlan,
  validateSpend,
} from "@/lib/engine/validate";
