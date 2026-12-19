"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { linearConversionsPerDollar, responseCurve } from "@/lib/engine";
import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { Channel, PlanResult, ScenarioBundle } from "@/lib/types";

const COLORS = ["#0f766e", "#0284c7", "#d97706", "#7c3aed", "#e11d48", "#0d9488"];

export function PlanCharts({
  channels,
  result,
  scenarios,
}: {
  channels: Channel[];
  result: PlanResult;
  scenarios: ScenarioBundle;
}) {
  const enabled = result.channels.filter((row) => row.enabled);
  const spendSplit = enabled.map((row) => ({
    name: row.name,
    value: row.spend,
  }));
  const revenueBars = enabled.map((row) => ({
    name: row.name,
    revenue: row.revenue,
  }));
  const roasBars = enabled.map((row) => ({
    name: row.name,
    roas: row.roas ?? 0,
  }));
  const scenarioBars = [
    {
      name: "Low",
      conversions: scenarios.low.totals.conversions,
      revenue: scenarios.low.totals.revenue,
    },
    {
      name: "Expected",
      conversions: scenarios.expected.totals.conversions,
      revenue: scenarios.expected.totals.revenue,
    },
    {
      name: "High",
      conversions: scenarios.high.totals.conversions,
      revenue: scenarios.high.totals.revenue,
    },
  ];

  return (
    <section className="grid gap-4" aria-label="Plan charts">
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="panel p-4">
          <h2 className="mb-3 text-lg font-semibold">Spend split</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={spendSplit} dataKey="value" nameKey="name" outerRadius={90}>
                  {spendSplit.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="mb-3 text-lg font-semibold">Revenue by channel</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueBars}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide={revenueBars.length > 4} />
                <YAxis />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Bar dataKey="revenue" fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="mb-3 text-lg font-semibold">ROAS by channel</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roasBars}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide={roasBars.length > 4} />
                <YAxis />
                <Tooltip formatter={(value) => formatRatio(Number(value))} />
                <Bar dataKey="roas" fill="#0284c7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="mb-3 text-lg font-semibold">Low / expected / high</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scenarioBars}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) =>
                    name === "revenue"
                      ? formatMoney(Number(value))
                      : formatNumber(Number(value), 1)
                  }
                />
                <Legend />
                <Bar dataKey="conversions" fill="#0f766e" />
                <Bar dataKey="revenue" fill="#d97706" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {channels
          .filter((channel) => channel.enabled)
          .map((channel) => {
            const rate = linearConversionsPerDollar(channel);
            const curve = responseCurve(
              rate,
              channel.saturationScale,
              Math.max(channel.maxSpend, channel.spend, 1),
              20,
            );
            const current = result.channels.find(
              (row) => row.channelId === channel.id,
            );
            return (
              <article key={channel.id} className="panel p-4">
                <h3 className="mb-3 font-semibold">
                  {channel.name} response curve
                </h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={curve}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="spend" type="number" />
                      <YAxis />
                      <Tooltip
                        formatter={(value) => formatNumber(Number(value), 1)}
                        labelFormatter={(label) => formatMoney(Number(label))}
                      />
                      <Line
                        type="monotone"
                        dataKey="conversions"
                        stroke="#0f766e"
                        dot={false}
                      />
                      {current ? (
                        <ReferenceDot
                          x={current.spend}
                          y={current.conversions}
                          r={5}
                          fill="#e11d48"
                        />
                      ) : null}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </article>
            );
          })}
      </div>
    </section>
  );
}
