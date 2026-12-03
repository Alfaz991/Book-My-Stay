const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const { AppError } = require('../middleware/errorMiddleware');

/**
 * Normalizes a Date or date-string to UTC midnight (YYYY-MM-DD 00:00:00Z)
 * so night counts and past-date checks are unaffected by time-of-day offsets.
 */
const toDateOnly = (input) => {
  const str = String(input).slice(0, 10);
  const parsed = new Date(`${str}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
};

/**
 * Returns today's local calendar date normalized to UTC midnight.
 */
const getTodayDateOnly = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
};

/**
 * @desc    Create a new hotel booking
 * @route   POST /api/bookings
 * @access  Private
 */
const createBooking = async (req, res, next) => {
  let decrementedHotelId = null;
  let decrementedRooms = 0;

  try {
    const hotelId = req.body.hotel || req.body.hotelId;
    const { checkIn, checkOut, guests, rooms } = req.body;

    const numGuests = Number(guests);
    const numRooms = Number(rooms || 1);

    const checkInDate = toDateOnly(checkIn);
    const checkOutDate = toDateOnly(checkOut);

    if (!checkInDate || !checkOutDate) {
      return next(new AppError('Please provide valid check-in and check-out dates.', 400));
    }

    const today = getTodayDateOnly();
    if (checkInDate < today) {
      return next(new AppError('Check-in date cannot be in the past.', 400));
    }

    if (checkOutDate <= checkInDate) {
      return next(new AppError('Check-out date must be after the check-in date.', 400));
    }

    const nights = Math.round((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    if (nights < 1) {
      return next(new AppError('Minimum stay is 1 night.', 400));
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return next(new AppError('Hotel not found.', 404));
    }

    // Validate guest capacity across requested rooms
    const maxCapacity = hotel.maxGuests * numRooms;
    if (numGuests > maxCapacity) {
      return next(
        new AppError(
          `${numGuests} guests exceed the maximum capacity of ${maxCapacity} guests for ${numRooms} room(s).`,
          400
        )
      );
    }

    // Atomically check and reserve rooms to prevent overbooking
    const updatedHotel = await Hotel.findOneAndUpdate(
      { _id: hotel._id, availableRooms: { $gte: numRooms } },
      { $inc: { availableRooms: -numRooms } },
      { new: true }
    );

    if (!updatedHotel) {
      return next(
        new AppError(
          hotel.availableRooms === 0
            ? `Sorry, ${hotel.name} is currently sold out.`
            : `Only ${hotel.availableRooms} room(s) available at ${hotel.name}.`,
          400
        )
      );
    }

    decrementedHotelId = hotel._id;
    decrementedRooms = numRooms;

    // Server-side price calculation: nights * pricePerNight * rooms
    const totalPrice = nights * hotel.pricePerNight * numRooms;

    const booking = await Booking.create({
      user: req.user._id,
      hotel: hotel._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: numGuests,
      rooms: numRooms,
      totalPrice,
      status: 'confirmed',
    });

    await booking.populate('hotel');

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      booking,
    });
  } catch (error) {
    // Roll back room decrement if booking document creation failed
    if (decrementedHotelId && decrementedRooms > 0) {
      await Hotel.findByIdAndUpdate(decrementedHotelId, {
        $inc: { availableRooms: decrementedRooms },
      }).catch(() => {});
    }
    next(error);
  }
};

/**
 * @desc    Get all bookings for the logged-in user
 * @route   GET /api/bookings/my
 * @access  Private
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('hotel', 'name city address images pricePerNight roomType rating')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a booking and restore room availability
 * @route   PUT /api/bookings/:id/cancel
 * @access  Private
 */
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }

    // Only the booking owner or an admin can cancel it
    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to cancel this booking.', 403));
    }

    if (booking.status === 'cancelled') {
      return next(new AppError('This booking has already been cancelled.', 400));
    }

    booking.status = 'cancelled';
    await booking.save();

    // Restore rooms to the hotel inventory
    await Hotel.findByIdAndUpdate(booking.hotel, {
      $inc: { availableRooms: booking.rooms },
    });

    await booking.populate('hotel', 'name city address images pricePerNight roomType rating');

    res.status(200).json({
      success: true,
      message: 'Booking cancelled and room availability restored.',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings across all users
 * @route   GET /api/bookings
 * @access  Private / Admin
 */
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email phone')
      .populate('hotel', 'name city pricePerNight roomType images')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
};
