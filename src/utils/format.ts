export const usd = (n: number | null | undefined): string =>
  n == null
    ? '—'
    : n.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 2,
      });

export const pct = (n: number | null | undefined, digits = 2): string =>
  n == null ? '—' : `${n.toFixed(digits)}%`;

export const num = (n: number | null | undefined, digits = 2): string =>
  n == null ? '—' : n.toFixed(digits);

/** Green → amber color for an SOI score, for subtle bar/badge tinting. */
export function soiColor(soi: number, max: number): string {
  if (soi <= 0) return '#94a3b8';
  const t = Math.max(0, Math.min(1, soi / (max || 1)));
  // interpolate amber (#f59e0b) → indigo/green (#4f46e5-ish). Use HSL sweep.
  const hue = 35 + t * (160 - 35); // amber(35) → green(160)
  return `hsl(${hue}, 70%, 45%)`;
}

export const TYPE_LABEL: Record<string, string> = {
  ETF: 'ETF',
  MUTUALFUND: 'Mutual Fund',
  EQUITY: 'Stock',
  INDEX: 'Index',
  OTHER: 'Other',
};
