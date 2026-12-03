const Listing = require('../models/Listing');

/** GeoJSON-ish points + price for Mapbox heatmap / circle layers. */
const getHeatmapData = async (req, res, next) => {
  try {
    const listings = await Listing.find({
      isActive: true,
      'coordinates.lat': { $exists: true, $ne: null },
      'coordinates.lng': { $exists: true, $ne: null }
    })
      .select('title price currency location coordinates roomType')
      .lean();

    const features = listings.map((l) => ({
      type: 'Feature',
      properties: {
        id: String(l._id),
        title: l.title,
        price: l.price,
        currency: l.currency || 'INR',
        location: l.location,
        roomType: l.roomType
      },
      geometry: {
        type: 'Point',
        coordinates: [l.coordinates.lng, l.coordinates.lat]
      }
    }));

    return res.status(200).json({
      type: 'FeatureCollection',
      features
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHeatmapData };
