const Joi = require('joi');

const roomTypes = ['Entire home/apt', 'Private room', 'Shared room', 'Hotel room'];

const coordinatesSchema = Joi.object({
  lat: Joi.number().min(-90).max(90),
  lng: Joi.number().min(-180).max(180)
});

const createListingSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  description: Joi.string().allow('').max(5000),
  location: Joi.string().min(1).max(200).required(),
  neighbourhoodGroup: Joi.string().allow('').max(100),
  price: Joi.number().min(0).required(),
  currency: Joi.string().valid('INR', 'USD'),
  roomType: Joi.string().valid(...roomTypes).required(),
  numberOfReviews: Joi.number().integer().min(0),
  averageRating: Joi.number().min(0).max(5),
  availability: Joi.number().integer().min(0).max(365),
  images: Joi.array().items(Joi.string().max(2000)).max(20),
  coordinates: coordinatesSchema.optional(),
  isActive: Joi.boolean()
});

const updateListingSchema = Joi.object({
  title: Joi.string().min(1).max(200),
  description: Joi.string().allow('').max(5000),
  location: Joi.string().min(1).max(200),
  neighbourhoodGroup: Joi.string().allow('').max(100),
  price: Joi.number().min(0),
  currency: Joi.string().valid('INR', 'USD'),
  roomType: Joi.string().valid(...roomTypes),
  numberOfReviews: Joi.number().integer().min(0),
  averageRating: Joi.number().min(0).max(5),
  availability: Joi.number().integer().min(0).max(365),
  images: Joi.array().items(Joi.string().max(2000)).max(20),
  coordinates: coordinatesSchema.optional(),
  isActive: Joi.boolean()
}).min(1);

module.exports = {
  createListingSchema,
  updateListingSchema
};
