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
      <h2 id="results-heading" className="mb-3 text-lg font-semibold">
        Results
      </h2>
      <table className="min-w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-2 py-2">Channel</th>
            <th className="px-2 py-2">Spend</th>
            <th className="px-2 py-2">Impr.</th>
            <th className="px-2 py-2">Clicks</th>
            <th className="px-2 py-2">Conv.</th>
            <th className="px-2 py-2">Revenue</th>
            <th className="px-2 py-2">CPA</th>
            <th className="px-2 py-2">ROAS</th>
            <th className="px-2 py-2">Profit</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((row) => (
            <tr key={row.channelId} className="border-t border-line">
              <td className="px-2 py-2 font-medium">
                {row.name}
                {!row.enabled ? (
                  <span className="ml-2 text-xs text-muted">off</span>
                ) : null}
              </td>
              <td className="px-2 py-2">{formatMoney(row.spend)}</td>
              <td className="px-2 py-2">{formatNumber(row.impressions, 0)}</td>
              <td className="px-2 py-2">{formatNumber(row.clicks, 0)}</td>
              <td className="px-2 py-2">{formatNumber(row.conversions, 1)}</td>
              <td className="px-2 py-2">{formatMoney(row.revenue)}</td>
              <td className="px-2 py-2">{formatMoney(row.cpa, 2)}</td>
              <td className="px-2 py-2">{formatRatio(row.roas)}</td>
              <td className="px-2 py-2">{formatMoney(row.profit)}</td>
            </tr>
          ))}
          <tr className="border-t border-line font-semibold">
            <td className="px-2 py-2">Total</td>
            <td className="px-2 py-2">{formatMoney(totals.spend)}</td>
            <td className="px-2 py-2">{formatNumber(totals.impressions, 0)}</td>
            <td className="px-2 py-2">{formatNumber(totals.clicks, 0)}</td>
            <td className="px-2 py-2">{formatNumber(totals.conversions, 1)}</td>
            <td className="px-2 py-2">{formatMoney(totals.revenue)}</td>
            <td className="px-2 py-2">{formatMoney(totals.cpa, 2)}</td>
            <td className="px-2 py-2">{formatRatio(totals.roas)}</td>
            <td className="px-2 py-2">{formatMoney(totals.profit)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
