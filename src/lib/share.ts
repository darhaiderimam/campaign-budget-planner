import LZString from "lz-string";
import { parsePlanData } from "@/lib/schema";
import type { Plan, ValidationResult } from "@/lib/types";

export function encodePlan(plan: Plan): string {
  const parsed = parsePlanData(plan);
  if (!parsed.ok) {
    throw new Error(parsed.errors[0] ?? "Cannot encode an invalid plan.");
  }
  return LZString.compressToEncodedURIComponent(JSON.stringify(parsed.value));
}

export function decodePlan(encoded: string): ValidationResult<Plan> {
  if (!encoded.trim()) {
    return { ok: false, errors: ["Share link is empty."] };
  }
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) {
      return { ok: false, errors: ["Share link is corrupt or incomplete."] };
    }
    const data: unknown = JSON.parse(json);
    return parsePlanData(data);
  } catch {
    return { ok: false, errors: ["Share link could not be read."] };
  }
}

export function planFromSearch(search: string): ValidationResult<Plan> | null {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const encoded = params.get("p");
  if (!encoded) {
    return null;
  }
  return decodePlan(encoded);
}

export function shareUrl(origin: string, pathname: string, plan: Plan): string {
  const encoded = encodePlan(plan);
  return `${origin}${pathname}?p=${encoded}`;
}
