import { jsPDF } from "jspdf";
import { formatMoney, formatNumber, formatRatio } from "@/lib/format";
import type { Plan, PlanResult, ScenarioBundle } from "@/lib/types";

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

function slugName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
  return slug || "plan";
}

export function planPdfFilename(plan: Plan): string {
  return `${slugName(plan.name)}-report.pdf`;
}

function scenarioLabel(scenario: Plan["scenario"]): string {
  if (scenario === "low") {
    return "Low";
  }
  if (scenario === "high") {
    return "High";
  }
  return "Expected";
}

function objectiveLabel(objective: Plan["objective"]): string {
  if (objective === "conversions") {
    return "Conversions";
  }
  if (objective === "revenue") {
    return "Revenue";
  }
  return "Profit";
}

function clip(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, Math.max(0, max - 1))}…`;
}

class PdfWriter {
  readonly doc: jsPDF;
  y = MARGIN;

  constructor() {
    this.doc = new jsPDF({ unit: "mm", format: "a4" });
  }

  ensure(space: number): void {
    if (this.y + space <= PAGE_H - MARGIN) {
      return;
    }
    this.doc.addPage();
    this.y = MARGIN;
  }

  rule(): void {
    this.doc.setDrawColor(227, 232, 240);
    this.doc.setLineWidth(0.3);
    this.doc.line(MARGIN, this.y, PAGE_W - MARGIN, this.y);
    this.y += 4;
  }

  heading(text: string): void {
    this.ensure(12);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(13);
    this.doc.setTextColor(28, 36, 51);
    this.doc.text(text, MARGIN, this.y);
    this.y += 6;
  }

  body(text: string): void {
    this.ensure(8);
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(28, 36, 51);
    const lines = this.doc.splitTextToSize(text, CONTENT_W) as string[];
    for (const line of lines) {
      this.ensure(5);
      this.doc.text(line, MARGIN, this.y);
      this.y += 5;
    }
  }

  table(headers: string[], rows: string[][], widths: number[]): void {
    const drawRow = (cells: string[], header: boolean, strong = false) => {
      this.ensure(8);
      this.doc.setFont("helvetica", header || strong ? "bold" : "normal");
      this.doc.setFontSize(header ? 8.5 : 9);
      this.doc.setTextColor(header ? 106 : 28, header ? 117 : 36, header ? 136 : 51);
      let x = MARGIN;
      cells.forEach((cell, index) => {
        const width = widths[index] ?? 20;
        const alignRight = index > 0;
        this.doc.text(clip(cell, Math.floor(width / 1.7)), alignRight ? x + width : x, this.y, {
          align: alignRight ? "right" : "left",
        });
        x += width;
      });
      this.y += 5.2;
      if (header) {
        this.doc.setDrawColor(91, 141, 239);
        this.doc.setLineWidth(0.35);
        this.doc.line(MARGIN, this.y - 3.4, PAGE_W - MARGIN, this.y - 3.4);
      }
    };

    drawRow(headers, true);
    for (const row of rows) {
      drawRow(row, false, row[0] === "Total");
    }
    this.y += 2;
  }
}

export function buildPlanPdf(
  plan: Plan,
  result: PlanResult,
  scenarios: ScenarioBundle,
): Uint8Array {
  const writer = new PdfWriter();
  const { doc } = writer;
  const printed = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  doc.setFillColor(91, 141, 239);
  doc.rect(0, 0, PAGE_W, 22, "F");
  doc.setFillColor(232, 240, 254);
  doc.rect(0, 22, PAGE_W, 2.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("Campaign Budget Planner", MARGIN, 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Saved ${printed}`, PAGE_W - MARGIN, 12, { align: "right" });
  writer.y = 32;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(28, 36, 51);
  doc.text(clip(plan.name || "Untitled plan", 42), MARGIN, writer.y);
  writer.y += 8;

  writer.body(
    `Budget ${formatMoney(plan.budget)}  ·  Scenario ${scenarioLabel(plan.scenario)}  ·  Objective ${objectiveLabel(plan.objective)}`,
  );
  writer.body(
    "Scenario model only. Low and high figures come from the built-in multipliers, not from a forecast.",
  );
  writer.y += 1;
  writer.rule();

  writer.heading("Plan totals");
  writer.table(
    ["Spend", "Revenue", "Profit", "ROAS", "CPA", "Conv.", "Unspent"],
    [
      [
        formatMoney(result.totals.spend),
        formatMoney(result.totals.revenue),
        formatMoney(result.totals.profit),
        formatRatio(result.totals.roas),
        formatMoney(result.totals.cpa, 2),
        formatNumber(result.totals.conversions, 1),
        formatMoney(result.totals.unspent),
      ],
    ],
    [26, 28, 26, 22, 24, 24, 28],
  );

  writer.heading("Channel results");
  writer.table(
    ["Channel", "Spend", "Clicks", "Conv.", "Revenue", "CPA", "ROAS", "Profit"],
    [
      ...result.channels.map((row) => [
        row.enabled ? row.name : `${row.name} (off)`,
        formatMoney(row.spend),
        formatNumber(row.clicks, 0),
        formatNumber(row.conversions, 1),
        formatMoney(row.revenue),
        formatMoney(row.cpa, 2),
        formatRatio(row.roas),
        formatMoney(row.profit),
      ]),
      [
        "Total",
        formatMoney(result.totals.spend),
        formatNumber(result.totals.clicks, 0),
        formatNumber(result.totals.conversions, 1),
        formatMoney(result.totals.revenue),
        formatMoney(result.totals.cpa, 2),
        formatRatio(result.totals.roas),
        formatMoney(result.totals.profit),
      ],
    ],
    [40, 22, 20, 18, 24, 20, 16, 18],
  );

  writer.heading("Low / expected / high");
  writer.table(
    ["Scenario", "Conversions", "Revenue", "Profit", "ROAS"],
    [
      [
        "Low",
        formatNumber(scenarios.low.totals.conversions, 1),
        formatMoney(scenarios.low.totals.revenue),
        formatMoney(scenarios.low.totals.profit),
        formatRatio(scenarios.low.totals.roas),
      ],
      [
        "Expected",
        formatNumber(scenarios.expected.totals.conversions, 1),
        formatMoney(scenarios.expected.totals.revenue),
        formatMoney(scenarios.expected.totals.profit),
        formatRatio(scenarios.expected.totals.roas),
      ],
      [
        "High",
        formatNumber(scenarios.high.totals.conversions, 1),
        formatMoney(scenarios.high.totals.revenue),
        formatMoney(scenarios.high.totals.profit),
        formatRatio(scenarios.high.totals.roas),
      ],
    ],
    [36, 36, 36, 36, 34],
  );

  writer.heading("Channel assumptions");
  writer.table(
    ["Channel", "Model", "Cost", "CVR", "Value", "k", "Min", "Max"],
    plan.channels.map((channel) => [
      channel.name,
      channel.costModel.toUpperCase(),
      channel.costModel === "cpm"
        ? formatMoney(channel.cpm, 2)
        : formatMoney(channel.cpc, 2),
      formatNumber(channel.conversionRate, 3),
      formatMoney(channel.valuePerConversion),
      formatMoney(channel.saturationScale),
      formatMoney(channel.minSpend),
      formatMoney(channel.maxSpend),
    ]),
    [40, 18, 22, 20, 22, 20, 18, 18],
  );

  writer.rule();
  writer.body(
    "Use this sheet to compare allocations. Do not treat the output as a guaranteed result, a media benchmark, or financial advice.",
  );

  return new Uint8Array(doc.output("arraybuffer"));
}

export function downloadPlanPdf(
  plan: Plan,
  result: PlanResult,
  scenarios: ScenarioBundle,
): void {
  const bytes = buildPlanPdf(plan, result, scenarios);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = planPdfFilename(plan);
  link.click();
  URL.revokeObjectURL(url);
}
