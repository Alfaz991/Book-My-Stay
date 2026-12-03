import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaFilter, FaHotel, FaRedo, FaSearch } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { hotelAPI } from '../services/api';
import HotelCard from '../components/HotelCard';
import HotelCardSkeleton from '../components/HotelCardSkeleton';

const AMENITY_OPTIONS = ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Spa', 'Gym', 'Restaurant'];

export default function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [guests, setGuests] = useState(searchParams.get('guests') || '');
  const [selectedAmenities, setSelectedAmenities] = useState(() => {
    const raw = searchParams.get('amenities');
    return raw ? raw.split(',').filter(Boolean) : [];
  });
  const [sort, setSort] = useState(searchParams.get('sort') || 'recommended');

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (city.trim()) params.city = city.trim();
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;
      if (rating !== '') params.rating = rating;
      if (guests !== '') params.guests = guests;
      if (selectedAmenities.length > 0) params.amenities = selectedAmenities.join(',');
      if (sort !== 'recommended') params.sort = sort;

      const { data } = await hotelAPI.getAll(params);
      setHotels(data.hotels || []);
    } catch {
      toast.error('Failed to fetch hotels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [city, minPrice, maxPrice, rating, guests, selectedAmenities, sort]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  // Keep URL query string synced when user navigates from Home or Destinations
  useEffect(() => {
    const urlCity = searchParams.get('city') || '';
    const urlGuests = searchParams.get('guests') || '';
    setCity(urlCity);
    if (urlGuests) setGuests(urlGuests);
  }, [searchParams]);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((item) => item !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setGuests('');
    setSelectedAmenities([]);
    setSort('recommended');
    setSearchParams({});
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Explore Hotels & Resorts</h1>
          <p>
            {city
              ? `Showing stays matching "${city}"`
              : 'Filter by budget, star rating, amenities, and city to find your ideal stay'}
          </p>
        </div>
      </section>

      <div className="container listing-layout">
        {/* Sidebar Filters */}
        <aside className={`filter-sidebar ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
          <div className="filter-header">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Filters</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              <FaRedo /> Reset
            </button>
          </div>

          <div className="filter-group">
            <label className="filter-group-title" htmlFor="filter-city">
              City
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="filter-city"
                type="text"
                className="form-control"
                placeholder="e.g. Surat, Goa, Jaipur"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group-title">Price Per Night (₹)</span>
            <div className="price-inputs">
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder="Min"
                aria-label="Minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder="Max"
                aria-label="Maximum price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-group-title" htmlFor="filter-rating">
              Minimum Rating
            </label>
            <select
              id="filter-rating"
              className="form-control"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.0">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars (Top Rated)</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-group-title" htmlFor="filter-guests">
              Minimum Guests / Room
            </label>
            <select
              id="filter-guests"
              className="form-control"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            >
              <option value="">Any</option>
              <option value="1">1+ Guest</option>
              <option value="2">2+ Guests</option>
              <option value="3">3+ Guests</option>
              <option value="4">4+ Guests</option>
            </select>
          </div>

          <div className="filter-group" style={{ marginBottom: 0 }}>
            <span className="filter-group-title">Amenities</span>
            <div className="checkbox-list">
              {AMENITY_OPTIONS.map((amenity) => (
                <label key={amenity} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Results */}
        <section>
          <div className="listing-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-filter-toggle"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                <FaFilter /> {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
              </button>
              <span style={{ fontWeight: 600, color: '#475569', fontSize: '0.94rem' }}>
                {loading
                  ? 'Searching hotels...'
                  : `${hotels.length} ${hotels.length === 1 ? 'hotel' : 'hotels'} found`}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label htmlFor="sort-select" style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Sort by:
              </label>
              <select
                id="sort-select"
                className="form-control"
                style={{ width: 'auto', padding: '8px 12px' }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="listing-grid">
              {Array.from({ length: 4 }).map((_, idx) => (
                <HotelCardSkeleton key={idx} />
              ))}
            </div>
          ) : hotels.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <FaHotel />
              </div>
              <h3>No Hotels Matched Your Filters</h3>
              <p>
                Try widening your price range, removing some amenity filters, or searching a different city.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                <FaSearch /> Clear All Filters
              </button>
            </div>
          ) : (
            <div className="listing-grid">
              {hotels.map((hotel) => (
                <HotelCard key={hotel._id} hotel={hotel} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
