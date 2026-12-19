"use client";

import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { PlanTotals } from "@/lib/types";

export function SummaryCards({ totals }: { totals: PlanTotals | null }) {
  const cards = [
    { label: "Revenue", value: formatMoney(totals?.revenue ?? null, 0) },
    { label: "ROAS", value: formatRatio(totals?.roas ?? null) },
    { label: "CPA", value: formatMoney(totals?.cpa ?? null, 2) },
    { label: "Profit", value: formatMoney(totals?.profit ?? null, 0) },
    { label: "Conversions", value: formatNumber(totals?.conversions ?? null, 1) },
    { label: "Unspent", value: formatMoney(totals?.unspent ?? null, 0) },
  ];

  return (
    <section
      aria-label="Plan summary"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6"
    >
      {cards.map((card) => (
        <article key={card.label} className="panel px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {card.label}
          </p>
          <p className="mt-1 text-2xl font-semibold">{card.value}</p>
        </article>
      ))}
    </section>
  );
}
