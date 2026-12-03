const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true
    },
    numberOfPeople: {
      type: Number,
      required: true,
      min: 1
    },
    numberOfRooms: {
      type: Number,
      default: 1,
      min: 1
    },
    selectedRoomNumbers: {
      type: [String],
      default: []
    },
    checkIn: {
      type: Date,
      required: true
    },
    checkOut: {
      type: Date,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    },
    razorpayOrderId: {
      type: String
    },
    razorpayPaymentId: {
      type: String
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'captured', 'failed'],
      default: 'pending'
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
