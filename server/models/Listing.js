const mongoose = require('mongoose');

/**
 * Property listing — CRUD via REST. `host` ties ownership for update/delete rules.
 */
const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    /** City / metro or region label — used for dashboards and ML (e.g. Mumbai, Bengaluru) */
    neighbourhoodGroup: {
      type: String,
      default: '',
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive']
    },
    /** Stored amount is in this currency (India dataset uses INR). */
    currency: {
      type: String,
      enum: ['INR', 'USD'],
      default: 'INR'
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: ['Entire home/apt', 'Private room', 'Shared room', 'Hotel room']
    },
    roomCategory: {
      type: String,
      enum: ['separate', 'combined'],
      default: 'separate'
    },
    maxOccupancy: {
      type: Number,
      default: 1,
      min: [1, 'Occupancy must be at least 1']
    },
    isShared: {
      type: Boolean,
      default: false
    },
    amenities: {
      type: [String],
      default: []
    },
    roomNumbers: {
      type: [String],
      default: []
    },
    numberOfReviews: {
      type: Number,
      default: 0,
      min: [0, 'Number of reviews cannot be negative']
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5']
    },
    availability: {
      type: Number,
      default: 0,
      min: [0, 'Availability cannot be negative'],
      max: [365, 'Availability cannot exceed 365 days']
    },
    images: {
      type: [String],
      default: []
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

listingSchema.index({ location: 1, price: 1 });
listingSchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 });

const Listing = mongoose.model('Listing', listingSchema);

module.exports = Listing;
