"use client";

import { useMemo, useState } from "react";
import { ChannelEditor } from "@/components/ChannelEditor";
import { ComparePlans, type ComparedPlan } from "@/components/ComparePlans";
import { OptimizePanel } from "@/components/OptimizePanel";
import { PlanCharts } from "@/components/PlanCharts";
import { ResultsTable } from "@/components/ResultsTable";
import { SummaryCards } from "@/components/SummaryCards";
import {
  EngineError,
  applyOptimizedSpends,
  applyScenario,
  evaluatePlan,
  evaluateScenarios,
  optimizePlan,
} from "@/lib/engine";
import { validateChannel, validatePlan } from "@/lib/engine/validate";
import { parseNumberInput } from "@/lib/format";
import { createId } from "@/lib/ids";
import {
  CHANNEL_PRESETS,
  PRESET_DISCLAIMER,
  channelFromPreset,
  defaultPlan,
} from "@/lib/presets";
import type {
  Channel,
  OptimizeObjective,
  Plan,
  PlanResult,
  ScenarioBundle,
} from "@/lib/types";

function safeEvaluate(plan: Plan): {
  result: PlanResult | null;
  scenarios: ScenarioBundle | null;
  errors: string[];
} {
  const errors = validatePlan(plan);
  if (errors.length) {
    return { result: null, scenarios: null, errors };
  }
  try {
    const scenarioPlan = applyScenario(plan, plan.scenario);
    return {
      result: evaluatePlan(scenarioPlan),
      scenarios: evaluateScenarios(plan),
      errors: [],
    };
  } catch (error) {
    if (error instanceof EngineError) {
      return { result: null, scenarios: null, errors: error.errors };
    }
    return { result: null, scenarios: null, errors: ["Could not evaluate this plan."] };
  }
}

export function PlannerApp() {
  const [plan, setPlan] = useState<Plan>(defaultPlan);
  const [optimizeError, setOptimizeError] = useState<string | null>(null);
  const [before, setBefore] = useState<PlanResult | null>(null);
  const [after, setAfter] = useState<PlanResult | null>(null);
  const [saved, setSaved] = useState<ComparedPlan[]>([]);
  const evaluation = useMemo(() => safeEvaluate(plan), [plan]);
  const scenarioChannels = useMemo(() => {
    try {
      return applyScenario(plan, plan.scenario).channels;
    } catch {
      return plan.channels;
    }
  }, [plan]);

  function updateChannel(id: string, patch: Partial<Channel>) {
    setPlan((current) => ({
      ...current,
      channels: current.channels.map((channel) =>
        channel.id === id ? { ...channel, ...patch } : channel,
      ),
    }));
  }

  function addPreset(key: string) {
    const preset = CHANNEL_PRESETS.find((item) => item.key === key);
    if (!preset) {
      return;
    }
    setPlan((current) => ({
      ...current,
      channels: [...current.channels, channelFromPreset(preset, 0)],
    }));
  }

  function runOptimize() {
    setOptimizeError(null);
    const currentEval = safeEvaluate(plan);
    if (!currentEval.result) {
      setOptimizeError(currentEval.errors[0] ?? "Fix the plan before optimizing.");
      return;
    }
    try {
      const scenarioPlan = applyScenario(plan, plan.scenario);
      const optimized = optimizePlan(scenarioPlan, plan.objective);
      const nextPlan = applyOptimizedSpends(plan, optimized);
      setBefore(currentEval.result);
      setPlan(nextPlan);
      setAfter(evaluatePlan(applyScenario(nextPlan, nextPlan.scenario)));
    } catch (error) {
      setOptimizeError(
        error instanceof EngineError
          ? error.message
          : "Optimize failed for this plan.",
      );
    }
  }

  function saveCurrent() {
    if (!evaluation.result || saved.length >= 3) {
      return;
    }
    setSaved((current) => [
      ...current,
      { id: createId("save"), plan, result: evaluation.result! },
    ]);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">
          Campaign Budget Planner
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Split a budget. See the range.
        </h1>
        <p className="max-w-3xl text-muted">
          Model spend across channels with diminishing returns. Results update as
          you edit. This is a scenario model, not a forecast.
        </p>
      </header>

      <section className="panel grid gap-4 p-4 md:grid-cols-3">
        <label className="field" htmlFor="plan-name">
          <span>Plan name</span>
          <input
            id="plan-name"
            value={plan.name}
            onChange={(event) =>
              setPlan((current) => ({ ...current, name: event.target.value }))
            }
          />
        </label>
        <label className="field" htmlFor="plan-budget">
          <span>Budget ($)</span>
          <input
            id="plan-budget"
            type="number"
            min={0}
            step={50}
            value={plan.budget}
            onChange={(event) => {
              const budget = parseNumberInput(event.target.value);
              if (budget !== null) {
                setPlan((current) => ({ ...current, budget }));
              }
            }}
          />
        </label>
        <label className="field" htmlFor="plan-scenario">
          <span>Scenario</span>
          <select
            id="plan-scenario"
            value={plan.scenario}
            onChange={(event) =>
              setPlan((current) => ({
                ...current,
                scenario:
                  event.target.value === "low" || event.target.value === "high"
                    ? event.target.value
                    : "expected",
              }))
            }
          >
            <option value="low">Low</option>
            <option value="expected">Expected</option>
            <option value="high">High</option>
          </select>
        </label>
      </section>

      <SummaryCards totals={evaluation.result?.totals ?? null} />

      <OptimizePanel
        objective={plan.objective}
        onObjectiveChange={(objective: OptimizeObjective) =>
          setPlan((current) => ({ ...current, objective }))
        }
        onOptimize={runOptimize}
        error={optimizeError}
        before={before}
        after={after}
      />

      <section className="panel p-4">
        <h2 className="text-lg font-semibold">Add a channel preset</h2>
        <p className="mt-1 text-sm text-muted">{PRESET_DISCLAIMER}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHANNEL_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className="btn btn-ghost"
              onClick={() => addPreset(preset.key)}
              title={preset.blurb}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Channels</h2>
          <p className="text-sm text-muted">{plan.channels.length} in this plan</p>
        </div>
        {plan.channels.length === 0 ? (
          <div className="panel p-6 text-muted">
            No channels yet. Add a preset to start splitting the budget.
          </div>
        ) : (
          plan.channels.map((channel) => (
            <ChannelEditor
              key={channel.id}
              channel={channel}
              errors={validateChannel(channel)}
              onChange={(patch) => updateChannel(channel.id, patch)}
              onRemove={() =>
                setPlan((current) => ({
                  ...current,
                  channels: current.channels.filter((item) => item.id !== channel.id),
                }))
              }
            />
          ))
        )}
      </section>

      {evaluation.errors.length ? (
        <div className="panel border-danger p-4" role="alert">
          <h2 className="font-semibold text-danger">Fix these inputs</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {evaluation.errors.slice(0, 8).map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {evaluation.result ? (
        <ResultsTable
          channels={evaluation.result.channels}
          totals={evaluation.result.totals}
        />
      ) : null}

      {evaluation.result && evaluation.scenarios ? (
        <PlanCharts
          channels={scenarioChannels}
          result={evaluation.result}
          scenarios={evaluation.scenarios}
        />
      ) : null}

      <ComparePlans
        saved={saved}
        onSaveCurrent={saveCurrent}
        onRemove={(id) => setSaved((current) => current.filter((item) => item.id !== id))}
      />
    </div>
  );
}
