const Joi = require('joi');

const roomTypes = ['Entire home/apt', 'Private room', 'Shared room', 'Hotel room'];

const recommendQuerySchema = Joi.object({
  budget: Joi.number().min(0),
  location: Joi.string().max(200),
  search: Joi.string().max(200),
  neighbourhoodGroup: Joi.string().max(100),
  roomType: Joi.string().valid(...roomTypes),
  minRating: Joi.number().min(0).max(5),
  limit: Joi.number().integer().min(1).max(50)
});

module.exports = { recommendQuerySchema };
