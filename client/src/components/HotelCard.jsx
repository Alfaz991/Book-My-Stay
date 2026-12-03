import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaStar, FaUsers } from 'react-icons/fa';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80';

export default function HotelCard({ hotel }) {
  const imageSrc = hotel.images?.[0] || FALLBACK_IMAGE;

  return (
    <article className="hotel-card">
      <div className="hotel-card-media">
        <img
          src={imageSrc}
          alt={hotel.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        {hotel.featured && <span className="badge-featured">Featured</span>}
        <span className="badge-rating">
          <FaStar /> {Number(hotel.rating).toFixed(1)}
        </span>
      </div>

      <div className="hotel-card-body">
        <div className="hotel-card-meta">
          <span className="hotel-card-location">
            <FaMapMarkerAlt /> {hotel.city}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#64748b' }}>
            <FaUsers /> Up to {hotel.maxGuests}
          </span>
        </div>

        <h3 className="hotel-card-title">{hotel.name}</h3>
        <p style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '10px' }}>
          {hotel.roomType} • {hotel.availableRooms > 0 ? `${hotel.availableRooms} rooms left` : 'Sold out'}
        </p>

        <div className="amenity-pills">
          {(hotel.amenities || []).slice(0, 4).map((amenity) => (
            <span key={amenity} className="amenity-pill">
              {amenity}
            </span>
          ))}
          {hotel.amenities?.length > 4 && (
            <span className="amenity-pill">+{hotel.amenities.length - 4} more</span>
          )}
        </div>

        <div className="hotel-card-footer">
          <div className="price-block">
            <span className="price-amount">₹{Number(hotel.pricePerNight).toLocaleString('en-IN')}</span>
            <span className="price-unit"> / night</span>
          </div>
          <Link to={`/hotels/${hotel._id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
