import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaBed,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaStar,
  FaUsers,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { bookingAPI, hotelAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

const formatDateInput = (date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export default function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const todayStr = formatDateInput(today);
  const [checkIn, setCheckIn] = useState(todayStr);
  const [checkOut, setCheckOut] = useState(formatDateInput(tomorrow));
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    const loadHotel = async () => {
      setLoading(true);
      try {
        const { data } = await hotelAPI.getById(id);
        setHotel(data.hotel);
        setActiveImage(0);
        if (data.hotel?.maxGuests) {
          setGuests((prev) => Math.min(prev, data.hotel.maxGuests));
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Hotel not found.');
      } finally {
        setLoading(false);
      }
    };
    loadHotel();
  }, [id]);

  // Calculate number of nights and total price dynamically
  const { nights, dateError, totalPrice } = useMemo(() => {
    if (!hotel || !checkIn || !checkOut) {
      return { nights: 0, dateError: 'Please choose check-in and check-out dates.', totalPrice: 0 };
    }
    if (checkIn < todayStr) {
      return { nights: 0, dateError: 'Check-in date cannot be in the past.', totalPrice: 0 };
    }
    const start = new Date(`${checkIn}T00:00:00Z`);
    const end = new Date(`${checkOut}T00:00:00Z`);
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));

    if (diffDays < 1) {
      return { nights: 0, dateError: 'Check-out must be at least 1 day after check-in.', totalPrice: 0 };
    }

    return {
      nights: diffDays,
      dateError: '',
      totalPrice: diffDays * hotel.pricePerNight * rooms,
    };
  }, [hotel, checkIn, checkOut, rooms, todayStr]);

  const handleBookNow = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast('Please sign in to complete your booking.', { icon: '🔒' });
      navigate('/login', { state: { from: location } });
      return;
    }

    if (dateError) {
      toast.error(dateError);
      return;
    }

    if (hotel.availableRooms < rooms) {
      toast.error(`Only ${hotel.availableRooms} room(s) available.`);
      return;
    }

    const maxAllowedGuests = hotel.maxGuests * rooms;
    if (guests > maxAllowedGuests) {
      toast.error(`Maximum ${maxAllowedGuests} guests allowed for ${rooms} room(s).`);
      return;
    }

    setSubmitting(true);
    try {
      await bookingAPI.create({
        hotel: hotel._id,
        checkIn,
        checkOut,
        guests: Number(guests),
        rooms: Number(rooms),
      });
      toast.success('Booking confirmed! Redirecting to My Bookings...');
      navigate('/my-bookings');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading hotel details..." />;
  }

  if (!hotel) {
    return (
      <div className="container" style={{ padding: '64px 20px' }}>
        <div className="empty-state">
          <h3>Hotel Not Found</h3>
          <p>The property you are looking for does not exist or has been removed.</p>
          <Link to="/hotels" className="btn btn-primary">
            Back to Hotels
          </Link>
        </div>
      </div>
    );
  }

  const gallery = hotel.images?.length ? hotel.images : [FALLBACK_IMAGE];

  return (
    <div className="container">
      <div style={{ paddingTop: '24px' }}>
        <Link to="/hotels" className="btn btn-outline btn-sm">
          <FaArrowLeft /> Back to Hotels
        </Link>
      </div>

      <div className="details-layout">
        {/* Left Column: Gallery + Info */}
        <div>
          <div className="gallery-main">
            <img
              src={gallery[activeImage] || FALLBACK_IMAGE}
              alt={`${hotel.name} view ${activeImage + 1}`}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          {gallery.length > 1 && (
            <div className="gallery-thumbs">
              {gallery.map((imgUrl, index) => (
                <button
                  key={`${imgUrl}-${index}`}
                  type="button"
                  className={`gallery-thumb ${index === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View photo ${index + 1}`}
                >
                  <img
                    src={imgUrl}
                    alt={`${hotel.name} thumbnail ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}

          <div className="details-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '6px' }}>
                  {hotel.name}
                </h1>
                <p style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.94rem' }}>
                  <FaMapMarkerAlt style={{ color: '#0d9488' }} /> {hotel.address}, {hotel.city}
                </p>
              </div>
              <span className="badge-rating" style={{ position: 'static', fontSize: '0.92rem', padding: '6px 14px' }}>
                <FaStar /> {Number(hotel.rating).toFixed(1)} / 5.0
              </span>
            </div>

            <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', margin: '18px 0', padding: '14px', background: '#f8fafc', borderRadius: '10px', fontSize: '0.9rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FaBed style={{ color: '#0f4c81' }} /> <strong>Room:</strong> {hotel.roomType}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FaUsers style={{ color: '#0f4c81' }} /> <strong>Max Guests/Room:</strong> {hotel.maxGuests}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: hotel.availableRooms > 0 ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                {hotel.availableRooms > 0
                  ? `${hotel.availableRooms} rooms available`
                  : 'Currently sold out'}
              </span>
            </div>

            <h2 style={{ fontSize: '1.15rem', marginBottom: '8px' }}>About This Property</h2>
            <p style={{ color: '#475569', marginBottom: '22px' }}>{hotel.description}</p>

            <h2 style={{ fontSize: '1.15rem', marginBottom: '12px' }}>Amenities & Facilities</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
              {(hotel.amenities || []).map((amenity) => (
                <div
                  key={amenity}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    fontSize: '0.9rem',
                  }}
                >
                  <FaCheckCircle style={{ color: '#0d9488' }} />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Booking Card */}
        <aside className="booking-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '18px', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0' }}>
            <div>
              <span style={{ fontSize: '1.65rem', fontWeight: 700, color: '#0f4c81' }}>
                ₹{Number(hotel.pricePerNight).toLocaleString('en-IN')}
              </span>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}> / night</span>
            </div>
            <span style={{ fontSize: '0.84rem', color: '#0d9488', fontWeight: 600 }}>
              {hotel.roomType}
            </span>
          </div>

          <form onSubmit={handleBookNow}>
            <div className="form-group">
              <label className="form-label" htmlFor="book-checkin">
                Check-In Date
              </label>
              <input
                id="book-checkin"
                type="date"
                className="form-control"
                min={todayStr}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="book-checkout">
                Check-Out Date
              </label>
              <input
                id="book-checkout"
                type="date"
                className="form-control"
                min={checkIn || todayStr}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="book-rooms">
                  Rooms
                </label>
                <input
                  id="book-rooms"
                  type="number"
                  min={1}
                  max={Math.max(1, hotel.availableRooms)}
                  className="form-control"
                  value={rooms}
                  onChange={(e) => setRooms(Math.max(1, Number(e.target.value)))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="book-guests">
                  Guests
                </label>
                <input
                  id="book-guests"
                  type="number"
                  min={1}
                  max={hotel.maxGuests * rooms}
                  className="form-control"
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
                />
              </div>
            </div>

            {dateError && (
              <span className="field-error" style={{ marginBottom: '10px' }}>
                {dateError}
              </span>
            )}

            <div className="price-summary">
              <div className="price-row">
                <span>
                  ₹{Number(hotel.pricePerNight).toLocaleString('en-IN')} × {nights}{' '}
                  {nights === 1 ? 'night' : 'nights'} × {rooms}{' '}
                  {rooms === 1 ? 'room' : 'rooms'}
                </span>
                <span>₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="price-row">
                <span>Taxes & Service Fees</span>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>Included</span>
              </div>
              <div className="price-total">
                <span>Total Amount</span>
                <span>₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={submitting || hotel.availableRooms === 0 || Boolean(dateError)}
            >
              {hotel.availableRooms === 0
                ? 'Sold Out'
                : submitting
                  ? 'Confirming Booking...'
                  : isAuthenticated
                    ? 'Book Now'
                    : 'Sign In to Book'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
