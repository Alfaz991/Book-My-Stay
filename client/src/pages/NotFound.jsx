import { Link } from 'react-router-dom';
import { FaHome, FaSearch } from 'react-icons/fa';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '4.5rem', fontWeight: 700, color: '#0f4c81', lineHeight: 1 }}>404</h1>
      <h2 style={{ fontSize: '1.6rem', marginTop: '12px', marginBottom: '10px' }}>Page Not Found</h2>
      <p style={{ color: '#64748b', maxWidth: '460px', margin: '0 auto 24px' }}>
        The page you are looking for might have been moved, deleted, or never existed.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary">
          <FaHome /> Go Home
        </Link>
        <Link to="/hotels" className="btn btn-outline">
          <FaSearch /> Browse Hotels
        </Link>
      </div>
    </div>
  );
}
