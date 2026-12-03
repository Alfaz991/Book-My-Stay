import { useEffect, useState } from 'react';
import { FaEdit, FaPlus, FaTimes, FaTrash } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { bookingAPI, hotelAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const emptyHotelForm = {
  name: '',
  city: '',
  address: '',
  description: '',
  roomType: 'Deluxe Room',
  pricePerNight: '',
  rating: '4.5',
  maxGuests: '2',
  availableRooms: '10',
  amenities: 'WiFi, AC, Breakfast, Parking',
  images:
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  featured: false,
};

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('hotels');
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [form, setForm] = useState(emptyHotelForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [hotelsRes, bookingsRes] = await Promise.all([
        hotelAPI.getAll(),
        bookingAPI.getAllAdmin(),
      ]);
      setHotels(hotelsRes.data.hotels || []);
      setBookings(bookingsRes.data.bookings || []);
    } catch {
      toast.error('Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const openAddModal = () => {
    setEditingHotel(null);
    setForm(emptyHotelForm);
    setFormOpen(true);
  };

  const openEditModal = (hotel) => {
    setEditingHotel(hotel);
    setForm({
      name: hotel.name || '',
      city: hotel.city || '',
      address: hotel.address || '',
      description: hotel.description || '',
      roomType: hotel.roomType || '',
      pricePerNight: String(hotel.pricePerNight ?? ''),
      rating: String(hotel.rating ?? 4.5),
      maxGuests: String(hotel.maxGuests ?? 2),
      availableRooms: String(hotel.availableRooms ?? 1),
      amenities: (hotel.amenities || []).join(', '),
      images: (hotel.images || []).join(', '),
      featured: Boolean(hotel.featured),
    });
    setFormOpen(true);
  };

  const handleSaveHotel = async (e) => {
    e.preventDefault();

    const imagesArr = form.images
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    const amenitiesArr = form.amenities
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    if (!form.name.trim() || !form.city.trim() || !form.address.trim() || !form.description.trim()) {
      toast.error('Please fill all required hotel details.');
      return;
    }

    if (imagesArr.length === 0) {
      toast.error('Please enter at least one valid image URL.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      description: form.description.trim(),
      roomType: form.roomType.trim(),
      pricePerNight: Number(form.pricePerNight),
      rating: Number(form.rating),
      maxGuests: Number(form.maxGuests),
      availableRooms: Number(form.availableRooms),
      amenities: amenitiesArr,
      images: imagesArr,
      featured: Boolean(form.featured),
    };

    setSaving(true);
    try {
      if (editingHotel) {
        const { data } = await hotelAPI.update(editingHotel._id, payload);
        setHotels((prev) =>
          prev.map((h) => (h._id === editingHotel._id ? data.hotel : h))
        );
        toast.success('Hotel updated successfully!');
      } else {
        const { data } = await hotelAPI.create(payload);
        setHotels((prev) => [data.hotel, ...prev]);
        toast.success('New hotel added successfully!');
      }
      setFormOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save hotel.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await hotelAPI.remove(deleteTarget._id);
      setHotels((prev) => prev.filter((h) => h._id !== deleteTarget._id));
      toast.success('Hotel deleted successfully.');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete hotel.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmedRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <div>
      <section className="page-banner">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage hotel inventory, pricing, and customer reservations</p>
          </div>
          <button type="button" className="btn btn-accent" onClick={openAddModal}>
            <FaPlus /> Add New Hotel
          </button>
        </div>
      </section>

      <div className="container" style={{ padding: '36px 20px 64px' }}>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Listed Hotels</div>
            <div className="stat-value">{hotels.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{bookings.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Confirmed Revenue</div>
            <div className="stat-value" style={{ color: '#0d9488' }}>
              ₹{confirmedRevenue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="tabs-bar">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'hotels' ? 'active' : ''}`}
            onClick={() => setActiveTab('hotels')}
          >
            Manage Hotels ({hotels.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            All Bookings ({bookings.length})
          </button>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading dashboard data..." />
        ) : activeTab === 'hotels' ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hotel</th>
                  <th>City</th>
                  <th>Room Type</th>
                  <th>Price / Night</th>
                  <th>Rooms Left</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hotels.map((hotel) => (
                  <tr key={hotel._id}>
                    <td>
                      <strong>{hotel.name}</strong>
                      {hotel.featured && (
                        <span
                          style={{
                            marginLeft: '8px',
                            fontSize: '0.72rem',
                            background: '#fef3c7',
                            color: '#b45309',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            fontWeight: 600,
                          }}
                        >
                          Featured
                        </span>
                      )}
                    </td>
                    <td>{hotel.city}</td>
                    <td>{hotel.roomType}</td>
                    <td>₹{Number(hotel.pricePerNight).toLocaleString('en-IN')}</td>
                    <td>{hotel.availableRooms}</td>
                    <td>{Number(hotel.rating).toFixed(1)} ★</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(hotel)}
                          aria-label={`Edit ${hotel.name}`}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTarget(hotel)}
                          aria-label={`Delete ${hotel.name}`}
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Hotel</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Rooms / Guests</th>
                  <th>Total Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <strong>{booking.user?.name || 'User'}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {booking.user?.email}
                      </div>
                    </td>
                    <td>
                      <strong>{booking.hotel?.name || 'Deleted Hotel'}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {booking.hotel?.city || ''}
                      </div>
                    </td>
                    <td>{formatDate(booking.checkIn)}</td>
                    <td>{formatDate(booking.checkOut)}</td>
                    <td>
                      {booking.rooms} room(s) • {booking.guests} guest(s)
                    </td>
                    <td>
                      <strong>₹{Number(booking.totalPrice).toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Hotel Modal */}
      {formOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setFormOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {editingHotel ? 'Edit Hotel' : 'Add New Hotel'}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setFormOpen(false)}
                aria-label="Close hotel form"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveHotel}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-name">Hotel Name *</label>
                  <input
                    id="hotel-name"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-city">City *</label>
                  <input
                    id="hotel-city"
                    className="form-control"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hotel-address">Address *</label>
                <input
                  id="hotel-address"
                  className="form-control"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hotel-desc">Description *</label>
                <textarea
                  id="hotel-desc"
                  rows={3}
                  className="form-control"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-roomType">Room Type *</label>
                  <input
                    id="hotel-roomType"
                    className="form-control"
                    value={form.roomType}
                    onChange={(e) => setForm({ ...form, roomType: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-price">Price Per Night (₹) *</label>
                  <input
                    id="hotel-price"
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.pricePerNight}
                    onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-rating">Rating (0-5)</label>
                  <input
                    id="hotel-rating"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    className="form-control"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-guests">Max Guests *</label>
                  <input
                    id="hotel-guests"
                    type="number"
                    min="1"
                    className="form-control"
                    value={form.maxGuests}
                    onChange={(e) => setForm({ ...form, maxGuests: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-rooms">Available Rooms *</label>
                  <input
                    id="hotel-rooms"
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.availableRooms}
                    onChange={(e) => setForm({ ...form, availableRooms: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hotel-amenities">
                  Amenities (comma-separated)
                </label>
                <input
                  id="hotel-amenities"
                  className="form-control"
                  placeholder="WiFi, Pool, AC, Parking, Breakfast"
                  value={form.amenities}
                  onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hotel-images">
                  Image URLs (comma-separated) *
                </label>
                <textarea
                  id="hotel-images"
                  rows={2}
                  className="form-control"
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  required
                />
              </div>

              <label className="checkbox-item" style={{ marginBottom: '12px' }}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Feature this hotel on the Home page</span>
              </label>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingHotel ? 'Update Hotel' : 'Create Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Hotel?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete Hotel"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
