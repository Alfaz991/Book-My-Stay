const express = require('express');
const { body } = require('express-validator');
const {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
} = require('../controllers/hotelController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const hotelValidation = [
  body('name').trim().notEmpty().withMessage('Hotel name is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('images')
    .custom((value) => {
      if (Array.isArray(value) && value.length > 0) return true;
      if (typeof value === 'string' && value.trim().length > 0) return true;
      throw new Error('At least one hotel image URL is required');
    }),
  body('pricePerNight')
    .notEmpty()
    .withMessage('Price per night is required')
    .isFloat({ min: 0 })
    .withMessage('Price per night must be a positive number'),
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Rating must be between 0 and 5'),
  body('roomType').trim().notEmpty().withMessage('Room type is required'),
  body('maxGuests')
    .notEmpty()
    .withMessage('Max guests is required')
    .isInt({ min: 1 })
    .withMessage('Max guests must be at least 1'),
  body('availableRooms')
    .notEmpty()
    .withMessage('Available rooms is required')
    .isInt({ min: 0 })
    .withMessage('Available rooms cannot be negative'),
];

router.get('/', getHotels);
router.get('/:id', getHotelById);
router.post('/', protect, adminOnly, hotelValidation, validateRequest, createHotel);
router.put('/:id', protect, adminOnly, updateHotel);
router.delete('/:id', protect, adminOnly, deleteHotel);

module.exports = router;
