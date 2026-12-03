const { validationResult } = require('express-validator');
const { getRecommendations } = require('../services/recommendationService');

const getRecommendationsController = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(JSON.stringify({ errors: errors.array() })));
    }

    const { budget, location, roomType } = req.query;

    const listings = await getRecommendations({
      budget: budget ? Number(budget) : undefined,
      location,
      roomType
    });

    return res.status(200).json({
      count: listings.length,
      listings
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  getRecommendationsController
};




