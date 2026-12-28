import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '2rem'
    }}>
      <div className="animate-float" style={{ marginBottom: '1.25rem', color: 'var(--primary-light)' }}>
        <Compass size={72} strokeWidth={1.5} />
      </div>
      <h1 style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '0.5rem' }}>
        <span className="gradient-text">404</span>
      </h1>
      <p style={{
        fontSize: '1.25rem',
        color: 'var(--text-secondary)',
        marginBottom: '2rem',
        maxWidth: '400px'
      }}>
        Oops! The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
        <Home size={18} /> Go Home
      </Link>
    </div>
  );
};

export default NotFound;
