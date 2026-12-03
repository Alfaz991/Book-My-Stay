const mongoose = require('mongoose');

/**
 * Hotel Schema
 * Represents a hotel/property available for booking on Book My Stay.
 */
const hotelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Hotel name is required'],
    trim: true,
    maxlength: [120, 'Hotel name cannot exceed 120 characters'],
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true,
    index: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  images: {
    type: [String],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'Please provide at least one image URL',
    },
  },
  pricePerNight: {
    type: Number,
    required: [true, 'Price per night is required'],
    min: [0, 'Price per night cannot be negative'],
  },
  rating: {
    type: Number,
    default: 4.5,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot exceed 5'],
  },
  amenities: {
    type: [String],
    default: [],
  },
  roomType: {
    type: String,
    required: [true, 'Room type is required'],
    trim: true,
  },
  maxGuests: {
    type: Number,
    required: [true, 'Maximum guests per room is required'],
    min: [1, 'Maximum guests must be at least 1'],
  },
  availableRooms: {
    type: Number,
    required: [true, 'Available rooms count is required'],
    min: [0, 'Available rooms cannot be negative'],
  },
  featured: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Hotel', hotelSchema);
