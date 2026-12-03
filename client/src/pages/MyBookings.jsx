import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarCheck, FaHotel, FaMapMarkerAlt, FaTimesCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { bookingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await bookingAPI.getMyBookings();
      setBookings(data.bookings || []);
    } catch {
      toast.error('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await bookingAPI.cancel(cancelTarget._id);
      setBookings((prev) =>
        prev.map((item) => (item._id === cancelTarget._id ? data.booking : item))
      );
      toast.success('Booking cancelled and room availability restored.');
      setCancelTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>My Bookings</h1>
          <p>View your upcoming stays, booking receipts, or manage cancellations</p>
        </div>
      </section>

      <div className="container" style={{ padding: '36px 20px 64px' }}>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{bookings.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Confirmed Stays</div>
            <div className="stat-value" style={{ color: '#16a34a' }}>
              {confirmedCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cancelled</div>
            <div className="stat-value" style={{ color: '#dc2626' }}>
              {cancelledCount}
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading your reservations..." />
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FaHotel />
            </div>
            <h3>No Bookings Yet</h3>
            <p>You haven&apos;t reserved a room yet. Start exploring our handpicked stays!</p>
            <Link to="/hotels" className="btn btn-primary">
              Explore Hotels
            </Link>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => {
              const hotel = booking.hotel;
              const nights = Math.max(
                1,
                Math.round(
                  (new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24)
                )
              );

              return (
                <article key={booking._id} className="booking-card">
                  <img
                    className="booking-thumb"
                    src={hotel?.images?.[0] || FALLBACK_IMAGE}
                    alt={hotel?.name || 'Hotel'}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h3 style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                        {hotel ? (
                          <Link to={`/hotels/${hotel._id}`}>{hotel.name}</Link>
                        ) : (
                          'Property No Longer Available'
                        )}
                      </h3>
                      <span
                        className={`status-badge ${
                          booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'
                        }`}
                      >
                        {booking.status === 'confirmed' ? <FaCalendarCheck /> : <FaTimesCircle />}
                        {booking.status}
                      </span>
                    </div>

                    {hotel && (
                      <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaMapMarkerAlt style={{ color: '#0d9488' }} /> {hotel.city} • {hotel.roomType}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', fontSize: '0.88rem', color: '#334155' }}>
                      <span>
                        <strong>Check-in:</strong> {formatDate(booking.checkIn)}
                      </span>
                      <span>
                        <strong>Check-out:</strong> {formatDate(booking.checkOut)}
                      </span>
                      <span>
                        <strong>Stay:</strong> {nights} {nights === 1 ? 'night' : 'nights'}, {booking.rooms}{' '}
                        {booking.rooms === 1 ? 'room' : 'rooms'}, {booking.guests}{' '}
                        {booking.guests === 1 ? 'guest' : 'guests'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Total Paid</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f4c81' }}>
                        ₹{Number(booking.totalPrice).toLocaleString('en-IN')}
                      </div>
                    </div>

                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: '#dc2626', borderColor: '#fecaca' }}
                        onClick={() => setCancelTarget(booking)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Booking?"
        message={`Are you sure you want to cancel your reservation at ${
          cancelTarget?.hotel?.name || 'this hotel'
        }? Room availability will be released immediately.`}
        confirmText="Yes, Cancel Booking"
        confirmVariant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
