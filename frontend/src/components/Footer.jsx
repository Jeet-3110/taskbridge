import { Link } from 'react-router-dom';
import { MdHandyman } from 'react-icons/md';
import { HiHeart } from 'react-icons/hi';

const Footer = () => {
  return (
    <footer style={{
      background: 'var(--bg-card)',
      borderTop: '1px solid var(--border-color)',
      padding: '3rem 0 1.5rem',
      marginTop: '4rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <MdHandyman style={{ fontSize: '1.5rem', color: 'var(--primary-light)' }} />
              <span className="gradient-text" style={{ fontSize: '1.2rem', fontWeight: 800 }}>LocalSkills</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Connecting you with trusted local skilled professionals for on-demand home and personal services.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '0.95rem', fontWeight: 700 }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--primary-light)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>Home</Link>
              <Link to="/services" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--primary-light)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>Find Services</Link>
              <Link to="/register" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--primary-light)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>Become a Provider</Link>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '0.95rem', fontWeight: 700 }}>Categories</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {['Electrician', 'Plumber', 'Tutor', 'Cleaner', 'Mechanic'].map(cat => (
                <Link key={cat} to={`/services?category=${cat}`} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color = 'var(--primary-light)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>{cat}</Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '0.95rem', fontWeight: 700 }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <span>📧 support@localskills.com</span>
              <span>📞 +91 98765 43210</span>
              <span>📍 India</span>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.3rem',
          color: 'var(--text-muted)',
          fontSize: '0.8rem'
        }}>
          <span>© 2024 LocalSkills. Made with</span>
          <HiHeart style={{ color: '#ef4444', fontSize: '0.9rem' }} />
          <span>in India</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
