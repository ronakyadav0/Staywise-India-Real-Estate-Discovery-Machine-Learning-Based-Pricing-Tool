const Listing = require('../models/Listing');
const { buildListingQuery } = require('../utils/listingFilters');

/**
 * Score listings for recommendation: lower price / higher rating / more reviews preferred.
 * Also boosts matches for user preferences if provided.
 */
const scoreListing = (l, budget, preferences = {}) => {
  let score = 0;
  // Default target budget if none provided
  const targetBudget = Number(budget) || preferences.budgetMax || 8000;
  
  // 1. Price scoring (lower is better, up to targetBudget)
  if (l.price <= targetBudget) {
    score += 40;
    // Extra boost for being well under budget
    score += (1 - (l.price / targetBudget)) * 20;
  } else {
    // Penalty for being over budget
    score -= ((l.price - targetBudget) / targetBudget) * 30;
  }
  
  // 2. Location preference boost
  if (preferences.preferredLocations?.length) {
    const locMatch = preferences.preferredLocations.some(prefLoc => 
      l.location.toLowerCase().includes(prefLoc.toLowerCase()) ||
      l.neighbourhoodGroup?.toLowerCase().includes(prefLoc.toLowerCase())
    );
    if (locMatch) score += 25;
  }
  
  // 3. Room type preference boost
  if (preferences.preferredRoomTypes?.includes(l.roomType)) {
    score += 15;
  }
  
  // 4. Quality scoring (Rating and Reviews)
  score += (l.averageRating || 0) * 12;
  // Logarithmic scale for reviews so 1000 reviews isn't 10x better than 100
  score += Math.log10((l.numberOfReviews || 0) + 1) * 10;
  
  return score;
};

const getRecommendations = async ({
  user,
  budget,
  location,
  search,
  neighbourhoodGroup,
  roomType,
  minRating,
  limit = 10
}) => {
  const preferences = user?.preferences || {};
  const searchHistory = user?.searchHistory || [];

  // 1. Build the initial query
  // We use the provided location/search, or fall back to history/preferences ONLY if nothing provided
  const finalLocation = location || search;
  const historyLocation = !finalLocation && searchHistory.length > 0 ? searchHistory[0].query : undefined;
  const prefLocation = !finalLocation && !historyLocation ? preferences.preferredLocations?.[0] : undefined;

  const queryLoc = finalLocation || historyLocation || prefLocation;

  const base = buildListingQuery({
    location: queryLoc,
    search: queryLoc,
    neighbourhoodGroup,
    roomType: roomType || (finalLocation ? undefined : preferences.preferredRoomTypes?.[0]),
    minPrice: undefined,
    maxPrice: undefined
  });

  const parts = base.$and ? [...base.$and] : [base];
  
  // Minimum rating filter (hard filter if provided)
  if (typeof minRating === 'number' && !isNaN(minRating)) {
    parts.push({ averageRating: { $gte: minRating } });
  }

  // Budget filter (soft-ish filter: 50% buffer to allow "nearly matches")
  const finalBudget = Number(budget) || preferences.budgetMax;
  if (finalBudget && !isNaN(finalBudget)) {
    parts.push({ price: { $lte: finalBudget * 1.5 } });
  }

  const query = parts.length === 1 ? parts[0] : { $and: parts };

  // 2. Fetch listings
  let listings = await Listing.find(query).limit(100).lean();

  // 3. Fallback: If no listings found with strict filters, try relaxing budget and location
  if (listings.length === 0 && (finalBudget || queryLoc)) {
    const relaxedParts = [{ isActive: true }];
    if (typeof minRating === 'number' && !isNaN(minRating)) {
      relaxedParts.push({ averageRating: { $gte: Math.max(0, minRating - 1) } });
    }
    // No budget or location filter in fallback to ensure we return SOMETHING
    listings = await Listing.find({ $and: relaxedParts }).limit(50).lean();
  }

  // 4. Score and sort
  const sorted = listings
    .map((l) => ({ 
      ...l, 
      _score: scoreListing(l, finalBudget, preferences) 
    }))
    .sort((a, b) => b._score - a._score)
    .slice(0, limit);

  return sorted;
};

module.exports = {
  getRecommendations
};
