/** Rough USD→INR for older demo seed rows (per-night amounts under ~₹450 scale). */
const USD_INR_HINT = 83;

/**
 * Format nightly rate in ₹. Pass `currency` from API when present (`INR` = stored as rupees).
 */
export function formatNightPrice(value, currency) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  if (currency === 'INR') {
    return `₹${Math.round(n).toLocaleString('en-IN')}`;
  }
  if (currency === 'USD') {
    return `₹${Math.round(n * USD_INR_HINT).toLocaleString('en-IN')}`;
  }
  const inr = n < 450 ? Math.round(n * USD_INR_HINT) : Math.round(n);
  return `₹${inr.toLocaleString('en-IN')}`;
}

/**
 * Price AI output is always treated as INR/night (ML trained on India CSV + heuristic in ₹).
 * Do not apply USD→₹ scaling here — that caused wrong displays when ML returned ₹ thousands.
 */
export function formatPredictedNight(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function inrChartTick(v) {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}k`;
  return `₹${v}`;
}
