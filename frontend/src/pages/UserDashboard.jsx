import { useState, useEffect } from 'react';
import { HiClipboardCheck, HiCash, HiClock, HiCheckCircle, HiXCircle, HiEye } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../components/ReviewForm';
import LoadingSpinner from '../components/LoadingSpinner';

const statusColors = {
  pending: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24' },
  confirmed: { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)', text: '#60a5fa' },
  in_progress: { bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.3)', text: '#a78bfa' },
  completed: { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)', text: '#34d399' },
  cancelled: { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)', text: '#f87171' },
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const [reviewingBooking, setReviewingBooking] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, bookingsRes, paymentsRes] = await Promise.all([
        API.get('/dashboard/user-stats'),
        API.get('/bookings/my-bookings'),
        API.get('/payments/history')
      ]);
      setStats(statsRes.data.stats);
      setBookings(bookingsRes.data.bookings);
      setPayments(paymentsRes.data.payments);
    } catch (error) {
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await API.put(`/bookings/${bookingId}/status`, { status: 'cancelled' });
      fetchAll();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel');
    }
  };

  const handlePay = async (bookingId) => {
    try {
      await API.post('/payments/create', { bookingId, method: 'card' });
      fetchAll();
      alert('✅ Payment successful!');
    } catch (error) {
      alert(error.response?.data?.message || 'Payment failed');
    }
  };

  const handleReviewSuccess = () => {
    setReviewingBooking(null);
    fetchAll();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      {/* Header */}
      <div className="animate-fadeIn" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
          👋 Welcome, <span className="gradient-text">{user?.name}</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your bookings and payments</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="stagger" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          {[
            { icon: <HiClipboardCheck />, label: 'Total Bookings', value: stats.totalBookings, color: 'var(--primary-light)' },
            { icon: <HiClock />, label: 'Active', value: stats.activeBookings, color: '#fbbf24' },
            { icon: <HiCheckCircle />, label: 'Completed', value: stats.completedBookings, color: 'var(--success)' },
            { icon: <HiCash />, label: 'Total Spent', value: `₹${stats.totalSpent}`, color: 'var(--accent-light)' },
          ].map((stat, i) => (
            <div key={i} className="card animate-fadeIn" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', color: stat.color, marginBottom: '0.5rem' }}>{stat.icon}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: stat.color }}>{stat.value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500, marginTop: '0.25rem' }}>{stat.label}</div>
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
        width: 'fit-content'
      }}>
        {[
          { key: 'bookings', label: '📋 Bookings' },
          { key: 'payments', label: '💳 Payments' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              border: 'none',
              fontSize: '0.9rem',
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

      {/* Bookings List */}
      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
              <p style={{ color: 'var(--text-muted)' }}>No bookings yet. Browse services to get started!</p>
            </div>
          ) : (
            bookings.map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <div key={booking._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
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
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <span>📅 {new Date(booking.date).toLocaleDateString()}</span>
                        <span>🕐 {booking.timeSlot}</span>
                        <span>👤 {booking.provider?.name}</span>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{booking.totalPrice}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {booking.status === 'pending' && (
                        <button onClick={() => handleCancel(booking._id)} className="btn-danger">
                          <HiXCircle /> Cancel
                        </button>
                      )}
                      {['confirmed', 'completed'].includes(booking.status) && !booking.isPaid && (
                        <button onClick={() => handlePay(booking._id)} className="btn-success">
                          <HiCash /> Pay ₹{booking.totalPrice}
                        </button>
                      )}
                      {booking.status === 'completed' && (
                        <button
                          onClick={() => setReviewingBooking(reviewingBooking === booking._id ? null : booking._id)}
                          className="btn-secondary"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                        >
                          ⭐ Review
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Review Form */}
                  {reviewingBooking === booking._id && (
                    <div style={{ marginTop: '1rem' }}>
                      <ReviewForm bookingId={booking._id} onSuccess={handleReviewSuccess} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Payments List */}
      {activeTab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {payments.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💳</div>
              <p style={{ color: 'var(--text-muted)' }}>No payments yet</p>
            </div>
          ) : (
            payments.map(payment => (
              <div key={payment._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                      {payment.booking?.service?.title || 'Service'}
                    </h4>
                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      <span>🆔 {payment.transactionId}</span>
                      <span>📅 {new Date(payment.createdAt).toLocaleDateString()}</span>
                      <span>💳 {payment.method}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--accent-light)' }}>₹{payment.amount}</div>
                    <span className={`badge badge-${payment.status === 'completed' ? 'success' : 'warning'}`}>
                      {payment.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
