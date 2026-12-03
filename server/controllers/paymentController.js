const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Listing = require('../models/Listing');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res, next) => {
  try {
    const { listingId, numberOfPeople, numberOfRooms, checkIn, checkOut, selectedRoomNumbers } = req.body;
    const userId = req.user._id;

    const rooms = Number(numberOfRooms) || 1;
    const listing = await Listing.findById(listingId);
    
    if (!listing) {
      res.status(404);
      return next(new Error('Listing not found'));
    }

    // Validation: if room numbers are provided, they must match the count
    if (selectedRoomNumbers && selectedRoomNumbers.length !== rooms) {
      res.status(400);
      return next(new Error(`Please select exactly ${rooms} room number(s)`));
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    
    if (nights <= 0) {
      res.status(400);
      return next(new Error('Check-out date must be after check-in date'));
    }

    const amount = nights * listing.price * rooms;
    
    // Create Razorpay Order
    const options = {
      amount: amount * 100, // amount in the smallest currency unit (paise for INR)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    // Create a pending booking in our DB
    const booking = await Booking.create({
      user: userId,
      listing: listingId,
      numberOfPeople,
      numberOfRooms: rooms,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice: amount,
      razorpayOrderId: order.id,
      selectedRoomNumbers: selectedRoomNumbers || [],
      status: 'pending',
      paymentStatus: 'pending'
    });

    res.status(201).json({
      order,
      bookingId: booking._id
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment verified
      await Booking.findByIdAndUpdate(bookingId, {
        razorpayPaymentId: razorpay_payment_id,
        paymentStatus: 'captured',
        status: 'confirmed'
      });
      return res.status(200).json({ message: "Payment verified successfully" });
    } else {
      await Booking.findByIdAndUpdate(bookingId, {
        paymentStatus: 'failed'
      });
      return res.status(400).json({ message: "Invalid signature sent!" });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment
};
