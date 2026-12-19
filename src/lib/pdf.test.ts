import { describe, expect, it } from "vitest";
import { makePlan } from "@/lib/engine/fixtures";
import { evaluatePlan } from "@/lib/engine/metrics";
import { applyScenario, evaluateScenarios } from "@/lib/engine/scenario";
import { buildPlanPdf, planPdfFilename } from "@/lib/pdf";

describe("plan PDF", () => {
  it("names the file from the plan title", () => {
    expect(planPdfFilename(makePlan({ name: "Harbor Q1" }))).toBe(
      "harbor-q1-report.pdf",
    );
    expect(planPdfFilename(makePlan({ name: "   " }))).toBe("plan-report.pdf");
  });

  it("writes a PDF document for the current results", () => {
    const plan = makePlan();
    const result = evaluatePlan(applyScenario(plan, plan.scenario));
    const bytes = buildPlanPdf(plan, result, evaluateScenarios(plan));
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
    expect(bytes.byteLength).toBeGreaterThan(800);
  });
});
