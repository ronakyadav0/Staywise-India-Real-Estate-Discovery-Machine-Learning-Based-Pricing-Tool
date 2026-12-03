const Listing = require('../models/Listing');
const {
  monthlyNetIncome,
  monthlyGrossIncome,
  estimateRoiPercent,
  DEFAULT_OCCUPANCY
} = require('../services/investmentService');

/** Aggregated investment insights + chart-friendly series for Recharts. */
const getDashboard = async (req, res, next) => {
  try {
    const listings = await Listing.find({ isActive: true }).lean();

    const byLocation = {};
    for (const l of listings) {
      const key = l.neighbourhoodGroup || l.location || 'Other';
      if (!byLocation[key]) {
        byLocation[key] = { sum: 0, count: 0 };
      }
      byLocation[key].sum += l.price;
      byLocation[key].count += 1;
    }

    const bestLocations = Object.entries(byLocation)
      .map(([name, v]) => ({
        name,
        avgPrice: Number((v.sum / v.count).toFixed(2)),
        listings: v.count
      }))
      .sort((a, b) => b.avgPrice - a.avgPrice)
      .slice(0, 8);

    const avgPriceAll =
      listings.length === 0
        ? 0
        : listings.reduce((s, l) => s + l.price, 0) / listings.length;

    const sample = listings[0];
    const nightly = sample ? sample.price : avgPriceAll || 100;
    const monthlyIncomeEstimate = Number(monthlyNetIncome(nightly, DEFAULT_OCCUPANCY).toFixed(2));
    const monthlyGross = Number(monthlyGrossIncome(nightly, DEFAULT_OCCUPANCY).toFixed(2));
    const investmentBasis = nightly * 365;
    const roiPercent = estimateRoiPercent(nightly, investmentBasis, DEFAULT_OCCUPANCY);

    const byRoomType = {};
    for (const l of listings) {
      if (!byRoomType[l.roomType]) byRoomType[l.roomType] = { total: 0, n: 0 };
      byRoomType[l.roomType].total += l.price;
      byRoomType[l.roomType].n += 1;
    }

    const roomTypeChart = Object.entries(byRoomType).map(([name, v]) => ({
      name,
      avgPrice: Number((v.total / v.n).toFixed(2))
    }));

    const byCategory = {};
    for (const l of listings) {
      const cat = l.roomCategory || 'separate';
      if (!byCategory[cat]) byCategory[cat] = { total: 0, n: 0 };
      byCategory[cat].total += l.price;
      byCategory[cat].n += 1;
    }

    const categoryChart = Object.entries(byCategory).map(([name, v]) => ({
      name,
      avgPrice: Number((v.total / v.n).toFixed(2))
    }));

    const priceBuckets = [
      { name: '₹0–1k', count: 0 },
      { name: '₹1k–3k', count: 0 },
      { name: '₹3k–6k', count: 0 },
      { name: '₹6k+', count: 0 }
    ];
    for (const l of listings) {
      if (l.price < 1000) priceBuckets[0].count += 1;
      else if (l.price < 3000) priceBuckets[1].count += 1;
      else if (l.price < 6000) priceBuckets[2].count += 1;
      else priceBuckets[3].count += 1;
    }

    return res.status(200).json({
      summary: {
        totalListings: listings.length,
        avgPrice: Number(avgPriceAll.toFixed(2)),
        monthlyIncomeEstimate,
        monthlyGrossIncome: monthlyGross,
        roiPercentAssumption: roiPercent,
        occupancyAssumption: DEFAULT_OCCUPANCY,
        note:
          'India-focused dashboard (₹). ROI uses nightly rate × 365 as a placeholder basis; replace with purchase + capex for real deals.'
      },
      bestLocations,
      charts: {
        roomTypeAvgPrice: roomTypeChart,
        categoryAvgPrice: categoryChart,
        priceDistribution: priceBuckets
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
