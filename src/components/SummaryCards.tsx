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
    <section aria-label="Plan summary" className="ledger">
      {cards.map((card) => (
        <article key={card.label}>
          <p>{card.label}</p>
          <p>{card.value}</p>
        </article>
      ))}
    </section>
  );
}
