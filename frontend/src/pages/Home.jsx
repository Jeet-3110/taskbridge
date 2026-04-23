import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiSearch, HiStar, HiShieldCheck, HiLightningBolt, HiClock, HiUserGroup, HiCollection, HiClipboardCheck, HiTrendingUp } from 'react-icons/hi';
import API from '../api/axios';

const categories = [
  { name: 'Electrician', icon: '⚡', color: '#f59e0b' },
  { name: 'Plumber', icon: '🔧', color: '#3b82f6' },
  { name: 'Carpenter', icon: '🪚', color: '#a16207' },
  { name: 'Cleaner', icon: '🧹', color: '#10b981' },
  { name: 'Tutor', icon: '📚', color: '#8b5cf6' },
  { name: 'Mechanic', icon: '🔩', color: '#6b7280' },
  { name: 'Painter', icon: '🎨', color: '#ec4899' },
  { name: 'AC Repair', icon: '❄️', color: '#0ea5e9' },
  { name: 'Cook', icon: '👨‍🍳', color: '#f97316' },
  { name: 'Beauty & Salon', icon: '💇', color: '#f472b6' },
  { name: 'Fitness Trainer', icon: '💪', color: '#a855f7' },
  { name: 'Gardener', icon: '🌱', color: '#22c55e' },
];

const steps = [
  { icon: <HiSearch />, title: 'Search', desc: 'Find the service you need' },
  { icon: <HiUserGroup />, title: 'Choose', desc: 'Pick a trusted provider' },
  { icon: <HiClipboardCheck />, title: 'Book', desc: 'Schedule at your convenience' },
  { icon: <HiStar />, title: 'Review', desc: 'Rate your experience' },
];

const Home = () => {
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ totalProviders: 0, totalServices: 0, totalBookings: 0, totalUsers: 0 });

  useEffect(() => {
    API.get('/dashboard/platform-stats')
      .then(res => setStats(res.data.stats))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-pattern" style={{
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow orbs */}
        <div style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
          top: '-100px',
          right: '-100px',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
          bottom: '-50px',
          left: '-50px',
          pointerEvents: 'none'
        }} />

        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div className="animate-fadeIn">
            <span className="badge badge-primary" style={{
              fontSize: '0.85rem',
              padding: '0.5rem 1.25rem',
              marginBottom: '1.5rem',
              display: 'inline-flex'
            }}>
              🚀 India's #1 Local Services Platform
            </span>
          </div>

          <h1 className="animate-fadeIn" style={{
            fontSize: 'clamp(2.2rem, 5.5vw, 4rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            marginBottom: '1.5rem',
            maxWidth: '800px',
            margin: '0 auto 1.5rem'
          }}>
            Find Trusted{' '}
            <span className="gradient-text">Local Professionals</span>{' '}
            On Demand
          </h1>

          <p className="animate-fadeIn" style={{
            fontSize: 'clamp(1rem, 2vw, 1.2rem)',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto 2.5rem',
            lineHeight: 1.7
          }}>
            Connect with electricians, plumbers, tutors, and more — book instantly, pay securely, and rate your experience.
          </p>

          {/* Search Bar */}
          <div className="animate-slideUp" style={{
            maxWidth: '580px',
            margin: '0 auto 2rem',
            position: 'relative'
          }}>
            <div className="glass" style={{
              display: 'flex',
              borderRadius: '16px',
              overflow: 'hidden',
              padding: '0.35rem'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                padding: '0 1rem',
                gap: '0.5rem'
              }}>
                <HiSearch style={{ color: 'var(--text-muted)', fontSize: '1.3rem', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="What service do you need?"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && search.trim()) {
                      window.location.href = `/services?search=${encodeURIComponent(search)}`;
                    }
                  }}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '1rem',
                    padding: '0.9rem 0',
                    outline: 'none',
                    fontFamily: 'Inter, sans-serif'
                  }}
                />
              </div>
              <Link
                to={search.trim() ? `/services?search=${encodeURIComponent(search)}` : '/services'}
                className="btn-primary"
                style={{
                  borderRadius: '12px',
                  padding: '0.85rem 1.75rem',
                  fontWeight: 700
                }}
              >
                Search
              </Link>
            </div>
          </div>

          {/* Trust badges */}
          <div className="animate-fadeIn" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2rem',
            flexWrap: 'wrap',
            color: 'var(--text-muted)',
            fontSize: '0.85rem'
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HiShieldCheck style={{ color: 'var(--success)' }} /> Verified Providers
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HiLightningBolt style={{ color: '#fbbf24' }} /> Instant Booking
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HiClock style={{ color: 'var(--accent-light)' }} /> 24/7 Support
            </span>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge badge-info" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>Categories</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Browse <span className="gradient-text">Services</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto' }}>
              Choose from a variety of skilled professionals near you
            </p>
          </div>

          <div className="stagger" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '1rem'
          }}>
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/services?category=${cat.name}`}
                className="card animate-fadeIn"
                style={{
                  textDecoration: 'none',
                  textAlign: 'center',
                  padding: '1.5rem 1rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  fontSize: '2.5rem',
                  marginBottom: '0.75rem',
                  filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.2))'
                }}>
                  {cat.icon}
                </div>
                <span style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)'
                }}>
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section style={{
        padding: '5rem 0',
        background: 'var(--bg-card)',
        borderTop: '1.5px solid var(--border-color)',
        borderBottom: '1.5px solid var(--border-color)'
      }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge badge-success" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>How It Works</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>
              Easy as <span className="gradient-text">1-2-3-4</span>
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem'
          }}>
            {steps.map((step, i) => (
              <div key={i} className="animate-slideUp" style={{
                textAlign: 'center',
                padding: '2rem 1.5rem',
                position: 'relative'
              }}>
                <div style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '20px',
                  background: 'var(--gradient-1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  color: 'white',
                  margin: '0 auto 1.25rem',
                  boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)'
                }}>
                  {step.icon}
                </div>
                <span style={{
                  position: 'absolute',
                  top: '0.5rem',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '3rem',
                  fontWeight: 900,
                  color: 'rgba(99, 102, 241, 0.07)'
                }}>
                  {i + 1}
                </span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{step.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem'
          }}>
            {[
              { icon: <HiUserGroup />, label: 'Service Providers', value: stats.totalProviders, color: 'var(--primary-light)' },
              { icon: <HiCollection />, label: 'Active Services', value: stats.totalServices, color: 'var(--accent-light)' },
              { icon: <HiClipboardCheck />, label: 'Bookings Made', value: stats.totalBookings, color: 'var(--success)' },
              { icon: <HiTrendingUp />, label: 'Happy Customers', value: stats.totalUsers, color: '#fbbf24' },
            ].map((stat, i) => (
              <div key={i} className="glass" style={{
                textAlign: 'center',
                padding: '2rem',
                borderRadius: '16px'
              }}>
                <div style={{ fontSize: '2rem', color: stat.color, marginBottom: '0.75rem' }}>
                  {stat.icon}
                </div>
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: 900,
                  color: stat.color,
                  marginBottom: '0.5rem'
                }}>
                  {stat.value}+
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '5rem 0',
        background: 'var(--bg-card)',
        borderTop: '1.5px solid var(--border-color)'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>
            Ready to <span className="gradient-text-2">Get Started?</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
            Join thousands of users and providers on the platform.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }}>
              🚀 Join as Customer
            </Link>
            <Link to="/register" className="btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }}>
              🛠️ Become a Provider
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
