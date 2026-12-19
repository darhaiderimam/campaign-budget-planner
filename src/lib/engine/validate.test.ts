import { describe, expect, it } from "vitest";
import { makeChannel, makePlan } from "@/lib/engine/fixtures";
import { parseChannel, parsePlan, validateChannel } from "@/lib/engine/validate";

describe("validate", () => {
  it("accepts a well-formed channel", () => {
    expect(validateChannel(makeChannel())).toEqual([]);
    expect(parseChannel(makeChannel()).ok).toBe(true);
  });

  it("returns clear messages for NaN, zero costs and inverted min/max", () => {
    const errors = validateChannel(
      makeChannel({
        cpc: Number.NaN,
        conversionRate: 1.4,
        saturationScale: 0,
        minSpend: 500,
        maxSpend: 100,
      }),
    );
    expect(errors.some((error) => error.includes("CPC"))).toBe(true);
    expect(errors.some((error) => error.includes("conversion rate"))).toBe(true);
    expect(errors.some((error) => error.includes("saturation scale"))).toBe(true);
    expect(errors.some((error) => error.includes("max spend"))).toBe(true);
  });

  it("rejects plans with no enabled channels or duplicate ids", () => {
    const disabled = parsePlan(
      makePlan({
        channels: [makeChannel({ enabled: false })],
      }),
    );
    expect(disabled.ok).toBe(false);

    const dup = parsePlan(
      makePlan({
        channels: [makeChannel(), makeChannel({ name: "Copy" })],
      }),
    );
    expect(dup.ok).toBe(false);
  });
});
