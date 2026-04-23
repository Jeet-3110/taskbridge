import { useState, useEffect } from 'react';
import { HiClipboardCheck, HiCash, HiStar, HiCheckCircle, HiClock, HiPlus, HiTrash, HiX } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const categories = ['Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Tutor', 'Mechanic', 'Painter', 'Gardener', 'Cook', 'Driver', 'Pest Control', 'AC Repair', 'Appliance Repair', 'Beauty & Salon', 'Fitness Trainer', 'Other'];

const statusColors = {
  pending: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24' },
  confirmed: { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)', text: '#60a5fa' },
  in_progress: { bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.3)', text: '#a78bfa' },
  completed: { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)', text: '#34d399' },
  cancelled: { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)', text: '#f87171' },
};

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');
  const [showAddService, setShowAddService] = useState(false);
  const [newService, setNewService] = useState({
    title: '', description: '', category: 'Electrician', price: '', priceUnit: 'per_visit', city: '', state: ''
  });
  const [addingService, setAddingService] = useState(false);
  const [serviceError, setServiceError] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, bookingsRes, servicesRes, earningsRes] = await Promise.all([
        API.get('/dashboard/provider-stats'),
        API.get('/bookings/provider-bookings'),
        API.get('/services/my/list'),
        API.get('/payments/earnings').catch(() => ({ data: { totalEarnings: 0, payments: [] } }))
      ]);
      setStats(statsRes.data.stats);
      setBookings(bookingsRes.data.bookings);
      setMyServices(servicesRes.data.services);
      setEarnings(earningsRes.data);
    } catch (error) {
      console.error('Provider dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await API.put(`/bookings/${bookingId}/status`, { status });
      fetchAll();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setServiceError('');
    setAddingService(true);
    try {
      await API.post('/services', {
        title: newService.title,
        description: newService.description,
        category: newService.category,
        price: Number(newService.price),
        priceUnit: newService.priceUnit,
        location: { city: newService.city, state: newService.state }
      });
      setShowAddService(false);
      setNewService({ title: '', description: '', category: 'Electrician', price: '', priceUnit: 'per_visit', city: '', state: '' });
      fetchAll();
    } catch (error) {
      setServiceError(error.response?.data?.message || 'Failed to add service');
    } finally {
      setAddingService(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await API.delete(`/services/${serviceId}`);
      fetchAll();
    } catch (error) {
      alert('Failed to delete service');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      {/* Header */}
      <div className="animate-fadeIn" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
          🛠️ Provider <span className="gradient-text">Dashboard</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}!</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="stagger" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          {[
            { icon: <HiClipboardCheck />, label: 'Total Jobs', value: stats.totalBookings, color: 'var(--primary-light)' },
            { icon: <HiClock />, label: 'Pending', value: stats.pendingRequests, color: '#fbbf24' },
            { icon: <HiCheckCircle />, label: 'Completed', value: stats.completedJobs, color: 'var(--success)' },
            { icon: <HiCash />, label: 'Earnings', value: `₹${stats.totalEarnings}`, color: 'var(--accent-light)' },
            { icon: <HiStar />, label: 'Rating', value: stats.avgRating || '0.0', color: '#fbbf24' },
          ].map((stat, i) => (
            <div key={i} className="card animate-fadeIn" style={{ textAlign: 'center', padding: '1.25rem' }}>
              <div style={{ fontSize: '1.3rem', color: stat.color, marginBottom: '0.35rem' }}>{stat.icon}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: stat.color }}>{stat.value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '1.5rem',
        background: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '0.3rem',
        border: '1px solid var(--border-color)',
        width: 'fit-content',
        flexWrap: 'wrap'
      }}>
        {[
          { key: 'requests', label: '📥 Requests' },
          { key: 'services', label: '🛠️ My Services' },
          { key: 'earnings', label: '💰 Earnings' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontFamily: 'Inter, sans-serif',
              ...(activeTab === tab.key
                ? { background: 'var(--gradient-1)', color: 'white' }
                : { background: 'transparent', color: 'var(--text-muted)' }
              )
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Job Requests */}
      {activeTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📥</div>
              <p style={{ color: 'var(--text-muted)' }}>No booking requests yet</p>
            </div>
          ) : (
            bookings.map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <div key={booking._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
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
                        <span>👤 {booking.customer?.name}</span>
                        <span>📞 {booking.customer?.phone || 'N/A'}</span>
                        <span>📅 {new Date(booking.date).toLocaleDateString()}</span>
                        <span>🕐 {booking.timeSlot}</span>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{booking.totalPrice}</span>
                      </div>
                      {booking.address && (
                        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {booking.address}</p>
                      )}
                      {booking.notes && (
                        <p style={{ marginTop: '0.3rem', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{booking.notes}"</p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {booking.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatusUpdate(booking._id, 'confirmed')} className="btn-success">✅ Accept</button>
                          <button onClick={() => handleStatusUpdate(booking._id, 'cancelled')} className="btn-danger">❌ Reject</button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button onClick={() => handleStatusUpdate(booking._id, 'in_progress')} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                          🔄 Start Work
                        </button>
                      )}
                      {booking.status === 'in_progress' && (
                        <button onClick={() => handleStatusUpdate(booking._id, 'completed')} className="btn-success">
                          ✅ Mark Complete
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

      {/* My Services */}
      {activeTab === 'services' && (
        <div>
          <button onClick={() => setShowAddService(!showAddService)} className="btn-primary" style={{ marginBottom: '1.5rem' }}>
            <HiPlus /> Add New Service
          </button>

          {/* Add Service Form */}
          {showAddService && (
            <div className="card animate-slideUp" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>➕ New Service</h3>
                <button onClick={() => setShowAddService(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.3rem' }}>
                  <HiX />
                </button>
              </div>

              {serviceError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', padding: '0.65rem', marginBottom: '1rem', color: '#f87171', fontSize: '0.85rem' }}>
                  {serviceError}
                </div>
              )}

              <form onSubmit={handleAddService} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Title</label>
                    <input type="text" className="input-field" placeholder="e.g. Home Wiring" value={newService.title} onChange={e => setNewService({ ...newService, title: e.target.value })} required />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Category</label>
                    <select className="input-field" value={newService.category} onChange={e => setNewService({ ...newService, category: e.target.value })}>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Description</label>
                  <textarea className="input-field" rows={3} placeholder="Describe your service..." value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} required style={{ resize: 'vertical' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Price (₹)</label>
                    <input type="number" className="input-field" placeholder="500" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} required min="0" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Price Unit</label>
                    <select className="input-field" value={newService.priceUnit} onChange={e => setNewService({ ...newService, priceUnit: e.target.value })}>
                      <option value="per_visit">Per Visit</option>
                      <option value="per_hour">Per Hour</option>
                      <option value="per_job">Per Job</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>City</label>
                    <input type="text" className="input-field" placeholder="Mumbai" value={newService.city} onChange={e => setNewService({ ...newService, city: e.target.value })} required />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>State</label>
                    <input type="text" className="input-field" placeholder="Maharashtra" value={newService.state} onChange={e => setNewService({ ...newService, state: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={addingService} style={{ width: '100%', justifyContent: 'center', opacity: addingService ? 0.7 : 1 }}>
                  {addingService ? '⏳ Adding...' : '✅ Add Service'}
                </button>
              </form>
            </div>
          )}

          {/* Services List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myServices.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛠️</div>
                <p style={{ color: 'var(--text-muted)' }}>No services yet. Add your first service above!</p>
              </div>
            ) : (
              myServices.map(service => (
                <div key={service._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{service.title}</h3>
                        <span className="badge badge-primary">{service.category}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{service.price}/{service.priceUnit.replace('per_', '')}</span>
                        <span>📍 {service.location?.city || 'N/A'}</span>
                        <span>⭐ {service.avgRating?.toFixed(1) || '0.0'} ({service.totalReviews || 0})</span>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteService(service._id)} style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      color: '#f87171',
                      borderRadius: '10px',
                      padding: '0.5rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      <HiTrash />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Earnings */}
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
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💰</div>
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
    </div>
  );
};

export default ProviderDashboard;
