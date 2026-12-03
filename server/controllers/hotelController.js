const Hotel = require('../models/Hotel');
const { AppError } = require('../middleware/errorMiddleware');

/**
 * Escapes special regex characters in user search input
 * so queries like city search remain safe and predictable.
 */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Pick only allowed hotel fields from request body.
 */
const pickHotelFields = (body) => ({
  name: body.name,
  city: body.city,
  address: body.address,
  description: body.description,
  images: Array.isArray(body.images)
    ? body.images.map((url) => String(url).trim()).filter(Boolean)
    : typeof body.images === 'string'
      ? body.images.split(',').map((url) => url.trim()).filter(Boolean)
      : [],
  pricePerNight: Number(body.pricePerNight),
  rating: body.rating !== undefined ? Number(body.rating) : 4.5,
  amenities: Array.isArray(body.amenities)
    ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
    : typeof body.amenities === 'string'
      ? body.amenities.split(',').map((a) => a.trim()).filter(Boolean)
      : [],
  roomType: body.roomType,
  maxGuests: Number(body.maxGuests),
  availableRooms: Number(body.availableRooms),
  featured: Boolean(body.featured),
});

/**
 * @desc    Fetch all hotels with optional filters & sorting
 * @route   GET /api/hotels
 * @access  Public
 */
const getHotels = async (req, res, next) => {
  try {
    const {
      city,
      minPrice,
      maxPrice,
      rating,
      amenities,
      guests,
      featured,
      sort,
    } = req.query;

    const filter = {};

    // Filter by city (case-insensitive partial match)
    if (city && city.trim()) {
      filter.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    // Filter by price range
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min)) {
        filter.pricePerNight = { ...filter.pricePerNight, $gte: min };
      }
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max)) {
        filter.pricePerNight = { ...filter.pricePerNight, $lte: max };
      }
    }

    // Filter by minimum rating
    if (rating !== undefined && rating !== '') {
      const minRating = Number(rating);
      if (!Number.isNaN(minRating)) {
        filter.rating = { $gte: minRating };
      }
    }

    // Filter by guest capacity per room
    if (guests !== undefined && guests !== '') {
      const minGuests = Number(guests);
      if (!Number.isNaN(minGuests) && minGuests > 0) {
        filter.maxGuests = { $gte: minGuests };
      }
    }

    // Filter by amenities (hotel must include all selected amenities, case-insensitive)
    if (amenities) {
      const amenityList = (Array.isArray(amenities) ? amenities : String(amenities).split(','))
        .map((item) => item.trim())
        .filter(Boolean);

      if (amenityList.length > 0) {
        filter.amenities = {
          $all: amenityList.map((item) => new RegExp(`^${escapeRegex(item)}$`, 'i')),
        };
      }
    }

    // Filter featured hotels if explicitly requested
    if (featured === 'true') {
      filter.featured = true;
    }

    // Build sort order
    let sortOption = { featured: -1, createdAt: -1 };
    if (sort === 'price_asc') {
      sortOption = { pricePerNight: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { pricePerNight: -1 };
    } else if (sort === 'rating_desc') {
      sortOption = { rating: -1, pricePerNight: 1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    }

    const hotels = await Hotel.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: hotels.length,
      hotels,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single hotel by ID
 * @route   GET /api/hotels/:id
 * @access  Public
 */
const getHotelById = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return next(new AppError('Hotel not found.', 404));
    }

    res.status(200).json({
      success: true,
      hotel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new hotel
 * @route   POST /api/hotels
 * @access  Private / Admin
 */
const createHotel = async (req, res, next) => {
  try {
    const hotelData = pickHotelFields(req.body);
    const hotel = await Hotel.create(hotelData);

    res.status(201).json({
      success: true,
      message: 'Hotel created successfully',
      hotel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing hotel
 * @route   PUT /api/hotels/:id
 * @access  Private / Admin
 */
const updateHotel = async (req, res, next) => {
  try {
    const existing = await Hotel.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Hotel not found.', 404));
    }

    const updates = pickHotelFields({
      ...existing.toObject(),
      ...req.body,
    });

    const hotel = await Hotel.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Hotel updated successfully',
      hotel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a hotel
 * @route   DELETE /api/hotels/:id
 * @access  Private / Admin
 */
const deleteHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);

    if (!hotel) {
      return next(new AppError('Hotel not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
};
