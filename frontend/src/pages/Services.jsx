import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiSearch, HiAdjustments, HiX, HiLocationMarker } from 'react-icons/hi';
import { List, Map as MapIcon, Star, MapPin, Search } from 'lucide-react';
import { blockInvalidNumberKeys } from '../utils/fieldValidation';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ServiceCard from '../components/ServiceCard';
import LoadingSpinner from '../components/LoadingSpinner';

const ServiceMap = lazy(() => import('../components/ServiceMap'));

const categories = ['All', 'Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Tutor', 'Mechanic', 'Painter', 'Gardener', 'Cook', 'Driver', 'Pest Control', 'AC Repair', 'Appliance Repair', 'Beauty & Salon', 'Fitness Trainer', 'Other'];

const Services = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { userLocation, locationLoading, detectLocation } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [filterError, setFilterError] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || (userLocation ? 'nearby' : 'newest'));
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('rating') || '');
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(Math.max(1, Number(searchParams.get('page')) || 1));
  const [total, setTotal] = useState(0);
  const [localCount, setLocalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');

  const fetchServices = useCallback(async (overrides = {}) => {
    const qSearch = overrides.search !== undefined ? overrides.search : search;
    const qCategory = overrides.category !== undefined ? overrides.category : category;
    const qCity = overrides.city !== undefined ? overrides.city : city;
    const qMinPrice = overrides.minPrice !== undefined ? overrides.minPrice : minPrice;
    const qMaxPrice = overrides.maxPrice !== undefined ? overrides.maxPrice : maxPrice;
    const qRating = overrides.minRating !== undefined ? overrides.minRating : minRating;
    const qSort = overrides.sort !== undefined ? overrides.sort : sort;
    const qPage = overrides.page !== undefined ? overrides.page : currentPage;
    const minValue = qMinPrice === '' ? null : Number(qMinPrice);
    const maxValue = qMaxPrice === '' ? null : Number(qMaxPrice);

    if ((minValue !== null && (!Number.isFinite(minValue) || minValue < 0))
      || (maxValue !== null && (!Number.isFinite(maxValue) || maxValue < 0))) {
      setFilterError('Prices must be valid non-negative numbers.');
      setLoading(false);
      return;
    }
    if (minValue !== null && maxValue !== null && minValue > maxValue) {
      setFilterError('Minimum price cannot be greater than maximum price.');
      setLoading(false);
      return;
    }

    setFilterError('');
    setLoading(true);
    try {
      const params = { page: qPage, limit: 12, sort: qSort };
      if (qSearch.trim()) params.search = qSearch.trim();
      if (qCategory !== 'All') params.category = qCategory;
      if (qCity.trim()) params.city = qCity.trim();
      if (qMinPrice !== '') params.minPrice = qMinPrice;
      if (qMaxPrice !== '') params.maxPrice = qMaxPrice;
      if (qRating !== '') params.rating = qRating;

      if (userLocation?.lat && userLocation?.lng) {
        params.lat = userLocation.lat;
        params.lng = userLocation.lng;
      }

      const res = await API.get('/services', { params });
      setServices(res.data.services);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
      setLocalCount(res.data.localCount || 0);
      setFetchError(false);

      // Persist filters in URL so page refresh keeps the exact view
      const nextParams = {};
      if (qSearch.trim()) nextParams.search = qSearch.trim();
      if (qCategory !== 'All') nextParams.category = qCategory;
      if (qCity.trim()) nextParams.city = qCity.trim();
      if (qMinPrice !== '') nextParams.minPrice = qMinPrice;
      if (qMaxPrice !== '') nextParams.maxPrice = qMaxPrice;
      if (qRating !== '') nextParams.rating = qRating;
      if (qSort && qSort !== (userLocation ? 'nearby' : 'newest')) nextParams.sort = qSort;
      if (qPage > 1) nextParams.page = String(qPage);
      setSearchParams(nextParams, { replace: true });
    } catch (error) {
      console.error('Failed to fetch services:', error);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [search, category, city, minPrice, maxPrice, minRating, sort, currentPage, userLocation]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchServices();
  }, [category, sort, currentPage, userLocation, fetchServices]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchServices({ page: 1 });
  };

  const clearFilters = () => {
    const defaultSort = userLocation ? 'nearby' : 'newest';
    setSearch('');
    setCategory('All');
    setSort(defaultSort);
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setCurrentPage(1);
    setSearchParams({});
    fetchServices({
      search: '',
      category: 'All',
      sort: defaultSort,
      city: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      page: 1
    });
  };

  const hasActiveFilters = Boolean(search || category !== 'All' || city || minPrice || maxPrice || minRating);
  const nearbyServices = userLocation
    ? services.filter(s => s._isLocal || (s.distance != null && s.distance <= 15))
    : [];
  const otherServices = userLocation
    ? services.filter(s => !s._isLocal && (s.distance == null || s.distance > 15))
    : [];

  return (
    <div style={{ minHeight: '80vh' }}>
      {/* Header */}
      <div style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        padding: '2rem 0'
      }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                Find <span className="gradient-text">Services</span>
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {total} services available
                {userLocation && localCount > 0 && (
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                    {' '}· {localCount} near you
                  </span>
                )}
              </p>
            </div>

            {/* Location Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              borderRadius: '12px',
              fontSize: '0.82rem',
              fontWeight: 600,
              ...(userLocation
                ? { background: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.25)', color: 'var(--success)' }
                : locationLoading
                  ? { background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', color: '#fbbf24' }
                  : { background: 'rgba(13, 148, 136, 0.08)', border: '1px solid rgba(13, 148, 136, 0.2)', color: 'var(--danger)' }
              )
            }}>
              <HiLocationMarker style={{ fontSize: '1rem' }} />
              {locationLoading ? (
                'Detecting location...'
              ) : userLocation ? (
                <span>{userLocation.displayName}</span>
              ) : (
                <button onClick={detectLocation} style={{
                  background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', fontWeight: 600, padding: 0
                }}>
                  Enable Location
                </button>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} style={{
            display: 'flex',
            gap: '0.75rem',
            marginTop: '1.25rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
              <HiSearch style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                fontSize: '1.1rem'
              }} />
              <input
                type="text"
                className="input-field"
                placeholder="Search by keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                maxLength={100}
                style={{ paddingLeft: '2.75rem' }}
              />
            </div>
            <button type="submit" className="btn-primary">Search</button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowFilters(!showFilters)}
            >
              <HiAdjustments /> Filters
            </button>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} style={{
                background: 'rgba(13, 148, 136, 0.1)',
                border: '1px solid rgba(13, 148, 136, 0.2)',
                color: 'var(--danger)',
                borderRadius: '12px',
                padding: '0.5rem 1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.85rem',
                fontWeight: 600
              }}>
                <HiX /> Clear
              </button>
            )}
          </form>

          {filterError && (
            <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '0.65rem' }}>
              {filterError}
            </p>
          )}

          {/* Filters Panel */}
          {showFilters && (
            <div className="animate-slideUp services-filter-panel" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '1rem',
              marginTop: '1rem',
              padding: '1.25rem',
              borderRadius: '14px',
              border: '1px solid var(--border-color)'
            }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>City</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={100}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>Min Price (₹)</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="0"
                  min="0"
                  step="any"
                  max={maxPrice || undefined}
                  value={minPrice}
                  onKeyDown={blockInvalidNumberKeys}
                  inputMode="decimal"
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>Max Price (₹)</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="Any"
                  step="any"
                  min={minPrice || '0'}
                  value={maxPrice}
                  onKeyDown={blockInvalidNumberKeys}
                  inputMode="decimal"
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>Min Rating</label>
                <select className="input-field" value={minRating} onChange={(e) => setMinRating(e.target.value)}>
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5★ & up</option>
                  <option value="4">4.0★ & up</option>
                  <option value="3">3.0★ & up</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>Sort By</label>
                <select className="input-field" value={sort} onChange={(e) => { setSort(e.target.value); setCurrentPage(1); }}>
                  {userLocation && <option value="nearby">Nearest First</option>}
                  <option value="newest">Newest First</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => { setCurrentPage(1); fetchServices({ page: 1 }); }}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Category Pills */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '1rem',
          marginBottom: '1.5rem',
          scrollbarWidth: 'none'
        }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setCurrentPage(1); }}
              className={`service-category-option${category === cat ? ' is-active' : ''}`}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                fontFamily: 'Inter, sans-serif',
                ...(category === cat
                  ? { background: 'var(--glass-option-selected-bg)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.42)', boxShadow: '0 2px 10px rgba(13, 148, 136, 0.24)' }
                  : { background: 'var(--glass-option-bg)', color: 'var(--text-secondary)', border: '1px solid var(--glass-option-border)' }
                )
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {!loading && !fetchError && services.length > 0 && (
          <div className="service-view-controls">
            <span>Browse results as</span>
            <div className="service-view-toggle" role="group" aria-label="Service results view">
              <button
                type="button"
                className={viewMode === 'list' ? 'active' : ''}
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
              >
                <List size={16} /> List
              </button>
              <button
                type="button"
                className={viewMode === 'map' ? 'active' : ''}
                aria-pressed={viewMode === 'map'}
                onClick={() => setViewMode('map')}
              >
                <MapIcon size={16} /> Map
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <LoadingSpinner />
        ) : fetchError ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: 'var(--text-muted)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Services Could Not Be Loaded
            </h3>
            <p style={{ fontSize: '0.9rem' }}>Please check your connection and try again.</p>
            <button onClick={() => fetchServices()} className="btn-primary" style={{ marginTop: '1.5rem' }}>
              Try Again
            </button>
          </div>
        ) : services.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: 'var(--text-muted)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--primary-light)' }}>
              <Search size={48} strokeWidth={1.6} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              No Services Found
            </h3>
            <p style={{ fontSize: '0.9rem' }}>Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="btn-primary" style={{ marginTop: '1.5rem' }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {viewMode === 'map' ? (
              <Suspense fallback={<LoadingSpinner />}>
                <ServiceMap services={services} userLocation={userLocation} />
              </Suspense>
            ) : userLocation ? (
              <>
                {nearbyServices.length > 0 && (
                  <div style={{ marginBottom: '2rem' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      marginBottom: '1rem',
                      padding: '0.75rem 1.1rem',
                      background: 'rgba(13, 148, 136, 0.08)',
                      border: '1px solid rgba(13, 148, 136, 0.2)',
                      borderRadius: '12px'
                    }}>
                      <Star size={20} color="var(--accent-light)" fill="rgba(37, 99, 235, 0.18)" />
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-light)', margin: 0 }}>
                          Nearby Workers
                        </h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                          Within 15 km · No travel charge
                        </p>
                      </div>
                      <span style={{
                        marginLeft: 'auto',
                        background: 'rgba(13, 148, 136, 0.15)',
                        color: 'var(--accent-light)',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        {nearbyServices.length} found
                      </span>
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                      gap: '1.5rem'
                    }} className="stagger">
                      {nearbyServices.map(service => (
                        <div key={service._id} className="animate-fadeIn">
                          <ServiceCard service={service} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {otherServices.length > 0 && (
                  <div>
                    {nearbyServices.length > 0 && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '1rem',
                        padding: '0.6rem 1rem',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px'
                      }}>
                        <MapPin size={18} color="var(--text-secondary)" />
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)', margin: 0 }}>
                          Other Workers
                        </h3>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          — farther away, travel charge may apply
                        </span>
                      </div>
                    )}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                      gap: '1.5rem'
                    }} className="stagger">
                      {otherServices.map(service => (
                        <div key={service._id} className="animate-fadeIn">
                          <ServiceCard service={service} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '1.5rem'
              }} className="stagger">
                {services.map(service => (
                  <div key={service._id} className="animate-fadeIn">
                    <ServiceCard service={service} />
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '2.5rem'
              }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      border: 'none',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      fontFamily: 'Inter, sans-serif',
                      ...(currentPage === page
                        ? { background: 'var(--gradient-1)', color: 'white' }
                        : { background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }
                      )
                    }}
                  >
                    {page}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Services;
