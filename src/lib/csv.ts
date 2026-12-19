import type { Plan, PlanResult } from "@/lib/types";

function csvCell(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function resultsToCsv(plan: Plan, result: PlanResult): string {
  const header = [
    "plan",
    "scenario",
    "channel",
    "enabled",
    "spend",
    "impressions",
    "clicks",
    "conversions",
    "revenue",
    "cpa",
    "roas",
    "profit",
  ];
  const rows = result.channels.map((row) =>
    [
      plan.name,
      plan.scenario,
      row.name,
      row.enabled ? "yes" : "no",
      row.spend,
      row.impressions,
      row.clicks,
      row.conversions,
      row.revenue,
      row.cpa,
      row.roas,
      row.profit,
    ]
      .map(csvCell)
      .join(","),
  );
  const total = [
    plan.name,
    plan.scenario,
    "TOTAL",
    "yes",
    result.totals.spend,
    result.totals.impressions,
    result.totals.clicks,
    result.totals.conversions,
    result.totals.revenue,
    result.totals.cpa,
    result.totals.roas,
    result.totals.profit,
  ]
    .map(csvCell)
    .join(",");

  return [header.join(","), ...rows, total].join("\n");
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
