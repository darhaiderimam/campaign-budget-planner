"use client";

import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { Plan, PlanResult } from "@/lib/types";

export interface ComparedPlan {
  id: string;
  plan: Plan;
  result: PlanResult;
}

export function ComparePlans({
  saved,
  onSaveCurrent,
  onRemove,
}: {
  saved: ComparedPlan[];
  onSaveCurrent: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <section className="panel p-4" aria-labelledby="compare-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="compare-heading" className="text-xl">
            Compare plans
          </h2>
          <p className="note mt-1">Save up to 3 snapshots side by side.</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onSaveCurrent}
          disabled={saved.length >= 3}
        >
          Save current plan
        </button>
      </div>
      {saved.length === 0 ? (
        <p className="note mt-4">
          No saved snapshots yet. Optimize or tweak a plan, then save it here.
        </p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {saved.map((item) => (
            <article key={item.id} className="rounded-xl border border-line bg-[#f8faff] p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base">{item.plan.name}</h3>
                <button
                  type="button"
                  className="text-sm text-muted"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.plan.name} from comparison`}
                >
                  Remove
                </button>
              </div>
              <dl className="mt-3 grid gap-1 text-sm">
                <div className="flex justify-between gap-3">
                  <dt>Budget</dt>
                  <dd>{formatMoney(item.plan.budget)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Revenue</dt>
                  <dd>{formatMoney(item.result.totals.revenue)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Conversions</dt>
                  <dd>{formatNumber(item.result.totals.conversions, 1)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>ROAS</dt>
                  <dd>{formatRatio(item.result.totals.roas)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Profit</dt>
                  <dd>{formatMoney(item.result.totals.profit)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
