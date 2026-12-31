import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiClipboardCheck, HiCash, HiCheckCircle, HiClock, HiPlus, HiTrash, HiPencil, HiX, HiViewGrid, HiStar } from 'react-icons/hi';
import StarRating from '../components/StarRating';
import { blockInvalidNumberKeys } from '../utils/fieldValidation';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingEditModal from '../components/BookingEditModal';
import DashboardLayout, { DashboardMetricCard } from '../components/DashboardLayout';
import { MonthlyTrend, StatusBreakdown } from '../components/DashboardCharts';
import { formatDashboardCurrency } from '../components/DashboardUtils';

const categories = ['Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Tutor', 'Mechanic', 'Painter', 'Gardener', 'Cook', 'Driver', 'Pest Control', 'AC Repair', 'Appliance Repair', 'Beauty & Salon', 'Fitness Trainer', 'Other'];

const statusColors = {
  pending: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24' },
  confirmed: { bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.3)', text: 'var(--primary-light)' },
  in_progress: { bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.3)', text: 'var(--primary-light)' },
  completed: { bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.3)', text: 'var(--success)' },
  cancelled: { bg: 'rgba(220, 38, 38, 0.1)', border: 'rgba(220, 38, 38, 0.3)', text: 'var(--danger)' },
};

const emptyServiceForm = {
  title: '', description: '', category: 'Electrician', price: '', priceUnit: 'per_visit', city: '', state: ''
};

const dashboardNavigation = [
  { key: 'overview', label: 'Overview', icon: HiViewGrid },
  { key: 'requests', label: 'Requests', icon: HiClipboardCheck },
  { key: 'services', label: 'My Services', icon: HiPencil },
  { key: 'earnings', label: 'Earnings', icon: HiCash },
  { key: 'reviews', label: 'Reviews', icon: HiStar },
];

const ProviderDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, userLocation } = useAuth();
  const toast = useToast();
  const validTabs = ['overview', 'requests', 'services', 'earnings', 'reviews'];
  const urlTab = searchParams.get('tab');
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [earnings, setEarnings] = useState({ totalEarnings: 0, payments: [] });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTabState] = useState(validTabs.includes(urlTab) ? urlTab : 'overview');
  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [savingService, setSavingService] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const [deletingService, setDeletingService] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const providerId = user?._id || user?.id;
      const [statsRes, bookingsRes, servicesRes, earningsRes, reviewsRes] = await Promise.all([
        API.get('/dashboard/provider-stats'),
        API.get('/bookings/provider-bookings'),
        API.get('/services/my/list'),
        API.get('/payments/earnings').catch(() => ({ data: { totalEarnings: 0, payments: [] } })),
        providerId
          ? API.get(`/reviews/provider/${providerId}`).catch(() => ({ data: { reviews: [] } }))
          : Promise.resolve({ data: { reviews: [] } })
      ]);
      setStats(statsRes.data.stats);
      setBookings(bookingsRes.data.bookings);
      setMyServices(servicesRes.data.services);
      setEarnings(earningsRes.data);
      setReviews(reviewsRes.data.reviews || []);
    } catch (error) {
      console.error('Provider dashboard error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [toast, user?._id, user?.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const onUpdated = () => fetchAll();
    window.addEventListener('bookings-updated', onUpdated);
    return () => window.removeEventListener('bookings-updated', onUpdated);
  }, [fetchAll]);

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await API.put(`/bookings/${bookingId}/status`, { status });
      toast.success(`Booking marked as ${status.replace('_', ' ')}`);
      fetchAll();
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
      return false;
    }
  };

  const confirmCancelBooking = async () => {
    if (!cancellingBooking) return;
    const updated = await handleStatusUpdate(cancellingBooking._id, 'cancelled');
    if (updated) setCancellingBooking(null);
  };

  const handleBookingEditSuccess = () => {
    setEditingBooking(null);
    toast.success('Booking updated');
    fetchAll();
  };

  const openAddForm = () => {
    setEditingServiceId(null);
    setServiceError('');
    setServiceForm({
      ...emptyServiceForm,
      city: user?.location?.city || userLocation?.city || '',
      state: user?.location?.state || userLocation?.state || ''
    });
    setShowServiceForm(true);
  };

  const openEditForm = (service) => {
    setEditingServiceId(service._id);
    setServiceError('');
    setServiceForm({
      title: service.title || '',
      description: service.description || '',
      category: service.category || 'Electrician',
      price: String(service.price ?? ''),
      priceUnit: service.priceUnit || 'per_visit',
      city: service.location?.city || '',
      state: service.location?.state || ''
    });
    setShowServiceForm(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setServiceError('');

    const title = serviceForm.title.trim();
    const description = serviceForm.description.trim();
    const city = serviceForm.city.trim();
    const price = Number(serviceForm.price);

    if (!title || !description || !city) {
      setServiceError('Title, description, and city are required.');
      return;
    }
    if (title.length > 100 || description.length > 1000 || city.length > 100 || serviceForm.state.trim().length > 100) {
      setServiceError('Some fields exceed their maximum length.');
      return;
    }
    if (serviceForm.price === '' || !Number.isFinite(price) || price < 0) {
      setServiceError('Enter a valid non-negative price.');
      return;
    }

    setSavingService(true);

    const payload = {
      title,
      description,
      category: serviceForm.category,
      price,
      priceUnit: serviceForm.priceUnit,
      location: {
        city,
        state: serviceForm.state.trim(),
        ...(userLocation?.lat && userLocation?.lng && !editingServiceId
          ? { lat: userLocation.lat, lng: userLocation.lng }
          : {})
      }
    };

    try {
      if (editingServiceId) {
        await API.put(`/services/${editingServiceId}`, payload);
        toast.success('Service updated');
      } else {
        await API.post('/services', payload);
        toast.success('Service added');
      }
      setShowServiceForm(false);
      setEditingServiceId(null);
      setServiceForm(emptyServiceForm);
      fetchAll();
    } catch (error) {
      setServiceError(error.response?.data?.message || 'Failed to save service');
    } finally {
      setSavingService(false);
    }
  };

  const confirmDeleteService = async () => {
    if (!deletingService) return;
    try {
      await API.delete(`/services/${deletingService._id}`);
      toast.success('Service deleted');
      setDeletingService(null);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete service');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <DashboardLayout
      activeTab={activeTab}
      navigation={dashboardNavigation}
      onTabChange={setActiveTab}
      subtitle={`Welcome back, ${user?.name || 'there'} · Provider workspace`}
    >
      {stats && (
        <div className="dashboard-metrics-grid">
          <DashboardMetricCard icon={HiClipboardCheck} label="Total jobs" value={stats.totalBookings} note={`${stats.totalServices} services listed`} />
          <DashboardMetricCard icon={HiClock} label="Pending requests" value={stats.pendingRequests} />
          <DashboardMetricCard icon={HiCheckCircle} label="Completed jobs" value={stats.completedJobs} />
          <DashboardMetricCard icon={HiCash} label="Total earnings" value={formatDashboardCurrency(stats.totalEarnings)} note={`★ ${stats.avgRating || '0.0'} average rating`} />
        </div>
      )}

      {activeTab === 'overview' && (
        <>
          <div className="dashboard-overview-grid">
            <MonthlyTrend
              title="Earnings activity"
              caption="Completed payments over the past six months"
              records={earnings.payments || []}
              getDate={payment => payment.createdAt}
              getValue={payment => payment.amount}
              currency
            />
            <StatusBreakdown
              title="Request status"
              items={Object.entries(statusColors).map(([status, colors]) => ({
                label: status.replace('_', ' ').replace(/^\w/, letter => letter.toUpperCase()),
                value: bookings.filter(booking => booking.status === status).length,
                color: colors.text,
              }))}
            />
          </div>
          <section className="dashboard-panel">
            <div className="dashboard-section-heading">
              <h2>Booking Requests</h2>
              <button type="button" className="dashboard-text-button" onClick={() => setActiveTab('requests')}>
                View all
              </button>
            </div>
            {bookings.length === 0 ? (
              <div className="dashboard-empty">No booking requests yet. Your new requests will appear here.</div>
            ) : bookings.slice(0, 6).map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <div
                  key={booking._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    borderBottom: '1px solid var(--border-color)',
                    padding: '0.65rem 0'
                  }}
                >
                  <button
                    type="button"
                    className="dashboard-recent-row"
                    style={{ flex: 1, minWidth: '220px', borderBottom: 0, padding: '0.35rem 0.5rem' }}
                    onClick={() => setActiveTab('requests')}
                  >
                    <div className="dashboard-recent-main">
                      <strong>{booking.service?.title || 'Service'}</strong>
                      <span>
                        {booking.customer?.name || 'Customer'} · {new Date(booking.date).toLocaleDateString()} · {booking.timeSlot}
                      </span>
                    </div>
                    <div className="dashboard-recent-meta">
                      <span
                        className="dashboard-status-pill"
                        style={{ background: sc.bg, borderColor: sc.border, color: sc.text }}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                      <span className="dashboard-recent-value">₹{booking.totalPrice}</span>
                    </div>
                  </button>
                  {booking.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button onClick={() => handleStatusUpdate(booking._id, 'confirmed')} className="btn-success" style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}>
                        Accept
                      </button>
                      <button onClick={() => setCancellingBooking(booking)} className="btn-danger" style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}>
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

      {activeTab === 'requests' && (
        <div className="dashboard-tab-content">
          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>No booking requests yet</p>
            </div>
          ) : (
            bookings.map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <div key={booking._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{booking.service?.title || 'Service'}</h3>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '8px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          background: sc.bg,
                          border: `1px solid ${sc.border}`,
                          color: sc.text,
                          textTransform: 'uppercase'
                        }}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <span>{booking.customer?.name}</span>
                        <span>{booking.customer?.phone || 'N/A'}</span>
                        <span>{new Date(booking.date).toLocaleDateString()}</span>
                        <span>{booking.timeSlot}</span>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{booking.totalPrice}</span>
                      </div>
                      {booking.address && (
                        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.address}</p>
                      )}
                      {booking.notes && (
                        <p style={{ marginTop: '0.3rem', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{booking.notes}"</p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {booking.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatusUpdate(booking._id, 'confirmed')} className="btn-success">Accept</button>
                          <button onClick={() => setCancellingBooking(booking)} className="btn-danger">Reject</button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button onClick={() => handleStatusUpdate(booking._id, 'in_progress')} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                          Start Work
                        </button>
                      )}
                      {booking.status === 'in_progress' && (
                        <button onClick={() => handleStatusUpdate(booking._id, 'completed')} className="btn-success">
                          Mark Complete
                        </button>
                      )}
                      {['pending', 'confirmed'].includes(booking.status) && (
                        <button
                          onClick={() => setEditingBooking(booking)}
                          className="btn-secondary"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                          <HiPencil /> Edit
                        </button>
                      )}
                      {['confirmed', 'in_progress'].includes(booking.status) && (
                        <button
                          onClick={() => setCancellingBooking(booking)}
                          className="btn-danger"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                          <HiX /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'services' && (
        <div>
          <button onClick={openAddForm} className="btn-primary" style={{ marginBottom: '1.5rem' }}>
            <HiPlus /> Add New Service
          </button>

          {showServiceForm && (
            <div className="card animate-slideUp" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>{editingServiceId ? 'Edit Service' : 'New Service'}</h3>
                <button onClick={() => setShowServiceForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.3rem' }}>
                  <HiX />
                </button>
              </div>

              {serviceError && (
                <div style={{ background: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.24)', borderRadius: '10px', padding: '0.65rem', marginBottom: '1rem', color: 'var(--danger)', fontSize: '0.85rem' }}>
                  {serviceError}
                </div>
              )}

              <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-grid-2">
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Title</label>
                    <input type="text" className="input-field" placeholder="e.g. Home Wiring" value={serviceForm.title} onChange={e => setServiceForm({ ...serviceForm, title: e.target.value })} required maxLength={100} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Category</label>
                    <select className="input-field" value={serviceForm.category} onChange={e => setServiceForm({ ...serviceForm, category: e.target.value })} required>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Description</label>
                  <textarea className="input-field" rows={3} placeholder="Describe your service..." value={serviceForm.description} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} required maxLength={1000} style={{ resize: 'vertical' }} />
                </div>
                <div className="form-grid-4">
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Price (₹)</label>
                    <input type="number" className="input-field" placeholder="500" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })} onKeyDown={blockInvalidNumberKeys} required min="0" step="any" inputMode="decimal" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Price Unit</label>
                    <select className="input-field" value={serviceForm.priceUnit} onChange={e => setServiceForm({ ...serviceForm, priceUnit: e.target.value })} required>
                      <option value="per_visit">Per Visit</option>
                      <option value="per_hour">Per Hour</option>
                      <option value="per_job">Per Job</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>City</label>
                    <input type="text" className="input-field" placeholder="Mumbai" value={serviceForm.city} onChange={e => setServiceForm({ ...serviceForm, city: e.target.value })} required maxLength={100} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>State</label>
                    <input type="text" className="input-field" placeholder="Maharashtra" value={serviceForm.state} onChange={e => setServiceForm({ ...serviceForm, state: e.target.value })} maxLength={100} />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={savingService} style={{ width: '100%', justifyContent: 'center', opacity: savingService ? 0.7 : 1 }}>
                  {savingService ? 'Saving...' : editingServiceId ? 'Save Changes' : 'Add Service'}
                </button>
              </form>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myServices.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No services yet. Add your first service above!</p>
              </div>
            ) : (
              myServices.map(service => (
                <div key={service._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{service.title}</h3>
                        <span className="badge badge-primary">{service.category}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{service.price}/{service.priceUnit.replace('per_', '')}</span>
                        <span>{service.location?.city || 'N/A'}</span>
                        <span>★ {service.avgRating?.toFixed(1) || '0.0'} ({service.totalReviews || 0})</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => openEditForm(service)}
                        style={{
                          background: 'rgba(18, 48, 74, 0.12)',
                          border: '1px solid rgba(18, 48, 74, 0.3)',
                          color: 'var(--primary-light)',
                          borderRadius: '10px',
                          padding: '0.5rem 0.7rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="Edit service"
                      >
                        <HiPencil />
                      </button>
                      <button
                        onClick={() => setDeletingService(service)}
                        style={{
                          background: 'rgba(13, 148, 136, 0.1)',
                          border: '1px solid rgba(13, 148, 136, 0.25)',
                          color: 'var(--danger)',
                          borderRadius: '10px',
                          padding: '0.5rem 0.7rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="Delete service"
                      >
                        <HiTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'earnings' && (
        <div>
          <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>Total Earnings</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-light)' }}>
              ₹{earnings.totalEarnings || 0}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(!earnings.payments || earnings.payments.length === 0) ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No earnings yet. Complete jobs to start earning!</p>
              </div>
            ) : (
              earnings.payments.map(payment => (
                <div key={payment._id} className="card animate-fadeIn" style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{payment.booking?.service?.title || 'Service'}</h4>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {new Date(payment.createdAt).toLocaleDateString()} • {payment.booking?.customer?.name || 'Customer'}
                      </span>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--success)' }}>+₹{payment.amount}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="dashboard-tab-content">
          <div className="card" style={{ marginBottom: '1rem', textAlign: 'center', padding: '1.75rem' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Average Rating</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fbbf24' }}>
              ★ {stats?.avgRating || '0.0'}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'}
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>No customer reviews yet. Completed jobs can receive feedback!</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <strong>{review.customer?.name || 'Customer'}</strong>
                    <StarRating rating={review.rating} size="0.85rem" />
                    {review.service?.title && (
                      <span className="badge badge-primary">{review.service.title}</span>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {review.comment}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Delete Service Confirmation Modal */}
      {deletingService && (
        <div className="modal-overlay" onClick={() => setDeletingService(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Delete Service?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Are you sure you want to permanently delete <strong>{deletingService.title}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setDeletingService(null)} style={{ padding: '0.55rem 1.1rem', fontSize: '0.85rem' }}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDeleteService}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {cancellingBooking && (
        <div className="modal-overlay" onClick={() => setCancellingBooking(null)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: '420px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              {cancellingBooking.status === 'pending' ? 'Reject Booking Request?' : 'Cancel Booking?'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Cancel the booking request for <strong>{cancellingBooking.service?.title || 'this service'}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setCancellingBooking(null)} style={{ padding: '0.55rem 1.1rem', fontSize: '0.85rem' }}>
                Keep Booking
              </button>
              <button className="btn-danger" onClick={confirmCancelBooking}>
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {editingBooking && (
        <BookingEditModal
          booking={editingBooking}
          onClose={() => setEditingBooking(null)}
          onSuccess={handleBookingEditSuccess}
        />
      )}
    </DashboardLayout>
  );
};

export default ProviderDashboard;
