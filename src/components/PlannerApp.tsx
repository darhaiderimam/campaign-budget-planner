"use client";

import { useMemo, useState } from "react";
import { ChannelEditor } from "@/components/ChannelEditor";
import { ResultsTable } from "@/components/ResultsTable";
import { SummaryCards } from "@/components/SummaryCards";
import { EngineError, applyScenario, evaluatePlan } from "@/lib/engine";
import { validateChannel, validatePlan } from "@/lib/engine/validate";
import { parseNumberInput } from "@/lib/format";
import {
  CHANNEL_PRESETS,
  PRESET_DISCLAIMER,
  channelFromPreset,
  defaultPlan,
} from "@/lib/presets";
import type { Channel, Plan, PlanResult } from "@/lib/types";

function safeEvaluate(plan: Plan): { result: PlanResult | null; errors: string[] } {
  const errors = validatePlan(plan);
  if (errors.length) {
    return { result: null, errors };
  }
  try {
    return { result: evaluatePlan(applyScenario(plan, plan.scenario)), errors: [] };
  } catch (error) {
    if (error instanceof EngineError) {
      return { result: null, errors: error.errors };
    }
    return { result: null, errors: ["Could not evaluate this plan."] };
  }
}

export function PlannerApp() {
  const [plan, setPlan] = useState<Plan>(defaultPlan);
  const evaluation = useMemo(() => safeEvaluate(plan), [plan]);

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
    </div>
  );
}
