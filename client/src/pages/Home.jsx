import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaHeadset,
  FaMapMarkerAlt,
  FaSearch,
  FaShieldAlt,
  FaStar,
  FaTags,
  FaUsers,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { hotelAPI } from '../services/api';
import HotelCard from '../components/HotelCard';
import HotelCardSkeleton from '../components/HotelCardSkeleton';

const POPULAR_DESTINATIONS = [
  {
    city: 'Goa',
    tagline: 'Sunlit beaches & coastal resorts',
    image:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Jaipur',
    tagline: 'Royal havelis & heritage forts',
    image:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Mumbai',
    tagline: 'Sea-facing luxury & vibrant nightlife',
    image:
      'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Manali',
    tagline: 'Snowy peaks & pinewood chalets',
    image:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
  },
];

const FEATURES = [
  {
    icon: <FaTags />,
    title: 'Best Price Guarantee',
    text: 'Transparent per-night pricing in INR with zero hidden platform charges.',
  },
  {
    icon: <FaCheckCircle />,
    title: 'Instant Confirmation',
    text: 'Real-time room inventory updates so your stay is confirmed immediately.',
  },
  {
    icon: <FaShieldAlt />,
    title: 'Verified Properties',
    text: 'Handpicked hotels across top Indian cities inspected for comfort and safety.',
  },
  {
    icon: <FaHeadset />,
    title: 'Flexible Cancellation',
    text: 'Plans changed? Cancel your booking easily in one click from your dashboard.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    city: 'Ahmedabad',
    quote:
      'Booked our anniversary weekend in Udaipur within two minutes. The live price calculator and instant confirmation made planning effortless!',
  },
  {
    name: 'Rohan Desai',
    city: 'Surat',
    quote:
      'Clean interface, genuine hotel photos, and super helpful filters. Found a great riverfront hotel in Surat for my business trip.',
  },
  {
    name: 'Ananya Nair',
    city: 'Kochi',
    quote:
      'Had to reschedule my Goa trip and cancelling from My Bookings took just a second. Definitely my go-to hotel booking app.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [featuredHotels, setFeaturedHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().split('T')[0];
  const [search, setSearch] = useState({
    city: '',
    checkIn: '',
    checkOut: '',
    guests: '2',
  });

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await hotelAPI.getAll({ featured: true });
        setFeaturedHotels((data.hotels || []).slice(0, 6));
      } catch {
        toast.error('Unable to load featured hotels right now.');
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (search.checkIn && search.checkOut && search.checkOut <= search.checkIn) {
      toast.error('Check-out date must be after check-in date.');
      return;
    }

    const params = new URLSearchParams();
    if (search.city.trim()) params.set('city', search.city.trim());
    if (search.checkIn) params.set('checkIn', search.checkIn);
    if (search.checkOut) params.set('checkOut', search.checkOut);
    if (search.guests) params.set('guests', search.guests);

    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">Trusted by 50,000+ travelers across India</span>
            <h1>Find Your Perfect Stay, Anywhere in India</h1>
            <p>
              From heritage palaces in Jaipur and serene beach resorts in Goa to modern city suites in Surat and Mumbai — book verified stays at transparent prices.
            </p>
          </div>

          <form className="search-bar-card" onSubmit={handleSearchSubmit}>
            <div className="search-field">
              <label htmlFor="hero-city">
                <FaMapMarkerAlt /> Destination
              </label>
              <input
                id="hero-city"
                type="text"
                placeholder="City (e.g. Goa, Surat, Jaipur)"
                value={search.city}
                onChange={(e) => setSearch({ ...search, city: e.target.value })}
              />
            </div>

            <div className="search-field">
              <label htmlFor="hero-checkin">
                <FaCalendarAlt /> Check-In
              </label>
              <input
                id="hero-checkin"
                type="date"
                min={todayStr}
                value={search.checkIn}
                onChange={(e) => setSearch({ ...search, checkIn: e.target.value })}
              />
            </div>

            <div className="search-field">
              <label htmlFor="hero-checkout">
                <FaCalendarAlt /> Check-Out
              </label>
              <input
                id="hero-checkout"
                type="date"
                min={search.checkIn || todayStr}
                value={search.checkOut}
                onChange={(e) => setSearch({ ...search, checkOut: e.target.value })}
              />
            </div>

            <div className="search-field">
              <label htmlFor="hero-guests">
                <FaUsers /> Guests
              </label>
              <select
                id="hero-guests"
                value={search.guests}
                onChange={(e) => setSearch({ ...search, guests: e.target.value })}
              >
                <option value="1">1 Guest</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
              </select>
            </div>

            <button type="submit" className="btn btn-accent btn-lg">
              <FaSearch /> Search Hotels
            </button>
          </form>
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Stays</h2>
              <p className="section-subtitle">
                Handpicked luxury hotels and resorts loved by our guests
              </p>
            </div>
            <Link to="/hotels" className="btn btn-outline">
              View All Hotels
            </Link>
          </div>

          <div className="hotel-grid">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => <HotelCardSkeleton key={idx} />)
              : featuredHotels.map((hotel) => <HotelCard key={hotel._id} hotel={hotel} />)}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Popular Destinations</h2>
              <p className="section-subtitle">
                Explore top cities and book your next getaway
              </p>
            </div>
          </div>

          <div className="destination-grid">
            {POPULAR_DESTINATIONS.map((dest) => (
              <div
                key={dest.city}
                className="destination-card"
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/hotels?city=${encodeURIComponent(dest.city)}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/hotels?city=${encodeURIComponent(dest.city)}`);
                  }
                }}
              >
                <img src={dest.image} alt={dest.city} loading="lazy" />
                <div className="destination-overlay">
                  <h3>{dest.city}</h3>
                  <span>{dest.tagline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Why Choose Book My Stay</h2>
              <p className="section-subtitle">
                Designed for smooth, reliable, and transparent hotel reservations
              </p>
            </div>
          </div>

          <div className="features-grid">
            {FEATURES.map((item) => (
              <div key={item.title} className="feature-card">
                <div className="feature-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guest Testimonials */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">What Our Guests Say</h2>
              <p className="section-subtitle">Real stories from travelers who booked with us</p>
            </div>
          </div>

          <div className="testimonial-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="testimonial-card">
                <div className="testimonial-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">{t.name}</div>
                <div className="testimonial-city">{t.city}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
