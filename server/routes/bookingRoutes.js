const express = require('express');
const router = express.Router();
const { createBooking, getUserBookings, updateBookingStatus } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/my-bookings', getUserBookings);
router.post('/', createBooking);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;
