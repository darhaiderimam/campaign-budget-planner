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

const COLORS = ["#5b8def", "#5aa89a", "#9a8ad4", "#e39a78", "#7aa2c8", "#c4b07a"];
const GRID = "#e3e8f0";
const AXIS = "#6a7588";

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
          <h2 className="mb-3 text-xl">Spend split</h2>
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
          <h2 className="mb-3 text-xl">Revenue by channel</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueBars}>
                <CartesianGrid stroke={GRID} strokeDasharray="2 4" />
                <XAxis dataKey="name" hide={revenueBars.length > 4} stroke={AXIS} />
                <YAxis stroke={AXIS} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Bar dataKey="revenue" fill="#5b8def" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="mb-3 text-xl">ROAS by channel</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roasBars}>
                <CartesianGrid stroke={GRID} strokeDasharray="2 4" />
                <XAxis dataKey="name" hide={roasBars.length > 4} stroke={AXIS} />
                <YAxis stroke={AXIS} />
                <Tooltip formatter={(value) => formatRatio(Number(value))} />
                <Bar dataKey="roas" fill="#5aa89a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-4">
          <h2 className="mb-3 text-xl">Low / expected / high</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scenarioBars}>
                <CartesianGrid stroke={GRID} strokeDasharray="2 4" />
                <XAxis dataKey="name" stroke={AXIS} />
                <YAxis stroke={AXIS} />
                <Tooltip
                  formatter={(value, name) =>
                    name === "revenue"
                      ? formatMoney(Number(value))
                      : formatNumber(Number(value), 1)
                  }
                />
                <Legend />
                <Bar dataKey="conversions" fill="#9a8ad4" radius={[6, 6, 0, 0]} />
                <Bar dataKey="revenue" fill="#5b8def" radius={[6, 6, 0, 0]} />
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
            const current = result.channels.find((row) => row.channelId === channel.id);
            return (
              <article key={channel.id} className="panel p-4">
                <h3 className="mb-3 text-lg">{channel.name} response curve</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={curve}>
                      <CartesianGrid stroke={GRID} strokeDasharray="2 4" />
                      <XAxis dataKey="spend" type="number" stroke={AXIS} />
                      <YAxis stroke={AXIS} />
                      <Tooltip
                        formatter={(value) => formatNumber(Number(value), 1)}
                        labelFormatter={(label) => formatMoney(Number(label))}
                      />
                      <Line
                        type="monotone"
                        dataKey="conversions"
                        stroke="#5b8def"
                        strokeWidth={2}
                        dot={false}
                      />
                      {current ? (
                        <ReferenceDot
                          x={current.spend}
                          y={current.conversions}
                          r={5}
                          fill="#e39a78"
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
