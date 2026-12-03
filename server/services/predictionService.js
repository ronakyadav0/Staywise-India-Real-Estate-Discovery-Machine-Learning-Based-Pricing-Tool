const predictPrice = ({ location, roomType, numberOfReviews, availability }) => {
  // Base price in INR for a standard listing
  let basePrice = 2500;

  // Multipliers for different Indian cities/neighborhoods
  const locationFactor = {
    'Mumbai': 1.8,
    'Bandra': 2.2,
    'South Mumbai': 2.5,
    'Delhi': 1.6,
    'Connaught Place': 2.0,
    'Bengaluru': 1.5,
    'Indiranagar': 1.8,
    'Hyderabad': 1.4,
    'Chennai': 1.3,
    'Goa': 1.7,
    'Jaipur': 1.2,
    'default': 1.0
  };

  const roomTypeFactor = {
    'Entire home/apt': 1.8,
    'Private room': 1.0,
    'Shared room': 0.5,
    'Hotel room': 2.2
  };

  // Find the best matching location key
  let locKey = 'default';
  for (const key in locationFactor) {
    if (location && location.toLowerCase().includes(key.toLowerCase())) {
      locKey = key;
      break;
    }
  }
  
  basePrice *= locationFactor[locKey];

  const rtFactor = roomTypeFactor[roomType] || 1.0;
  basePrice *= rtFactor;

  // Premium for well-reviewed places
  basePrice += Math.min(numberOfReviews, 500) * 5;

  // Availability adjustment (higher availability might mean slightly lower price to fill days)
  const availabilityPenalty = (availability / 365) * 200;
  basePrice -= availabilityPenalty;

  // Seasonal/Market demand variation (simulated with random factor for "realism")
  const marketVariation = 0.95 + Math.random() * 0.1;
  basePrice *= marketVariation;

  // Ensure price is within realistic bounds for India
  const predictedPrice = Math.max(800, basePrice);

  return Math.round(predictedPrice);
};

module.exports = {
  predictPrice
};