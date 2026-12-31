import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiSearch, HiStar, HiLightningBolt, HiUserGroup, HiCollection, HiClipboardCheck, HiTrendingUp } from 'react-icons/hi';
import { ArrowRight, House, MapPin, Paintbrush, PlugZap, Rocket, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import API from '../api/axios';
import { getCategoryIcon } from '../utils/categoryIcons';
import ServiceCard from '../components/ServiceCard';
import { useAuth } from '../context/AuthContext';

const categories = [
  { name: 'Electrician' },
  { name: 'Plumber' },
  { name: 'Carpenter' },
  { name: 'Cleaning', value: 'Cleaner' },
  { name: 'Tutor' },
  { name: 'Mechanic' },
  { name: 'Painter' },
  { name: 'AC Repair' },
  { name: 'Cook' },
  { name: 'Beauty & Salon' },
  { name: 'Fitness Trainer' },
  { name: 'Gardener' },
  { name: 'Appliance Repair' },
  { name: 'Other Services', value: 'Other' },
];

const steps = [
  { icon: <HiSearch />, title: 'Search', desc: 'Find the service you need' },
  { icon: <HiUserGroup />, title: 'Choose', desc: 'Pick a provider' },
  { icon: <HiClipboardCheck />, title: 'Book', desc: 'Schedule at your convenience' },
  { icon: <HiStar />, title: 'Review', desc: 'Rate your experience' },
];

const Home = () => {
  const navigate = useNavigate();
  const { userLocation } = useAuth();
  const [search, setSearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState(null);
  const [categoryCountsError, setCategoryCountsError] = useState(false);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [featuredReviews, setFeaturedReviews] = useState([]);

  useEffect(() => {
    API.get('/dashboard/platform-stats')
      .then(res => setStats(res.data.stats))
      .catch(error => {
        console.error('Failed to fetch platform stats:', error);
        setStatsError(true);
      })
      .finally(() => setStatsLoading(false));

    API.get('/services/category-counts')
      .then(res => setCategoryCounts(res.data.counts))
      .catch(error => {
        console.error('Failed to fetch category counts:', error);
        setCategoryCountsError(true);
      });
  }, []);

  useEffect(() => {
    const params = { limit: 6, sort: userLocation?.lat && userLocation?.lng ? 'nearby' : 'rating' };
    if (userLocation?.lat && userLocation?.lng) {
      params.lat = userLocation.lat;
      params.lng = userLocation.lng;
    }

    API.get('/services', { params })
      .then(async (res) => {
        const services = res.data.services || [];
        setFeaturedServices(services);
        const reviewResults = await Promise.allSettled(
          services.slice(0, 3).map((service) => API.get(`/reviews/service/${service._id}`))
        );
        reviewResults.forEach((result) => {
          if (result.status === 'rejected') {
            console.error('Failed to fetch featured service reviews:', result.reason);
          }
        });
        setFeaturedReviews(
          reviewResults.flatMap((result) =>
            result.status === 'fulfilled' ? result.value.data.reviews || [] : []
          ).filter((review) => review.comment).slice(0, 3)
        );
      })
      .catch((error) => {
        console.error('Failed to fetch featured services:', error);
      });
  }, [userLocation]);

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
          background: 'radial-gradient(circle, rgba(18, 48, 74, 0.18) 0%, transparent 70%)',
          top: '-100px',
          right: '-100px',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(5, 150, 105, 0.12) 0%, transparent 70%)',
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}>
              <Rocket size={15} /> Local services, made simple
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
            Find local professionals, request a booking, and share your experience.
          </p>

          {/* Search Bar */}
          <div className="animate-slideUp" style={{
            maxWidth: '820px',
            margin: '0 auto 2rem',
            position: 'relative'
          }}>
            <div className="glass home-search-panel" style={{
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
                  maxLength={100}
                  aria-label="Search for a service"
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate(`/services?${new URLSearchParams({
                        ...(search.trim() ? { search: search.trim() } : {}),
                        ...(locationSearch.trim() ? { city: locationSearch.trim() } : {})
                      })}`);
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
              <div className="home-location-input">
                <MapPin size={19} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="City or neighborhood"
                  value={locationSearch}
                  maxLength={100}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate(`/services?${new URLSearchParams({
                        ...(search.trim() ? { search: search.trim() } : {}),
                        ...(locationSearch.trim() ? { city: locationSearch.trim() } : {})
                      })}`);
                    }
                  }}
                  aria-label="Search by city or neighborhood"
                />
              </div>
              <Link
                to={`/services?${new URLSearchParams({
                  ...(search.trim() ? { search: search.trim() } : {}),
                  ...(locationSearch.trim() ? { city: locationSearch.trim() } : {})
                })}`}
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
              <HiUserGroup style={{ color: 'var(--success)' }} /> Local service providers
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HiLightningBolt style={{ color: '#fbbf24' }} /> Easy online booking
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HiStar style={{ color: 'var(--accent-light)' }} /> Customer reviews
            </span>
          </div>

          <div className="home-hero-illustration" aria-hidden="true">
            <div className="home-hero-house"><House size={62} strokeWidth={1.4} /></div>
            <span className="home-hero-tool home-hero-tool-one"><PlugZap size={21} /></span>
            <span className="home-hero-tool home-hero-tool-two"><Wrench size={20} /></span>
            <span className="home-hero-tool home-hero-tool-three"><Paintbrush size={20} /></span>
            <span className="home-hero-caption">Local help for every home</span>
          </div>
        </div>
      </section>

      {featuredServices.length > 0 && (
        <section className="home-featured-section">
          <div className="container">
            <div className="home-section-heading">
              <div>
                <span className="badge badge-info">Trusted local talent</span>
                <h2>{userLocation ? 'Professionals near you' : 'Top-rated professionals'}</h2>
                <p>Real services and providers listed on TaskBridge.</p>
              </div>
              <Link to="/services" className="home-text-link">Explore all <ArrowRight size={17} /></Link>
            </div>
            <div className="home-featured-grid">
              {featuredServices.slice(0, 3).map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="home-categories-section" style={{ padding: '5rem 0' }}>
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
            gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
            gap: '1rem',
            maxWidth: '1120px',
            margin: '0 auto'
          }}>
            {categories.map((cat) => {
              const categoryName = cat.value || cat.name;
              const Icon = getCategoryIcon(categoryName);
              return (
                <Link
                  key={cat.name}
                  to={`/services?category=${encodeURIComponent(categoryName)}`}
                  className="card home-category-card animate-fadeIn"
                  style={{
                    textDecoration: 'none',
                    textAlign: 'center',
                    padding: '1.25rem 1rem',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  <div className="category-icon-tile">
                    <Icon size={30} strokeWidth={1.75} />
                  </div>
                  <span style={{
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)'
                  }}>
                    {cat.name}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {categoryCountsError
                      ? 'Availability unavailable'
                      : categoryCounts === null
                        ? 'Loading availability...'
                        : categoryCounts[categoryName] > 0
                          ? `${categoryCounts[categoryName]} ${categoryCounts[categoryName] === 1 ? 'service' : 'services'}`
                          : 'No listings yet'}
                  </span>
                </Link>
              );
            })}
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
                  boxShadow: '0 4px 20px rgba(18, 48, 74, 0.35)'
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
                  color: 'rgba(18, 48, 74, 0.08)'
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
              { icon: <HiUserGroup />, label: 'Service Providers', value: stats?.totalProviders, color: 'var(--primary-light)' },
              { icon: <HiCollection />, label: 'Active Services', value: stats?.totalServices, color: 'var(--accent-light)' },
              { icon: <HiClipboardCheck />, label: 'Bookings Made', value: stats?.totalBookings, color: 'var(--success)' },
              { icon: <HiTrendingUp />, label: 'Customers', value: stats?.totalUsers, color: '#fbbf24' },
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
                  {statsLoading ? '...' : statsError ? '—' : stat.value.toLocaleString()}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          {statsError && (
            <p role="status" style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '1.25rem' }}>
              Platform statistics are temporarily unavailable.
            </p>
          )}
        </div>
      </section>

      {featuredReviews.length > 0 && (
        <section className="home-testimonials-section">
          <div className="container">
            <div className="home-section-heading">
              <div>
                <span className="badge badge-info">Community stories</span>
                <h2>Reviews from real customers</h2>
                <p>Recent feedback shared by people who booked through TaskBridge.</p>
              </div>
            </div>
            <div className="home-review-grid">
              {featuredReviews.map((review) => (
                <article className="home-review-card" key={review._id}>
                  <div className="home-review-stars" aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                  </div>
                  <p>“{review.comment}”</p>
                  <strong>{review.customer?.name || 'TaskBridge customer'}</strong>
                  <span>{review.service?.title || 'Verified service review'}</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="about" className="home-why-section">
        <div className="container home-why-grid">
          <div>
            <span className="badge badge-info">Why TaskBridge</span>
            <h2>Good work starts with the right local expert.</h2>
            <p>Discover services, compare the details that matter, and request a booking in one place.</p>
            <Link to="/services" className="btn-primary">Find a professional <ArrowRight size={17} /></Link>
          </div>
          <div className="home-benefit-list">
            <article><span><ShieldCheck size={21} /></span><div><h3>Clear provider profiles</h3><p>Review skills, service details, location, and customer feedback before you book.</p></div></article>
            <article><span><MapPin size={21} /></span><div><h3>Local discovery</h3><p>Find listings near you with location-aware search.</p></div></article>
            <article><span><Sparkles size={21} /></span><div><h3>Simple booking journey</h3><p>Choose a service, send your request, and keep track of updates in your dashboard.</p></div></article>
          </div>
        </div>
      </section>

      <section className="home-faq-section">
        <div className="container">
          <div className="home-section-heading">
            <div><span className="badge badge-info">FAQ</span><h2>Questions, answered</h2></div>
          </div>
          <div className="home-faq-list">
            <details><summary>How do I find a service provider?</summary><p>Search by service or city, explore listings, then open a service to review its details and provider profile.</p></details>
            <details><summary>How do I request a booking?</summary><p>Sign in, choose a service, select a date and time slot, and submit your address and any helpful notes.</p></details>
            <details><summary>Can I offer services on TaskBridge?</summary><p>Create an account as a service provider, complete your profile, and add service listings from the provider dashboard.</p></details>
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
            Create an account to find a service or offer your skills.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }}>
              <Rocket size={18} /> Join as Customer
            </Link>
            <Link to="/register?role=provider" className="btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }}>
              <Wrench size={18} /> Become a Provider
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
