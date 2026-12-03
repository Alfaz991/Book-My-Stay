import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaHotel, FaSignOutAlt, FaTimes, FaUserCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.success('Signed out successfully');
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <FaHotel />
          </span>
          Book My <span>Stay</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/hotels" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Hotels
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className="user-pill" title={user?.email}>
                <FaUserCircle />
                {user?.name?.split(' ')[0]}
                {isAdmin ? ' (Admin)' : ''}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="hamburger-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile responsive drawer */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <NavLink to="/" end className="nav-link" onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/hotels" className="nav-link" onClick={closeMenu}>
          Explore Hotels
        </NavLink>
        {isAuthenticated ? (
          <>
            <NavLink to="/my-bookings" className="nav-link" onClick={closeMenu}>
              My Bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
                Admin Panel
              </NavLink>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
              <span className="user-pill">
                <FaUserCircle /> {user?.name}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
            <Link to="/login" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={closeMenu}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={closeMenu}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
