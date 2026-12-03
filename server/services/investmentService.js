/**
 * Investment metrics for dashboards. Uses simplified hospitality assumptions
 * (occupancy, platform fee) — suitable for demo / planning, not tax advice.
 */

const DEFAULT_OCCUPANCY = 0.72;
const PLATFORM_FEE = 0.15; // aggregate host + guest fees approx.

const monthlyGrossIncome = (nightlyPrice, occupancy = DEFAULT_OCCUPANCY) => {
  return nightlyPrice * 30 * occupancy;
};

const monthlyNetIncome = (nightlyPrice, occupancy = DEFAULT_OCCUPANCY) => {
  const gross = monthlyGrossIncome(nightlyPrice, occupancy);
  return gross * (1 - PLATFORM_FEE);
};

/**
 * ROI % approximated as annual net / "investment basis".
 * Here investment basis = nightly price × 365 (placeholder when listing price is nightly rent).
 * For true ROI replace `investmentBasis` with purchase + renovation cost.
 */
const estimateRoiPercent = (nightlyPrice, investmentBasis, occupancy = DEFAULT_OCCUPANCY) => {
  const annualNet = monthlyNetIncome(nightlyPrice, occupancy) * 12;
  if (!investmentBasis || investmentBasis <= 0) return 0;
  return Number(((annualNet / investmentBasis) * 100).toFixed(2));
};

module.exports = {
  DEFAULT_OCCUPANCY,
  PLATFORM_FEE,
  monthlyGrossIncome,
  monthlyNetIncome,
  estimateRoiPercent
};
