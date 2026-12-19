"use client";

import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { ChannelMetrics, PlanTotals } from "@/lib/types";

export function ResultsTable({
  channels,
  totals,
}: {
  channels: ChannelMetrics[];
  totals: PlanTotals;
}) {
  return (
    <section className="panel overflow-x-auto p-4" aria-labelledby="results-heading">
      <h2 id="results-heading" className="mb-3 text-xl">
        Results
      </h2>
      <table className="data-table min-w-full">
        <thead>
          <tr>
            <th>Channel</th>
            <th>Spend</th>
            <th>Impr.</th>
            <th>Clicks</th>
            <th>Conv.</th>
            <th>Revenue</th>
            <th>CPA</th>
            <th>ROAS</th>
            <th>Profit</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((row) => (
            <tr key={row.channelId}>
              <td>
                {row.name}
                {!row.enabled ? (
                  <span className="ml-2 text-xs text-muted">off</span>
                ) : null}
              </td>
              <td>{formatMoney(row.spend)}</td>
              <td>{formatNumber(row.impressions, 0)}</td>
              <td>{formatNumber(row.clicks, 0)}</td>
              <td>{formatNumber(row.conversions, 1)}</td>
              <td>{formatMoney(row.revenue)}</td>
              <td>{formatMoney(row.cpa, 2)}</td>
              <td>{formatRatio(row.roas)}</td>
              <td>{formatMoney(row.profit)}</td>
            </tr>
          ))}
          <tr className="total">
            <td>Total</td>
            <td>{formatMoney(totals.spend)}</td>
            <td>{formatNumber(totals.impressions, 0)}</td>
            <td>{formatNumber(totals.clicks, 0)}</td>
            <td>{formatNumber(totals.conversions, 1)}</td>
            <td>{formatMoney(totals.revenue)}</td>
            <td>{formatMoney(totals.cpa, 2)}</td>
            <td>{formatRatio(totals.roas)}</td>
            <td>{formatMoney(totals.profit)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
