"use client";

import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { OptimizeObjective, PlanResult } from "@/lib/types";

export function OptimizePanel({
  objective,
  onObjectiveChange,
  onOptimize,
  error,
  before,
  after,
}: {
  objective: OptimizeObjective;
  onObjectiveChange: (objective: OptimizeObjective) => void;
  onOptimize: () => void;
  error: string | null;
  before: PlanResult | null;
  after: PlanResult | null;
}) {
  return (
    <section className="panel p-4" aria-labelledby="optimize-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="optimize-heading" className="text-lg font-semibold">
            Optimize
          </h2>
          <p className="text-sm text-muted">
            Locked channels keep their spend. Profit mode can leave budget unspent.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="field" htmlFor="optimize-objective">
            <span>Objective</span>
            <select
              id="optimize-objective"
              value={objective}
              onChange={(event) =>
                onObjectiveChange(event.target.value as OptimizeObjective)
              }
            >
              <option value="conversions">Conversions</option>
              <option value="revenue">Revenue</option>
              <option value="profit">Profit</option>
            </select>
          </label>
          <button type="button" className="btn btn-primary" onClick={onOptimize}>
            Optimize
          </button>
        </div>
      </div>
      {error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {before && after ? (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-2 py-2"> </th>
                <th className="px-2 py-2">Spend</th>
                <th className="px-2 py-2">Conversions</th>
                <th className="px-2 py-2">Revenue</th>
                <th className="px-2 py-2">ROAS</th>
                <th className="px-2 py-2">Profit</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <td className="px-2 py-2 font-medium">Before</td>
                <td className="px-2 py-2">{formatMoney(before.totals.spend)}</td>
                <td className="px-2 py-2">
                  {formatNumber(before.totals.conversions, 1)}
                </td>
                <td className="px-2 py-2">{formatMoney(before.totals.revenue)}</td>
                <td className="px-2 py-2">{formatRatio(before.totals.roas)}</td>
                <td className="px-2 py-2">{formatMoney(before.totals.profit)}</td>
              </tr>
              <tr className="border-t border-line">
                <td className="px-2 py-2 font-medium">After</td>
                <td className="px-2 py-2">{formatMoney(after.totals.spend)}</td>
                <td className="px-2 py-2">
                  {formatNumber(after.totals.conversions, 1)}
                </td>
                <td className="px-2 py-2">{formatMoney(after.totals.revenue)}</td>
                <td className="px-2 py-2">{formatRatio(after.totals.roas)}</td>
                <td className="px-2 py-2">{formatMoney(after.totals.profit)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
