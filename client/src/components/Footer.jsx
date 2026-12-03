import { Link } from 'react-router-dom';
import { FaEnvelope, FaHotel, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: '#fff', marginBottom: '12px' }}>
              <span className="brand-icon">
                <FaHotel />
              </span>
              Book My <span style={{ color: '#5eead4' }}>Stay</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.72)', maxWidth: '300px' }}>
              Discover handpicked luxury palaces, beach resorts, and cozy mountain stays across India with instant booking confirmation.
            </p>
          </div>

          <div>
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/hotels">Explore Hotels</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4>Popular Cities</h4>
            <ul className="footer-links">
              <li><Link to="/hotels?city=Mumbai">Hotels in Mumbai</Link></li>
              <li><Link to="/hotels?city=Goa">Hotels in Goa</Link></li>
              <li><Link to="/hotels?city=Jaipur">Hotels in Jaipur</Link></li>
              <li><Link to="/hotels?city=Surat">Hotels in Surat</Link></li>
              <li><Link to="/hotels?city=Manali">Hotels in Manali</Link></li>
            </ul>
          </div>

          <div>
            <h4>Support</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaMapMarkerAlt /> Surat, Gujarat, India
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaPhoneAlt /> +91 98765 43210
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaEnvelope /> support@bookmystay.com
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Book My Stay. All rights reserved.</span>
          <span>MERN Stack Full Stack Development Project</span>
        </div>
      </div>
    </footer>
  );
}
