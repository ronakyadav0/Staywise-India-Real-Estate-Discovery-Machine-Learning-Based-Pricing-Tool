const Listing = require('../models/Listing');

const getListings = async (req, res, next) => {
  try {
    const { location, minPrice, maxPrice, roomType } = req.query;

    const query = {};

    if (location) {
      query.location = location;
    }

    if (roomType) {
      query.roomType = roomType;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const listings = await Listing.find(query).lean();

    return res.status(200).json({
      count: listings.length,
      listings
    });
  } catch (error) {
    next(error);
  }
};

const getListingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id).lean();

    if (!listing) {
      res.status(404);
      return next(new Error('Listing not found'));
    }

    return res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getListings,
  getListingById
};