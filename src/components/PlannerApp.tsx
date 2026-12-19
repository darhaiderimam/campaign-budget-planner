"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { ChannelEditor } from "@/components/ChannelEditor";
import { ComparePlans, type ComparedPlan } from "@/components/ComparePlans";
import { OptimizePanel } from "@/components/OptimizePanel";
import { PlanCharts } from "@/components/PlanCharts";
import { ResultsTable } from "@/components/ResultsTable";
import { SummaryCards } from "@/components/SummaryCards";
import { downloadCsv, resultsToCsv } from "@/lib/csv";
import { downloadPlanPdf } from "@/lib/pdf";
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
import { parsePlanData } from "@/lib/schema";
import { decodePlan, shareUrl } from "@/lib/share";
import {
  PLAN_STORAGE_KEY,
  SAVED_STORAGE_KEY,
  loadSavedPlans,
  loadStoredPlan,
  saveSavedPlans,
  saveStoredPlan,
} from "@/lib/storage";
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

interface BootState {
  plan: Plan;
  saved: ComparedPlan[];
  status: string | null;
}

const SERVER_BOOT: BootState = {
  plan: defaultPlan(),
  saved: [],
  status: null,
};

let bootCacheKey = "";
let bootCacheValue = JSON.stringify(SERVER_BOOT);

function subscribeNoop(): () => void {
  return () => {};
}

function comparedFromSaved(plans: ReturnType<typeof loadSavedPlans>): ComparedPlan[] {
  return plans.flatMap((item) => {
    const evaluated = safeEvaluate(item.plan);
    return evaluated.result
      ? [{ id: item.id, plan: item.plan, result: evaluated.result }]
      : [];
  });
}

function readBootState(encoded: string | null): BootState {
  if (encoded) {
    const decoded = decodePlan(encoded);
    if (decoded.ok) {
      return {
        plan: decoded.value,
        saved: comparedFromSaved(loadSavedPlans()),
        status: "Restored plan from the share link.",
      };
    }
    return {
      plan: loadStoredPlan() ?? defaultPlan(),
      saved: comparedFromSaved(loadSavedPlans()),
      status: decoded.errors[0] ?? "Share link could not be restored.",
    };
  }
  return {
    plan: loadStoredPlan() ?? defaultPlan(),
    saved: comparedFromSaved(loadSavedPlans()),
    status: null,
  };
}

function getClientBootJson(encoded: string | null): string {
  let storedPlan = "";
  let storedSaved = "";
  try {
    storedPlan = localStorage.getItem(PLAN_STORAGE_KEY) ?? "";
    storedSaved = localStorage.getItem(SAVED_STORAGE_KEY) ?? "";
  } catch {
    storedPlan = "";
    storedSaved = "";
  }
  const key = `${encoded ?? ""}|${storedPlan}|${storedSaved}`;
  if (key === bootCacheKey && bootCacheValue) {
    return bootCacheValue;
  }
  bootCacheKey = key;
  bootCacheValue = JSON.stringify(readBootState(encoded));
  return bootCacheValue;
}

export function PlannerApp() {
  const searchParams = useSearchParams();
  const encoded = searchParams.get("p");
  const bootJson = useSyncExternalStore(
    subscribeNoop,
    () => getClientBootJson(encoded),
    () => JSON.stringify(SERVER_BOOT),
  );
  const boot = useMemo(() => JSON.parse(bootJson) as BootState, [bootJson]);
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const [draftPlan, setDraftPlan] = useState<Plan | null>(null);
  const [draftSaved, setDraftSaved] = useState<ComparedPlan[] | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [optimizeError, setOptimizeError] = useState<string | null>(null);
  const [before, setBefore] = useState<PlanResult | null>(null);
  const [after, setAfter] = useState<PlanResult | null>(null);
  const plan = draftPlan ?? boot.plan;
  const saved = draftSaved ?? boot.saved;
  const evaluation = useMemo(() => safeEvaluate(plan), [plan]);
  const scenarioChannels = useMemo(() => {
    try {
      return applyScenario(plan, plan.scenario).channels;
    } catch {
      return plan.channels;
    }
  }, [plan]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveStoredPlan(plan);
    saveSavedPlans(
      saved.map((item) => ({
        id: item.id,
        savedAt: new Date().toISOString(),
        plan: item.plan,
      })),
    );
  }, [hydrated, plan, saved]);

  function setPlan(updater: Plan | ((current: Plan) => Plan)) {
    setDraftPlan((current) => {
      const base = current ?? boot.plan;
      return typeof updater === "function" ? updater(base) : updater;
    });
  }

  function setSaved(
    updater: ComparedPlan[] | ((current: ComparedPlan[]) => ComparedPlan[]),
  ) {
    setDraftSaved((current) => {
      const base = current ?? boot.saved;
      return typeof updater === "function" ? updater(base) : updater;
    });
  }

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
        error instanceof EngineError ? error.message : "Optimize failed for this plan.",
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

  async function copyShareLink() {
    try {
      const url = shareUrl(window.location.origin, window.location.pathname, plan);
      await navigator.clipboard.writeText(url);
      window.history.replaceState(null, "", url);
      setStatus("Share link copied.");
    } catch {
      setStatus("Could not copy the share link.");
    }
  }

  function exportCsv() {
    if (!evaluation.result) {
      setStatus("Fix the plan before exporting CSV.");
      return;
    }
    downloadCsv(
      `${plan.name.replaceAll(" ", "-").toLowerCase() || "plan"}-results.csv`,
      resultsToCsv(plan, evaluation.result),
    );
    setStatus("CSV downloaded.");
  }

  function savePdf() {
    if (!evaluation.result || !evaluation.scenarios) {
      setStatus("Fix the plan before saving a PDF.");
      return;
    }
    try {
      downloadPlanPdf(plan, evaluation.result, evaluation.scenarios);
      setStatus("PDF downloaded.");
    } catch {
      setStatus("Could not save the PDF.");
    }
  }

  async function importPlanFile(file: File) {
    try {
      const text = await file.text();
      const parsed = parsePlanData(JSON.parse(text) as unknown);
      if (!parsed.ok) {
        setStatus(parsed.errors[0] ?? "Imported file is not a valid plan.");
        return;
      }
      setPlan(parsed.value);
      setStatus("Imported plan from file.");
    } catch {
      setStatus("Could not read that file.");
    }
  }

  return (
    <div className="page-shell">
      <header className="page-head">
        <div>
          <h1>Campaign budget</h1>
          <p className="lede">
            Enter channel costs and spend. Conversions, revenue, and the low-to-high
            range update as you type. This is a scenario model, not a forecast.
          </p>
        </div>
        <div className="toolbar">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void copyShareLink()}
          >
            Copy share link
          </button>
          <button type="button" className="btn btn-ghost" onClick={exportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn btn-ghost" onClick={savePdf}>
            Save PDF
          </button>
          <label className="btn btn-ghost">
            Import JSON
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void importPlanFile(file);
                }
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {(status ?? boot.status) ? (
          <p className="status-line basis-full" role="status" aria-live="polite">
            {status ?? boot.status}
          </p>
        ) : null}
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
        <h2 className="text-xl">Add a channel preset</h2>
        <p className="note mt-1">{PRESET_DISCLAIMER}</p>
        <div className="preset-row mt-3">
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
          <h2 className="text-xl">Channels</h2>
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
        onRemove={(id) =>
          setSaved((current) => current.filter((item) => item.id !== id))
        }
      />
    </div>
  );
}
