import { describe, expect, it } from "vitest";
import { defaultPlan } from "@/lib/presets";
import { decodePlan, encodePlan, planFromSearch } from "@/lib/share";
import { parsePlanData } from "@/lib/schema";

describe("share", () => {
  it("round-trips a plan through the compact URL encoding", () => {
    const plan = defaultPlan();
    const encoded = encodePlan(plan);
    const decoded = decodePlan(encoded);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.value).toEqual(plan);
    }
    const fromSearch = planFromSearch(`?p=${encoded}`);
    expect(fromSearch?.ok).toBe(true);
  });

  it("rejects malformed share data and invalid plan payloads", () => {
    expect(decodePlan("").ok).toBe(false);
    expect(decodePlan("not-a-valid-payload").ok).toBe(false);
    expect(parsePlanData({ version: 1, name: "x" }).ok).toBe(false);
    expect(parsePlanData(null).ok).toBe(false);
  });
});
