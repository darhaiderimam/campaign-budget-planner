export function isFiniteNumber(value: number): boolean {
  return typeof value === "number" && Number.isFinite(value);
}

export function safeDiv(numerator: number, denominator: number): number | null {
  if (!isFiniteNumber(numerator) || !isFiniteNumber(denominator)) {
    return null;
  }
  if (denominator === 0) {
    return null;
  }
  const quotient = numerator / denominator;
  return Number.isFinite(quotient) ? quotient : null;
}

export function requireFinite(value: number, label: string): number {
  if (!isFiniteNumber(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return value;
}

export function clampNonNegative(value: number): number {
  if (!isFiniteNumber(value) || value < 0) {
    return 0;
  }
  return value;
}
