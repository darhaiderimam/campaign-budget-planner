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
          <h2 id="optimize-heading" className="text-xl">
            Optimize
          </h2>
          <p className="note mt-1">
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
          <table className="data-table min-w-full">
            <thead>
              <tr>
                <th> </th>
                <th>Spend</th>
                <th>Conversions</th>
                <th>Revenue</th>
                <th>ROAS</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Before</td>
                <td>{formatMoney(before.totals.spend)}</td>
                <td>{formatNumber(before.totals.conversions, 1)}</td>
                <td>{formatMoney(before.totals.revenue)}</td>
                <td>{formatRatio(before.totals.roas)}</td>
                <td>{formatMoney(before.totals.profit)}</td>
              </tr>
              <tr>
                <td>After</td>
                <td>{formatMoney(after.totals.spend)}</td>
                <td>{formatNumber(after.totals.conversions, 1)}</td>
                <td>{formatMoney(after.totals.revenue)}</td>
                <td>{formatRatio(after.totals.roas)}</td>
                <td>{formatMoney(after.totals.profit)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
