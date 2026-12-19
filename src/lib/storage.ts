import { parsePlanData, parseSavedPlans } from "@/lib/schema";
import type { Plan, SavedPlan } from "@/lib/types";

export const PLAN_STORAGE_KEY = "cbp.currentPlan";
export const SAVED_STORAGE_KEY = "cbp.savedPlans";

function readRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadStoredPlan(): Plan | null {
  const parsed = parsePlanData(readRaw(PLAN_STORAGE_KEY));
  return parsed.ok ? parsed.value : null;
}

export function saveStoredPlan(plan: Plan): boolean {
  const parsed = parsePlanData(plan);
  if (!parsed.ok) {
    return false;
  }
  return writeRaw(PLAN_STORAGE_KEY, parsed.value);
}

export function loadSavedPlans(): SavedPlan[] {
  const parsed = parseSavedPlans(readRaw(SAVED_STORAGE_KEY));
  return parsed.ok ? parsed.value : [];
}

export function saveSavedPlans(plans: SavedPlan[]): boolean {
  const parsed = parseSavedPlans(plans);
  if (!parsed.ok) {
    return false;
  }
  return writeRaw(SAVED_STORAGE_KEY, parsed.value);
}
