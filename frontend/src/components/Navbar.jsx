import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiMenu, HiX, HiUser, HiLogout, HiViewGrid, HiSearch, HiSun, HiMoon, HiDownload } from 'react-icons/hi';
import { useTheme } from '../context/ThemeContext';
import BrandLogo from './BrandLogo';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [appInstalled, setAppInstalled] = useState(
    window.matchMedia('(display-mode: standalone)').matches ||
      navigator.standalone === true ||
      navigator.userAgent.includes('Electron')
  );
  const navigate = useNavigate();

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setInstallHelpOpen(true);
      return;
    }

    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const installButton = (mobile = false) => !appInstalled && (
    <button
      type="button"
      onClick={handleInstall}
      className="btn-primary"
      style={{
        padding: mobile ? '0.65rem 0.9rem' : '0.5rem 0.85rem',
        fontSize: '0.9rem',
        justifyContent: 'center',
        whiteSpace: 'nowrap'
      }}
    >
      <HiDownload />
      Install App
    </button>
  );

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const handleAboutClick = () => {
    setMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    }, 0);
  };

  return (
    <nav className="site-navbar glass-strong" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0.75rem 0',
      borderBottom: '1px solid var(--glass-border)'
    }}>
      <div className="container navbar-content" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Logo */}
        <Link to="/" className="navbar-brand" style={{
          display: 'flex',
          alignItems: 'center',
          textDecoration: 'none',
        }}>
          <BrandLogo />
        </Link>

        {/* Desktop Links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }} className="desktop-nav">
          <NavLink to="/" end className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>Home</NavLink>
          <NavLink to="/services" className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>
            <HiSearch style={{ fontSize: '1.1rem' }} />
            Find Services
          </NavLink>
          <NavLink to="/register?role=provider" className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>Become a Provider</NavLink>
          <Link to="/#about" onClick={handleAboutClick} className="site-nav-link">About Us</Link>
          {installButton()}

          <button
            onClick={toggleTheme}
            style={{
              background: 'rgba(13, 148, 136, 0.08)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '1.2rem',
              transition: 'all 0.3s ease'
            }}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <HiSun style={{ color: '#fbbf24' }} /> : <HiMoon style={{ color: 'var(--primary-dark)' }} />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to={user?.role === 'provider' ? '/provider-dashboard' : '/dashboard'} style={{
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: '0.95rem',
                transition: 'color 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
              onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
              >
                <HiViewGrid style={{ fontSize: '1.1rem' }} />
                Dashboard
              </Link>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <Link
                  to="/profile"
                  className="navbar-profile-link"
                  title="Edit profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '10px',
                    background: 'rgba(13, 148, 136, 0.08)',
                    border: '1px solid var(--border-color)',
                    textDecoration: 'none'
                  }}
                >
                  <HiUser style={{ color: 'var(--primary-light)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                    {user?.name}
                  </span>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem' }}>
                    {user?.role}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '10px',
                    background: 'rgba(220, 38, 38, 0.08)',
                    border: '1px solid rgba(220, 38, 38, 0.2)',
                    color: 'var(--danger)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <HiLogout /> Logout
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn-secondary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                Login
              </Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="mobile-menu-btn"
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '1.5rem',
            cursor: 'pointer'
          }}
        >
          {menuOpen ? <HiX /> : <HiMenu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-nav" style={{
          padding: '1rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          borderTop: '1px solid var(--border-color)',
          animation: 'slideUp 0.3s ease-out'
        }}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)} className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>Home</NavLink>
          <NavLink to="/services" onClick={() => setMenuOpen(false)} className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`} style={{
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            padding: '0.6rem 0',
            fontWeight: 500
          }}>Find Services</NavLink>
          <NavLink to="/register?role=provider" onClick={() => setMenuOpen(false)} className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>Become a Provider</NavLink>
          <Link to="/#about" onClick={handleAboutClick} className="site-nav-link">About Us</Link>

          {installButton(true)}

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.6rem 0',
            color: 'var(--text-secondary)',
            fontWeight: 500,
            cursor: 'pointer'
          }} onClick={toggleTheme}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              {theme === 'dark' ? <><HiSun style={{ color: '#fbbf24' }} /> Light Mode</> : <><HiMoon style={{ color: 'var(--primary-dark)' }} /> Dark Mode</>}
            </span>
            <div style={{
              width: '40px',
              height: '22px',
              background: theme === 'dark' ? 'var(--primary)' : '#cbd5e1',
              borderRadius: '20px',
              position: 'relative',
              transition: 'all 0.3s'
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                background: 'white',
                borderRadius: '50%',
                position: 'absolute',
                top: '3px',
                left: theme === 'dark' ? '21px' : '3px',
                transition: 'all 0.3s'
              }} />
            </div>
          </div>

          {isAuthenticated ? (
            <>
              <Link to={user?.role === 'provider' ? '/provider-dashboard' : '/dashboard'}
                onClick={() => setMenuOpen(false)}
                style={{ color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 500 }}>
                Dashboard
              </Link>
              <Link to="/profile"
                onClick={() => setMenuOpen(false)}
                style={{ color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 500 }}>
                Profile Settings
              </Link>
              <div style={{ padding: '0.5rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Signed in as <strong style={{ color: 'var(--primary-light)' }}>{user?.name}</strong>
              </div>
              <button onClick={handleLogout} className="btn-danger" style={{ width: '100%', padding: '0.65rem', borderRadius: '10px' }}>
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Sign Up</Link>
            </div>
          )}
        </div>
      )}

      {installHelpOpen && (
        <div
          role="presentation"
          onClick={() => setInstallHelpOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
            background: 'rgba(0, 0, 0, 0.65)'
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
            onClick={(event) => event.stopPropagation()}
            className="glass-strong"
            style={{
              width: 'min(100%, 440px)',
              padding: '1.5rem',
              borderRadius: '18px',
              color: 'var(--text-primary)'
            }}
          >
            <h2 id="install-app-title" style={{ marginBottom: '0.75rem' }}>Install TaskBridge</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Add TaskBridge to your device for quick access from your home screen or desktop.
            </p>
            <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.25rem', marginBottom: '1.25rem' }}>
              <li>Chrome or Edge: choose the install icon in the address bar, or use the browser menu.</li>
              <li>Safari on iPhone or iPad: tap Share, then Add to Home Screen.</li>
              <li>Safari on Mac: choose File, then Add to Dock.</li>
            </ul>
            <button type="button" className="btn-primary" onClick={() => setInstallHelpOpen(false)}>
              Got it
            </button>
          </section>
        </div>
      )}

      <style>{`
        .navbar-content {
          max-width: 1600px;
          gap: 1rem;
        }
        .navbar-brand {
          flex: 0 0 auto;
          margin-right: 1rem;
        }
        .desktop-nav {
          flex: 1;
          justify-content: space-between;
          min-width: 0;
          padding-left: 1rem;
        }
        .site-nav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: var(--primary);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          white-space: nowrap;
          transition: color 0.2s ease;
        }
        [data-theme='dark'] .site-nav-link { color: var(--text-primary); }
        .site-nav-link:hover { color: var(--accent); }
        .site-nav-link.is-active { color: var(--accent); }
        .desktop-nav .site-nav-link.is-active::after {
          content: '';
          position: absolute;
          right: 0;
          bottom: -0.5rem;
          left: 0;
          height: 2px;
          border-radius: 2px;
          background: var(--accent);
        }
        @media (max-width: 1400px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .mobile-nav .site-nav-link { padding: 0.6rem 0; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
