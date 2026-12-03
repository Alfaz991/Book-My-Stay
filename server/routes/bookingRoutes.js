const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
} = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const bookingValidation = [
  body().custom((_, { req }) => {
    if (!req.body.hotel && !req.body.hotelId) {
      throw new Error('Hotel ID is required');
    }
    return true;
  }),
  body('checkIn').notEmpty().withMessage('Check-in date is required'),
  body('checkOut').notEmpty().withMessage('Check-out date is required'),
  body('guests')
    .notEmpty()
    .withMessage('Number of guests is required')
    .isInt({ min: 1 })
    .withMessage('At least 1 guest is required'),
  body('rooms')
    .optional()
    .isInt({ min: 1 })
    .withMessage('At least 1 room is required'),
];

// All booking routes require authentication
router.use(protect);

router.post('/', bookingValidation, validateRequest, createBooking);
router.get('/my', getMyBookings);
router.put('/:id/cancel', cancelBooking);
router.get('/', adminOnly, getAllBookings);

module.exports = router;
