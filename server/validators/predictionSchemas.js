const Joi = require('joi');

const roomTypes = ['Entire home/apt', 'Private room', 'Shared room', 'Hotel room'];

/** Body for ML price prediction — matches Flask feature contract. */
const predictBodySchema = Joi.object({
  location: Joi.string().trim().min(1).max(200).required(),
  neighbourhoodGroup: Joi.string().trim().allow('', null).empty(null).default('').max(100),
  roomType: Joi.string().valid(...roomTypes).required(),
  numberOfReviews: Joi.number().integer().min(0).max(100000).default(0),
  availability: Joi.number().integer().min(0).max(365).default(0),
  latitude: Joi.number().min(-90).max(90).allow(null).optional(),
  longitude: Joi.number().min(-180).max(180).allow(null).optional()
});

module.exports = { predictBodySchema };
