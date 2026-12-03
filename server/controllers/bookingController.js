const Booking = require('../models/Booking');
const Listing = require('../models/Listing');

const createBooking = async (req, res, next) => {
  try {
    const { listingId, numberOfPeople, numberOfRooms, checkIn, checkOut } = req.body;
    const userId = req.user._id;

    const rooms = Number(numberOfRooms) || 1;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      res.status(404);
      return next(new Error('Listing not found'));
    }

    // Validation: total people shouldn't exceed (occupancy per room * number of rooms)
    if (numberOfPeople > (listing.maxOccupancy * rooms)) {
      res.status(400);
      return next(new Error(`Max occupancy for ${rooms} room(s) is ${listing.maxOccupancy * rooms} people`));
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    
    if (nights <= 0) {
      res.status(400);
      return next(new Error('Check-out date must be after check-in date'));
    }

    const totalPrice = nights * listing.price * rooms;

    const booking = await Booking.create({
      user: userId,
      listing: listingId,
      numberOfPeople,
      numberOfRooms: rooms,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice,
      status: 'pending'
    });

    const populated = await Booking.findById(booking._id)
      .populate('user', 'name email')
      .populate('listing', 'title location price')
      .lean();

    return res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const bookings = await Booking.find({ user: userId })
      .populate('listing', 'title location price images')
      .sort('-createdAt')
      .lean();

    return res.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'confirmed', 'cancelled'

    const booking = await Booking.findById(id).populate('listing');
    if (!booking) {
      res.status(404);
      return next(new Error('Booking not found'));
    }

    // Only user who booked or listing host or admin can change status
    const isOwner = booking.user.toString() === req.user._id.toString();
    const isHost = booking.listing?.host && booking.listing.host.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isHost && !isAdmin) {
      res.status(403);
      return next(new Error('Not authorized to update booking status'));
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json(booking);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  updateBookingStatus
};
