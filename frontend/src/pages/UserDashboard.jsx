import { useState, useEffect, useCallback } from 'react';
import { HiClipboardCheck, HiCash, HiClock, HiCheckCircle, HiXCircle, HiX, HiStar } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReviewForm from '../components/ReviewForm';
import LoadingSpinner from '../components/LoadingSpinner';

const statusColors = {
  pending: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24' },
  confirmed: { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)', text: '#60a5fa' },
  in_progress: { bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.3)', text: '#a78bfa' },
  completed: { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)', text: '#34d399' },
  cancelled: { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)', text: '#f87171' },
};

const paymentMethods = [
  { value: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'net_banking', label: 'Net Banking' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'cash', label: 'Cash on Service' },
];

const UserDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const [reviewingBooking, setReviewingBooking] = useState(null);
  const [payingBooking, setPayingBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(null);

  const fetchAll = useCallback(async () => {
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
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAll();
  }, [fetchAll]);

  const confirmCancel = async () => {
    if (!cancellingBooking) return;
    try {
      await API.put(`/bookings/${cancellingBooking._id}/status`, { status: 'cancelled' });
      toast.success('Booking cancelled');
      setCancellingBooking(null);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payingBooking) return;
    setPaying(true);
    try {
      await API.post('/payments/create', { bookingId: payingBooking._id, method: paymentMethod });
      toast.success('Payment completed successfully!');
      setPayingBooking(null);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const handleReviewSuccess = () => {
    setReviewingBooking(null);
    toast.success('Thanks for sharing your review!');
    fetchAll();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <div className="animate-fadeIn" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
          Welcome, <span className="gradient-text">{user?.name}</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your bookings and payments</p>
      </div>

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
              <div style={{ fontSize: '1.5rem', color: stat.color, marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>{stat.icon}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: stat.color }}>{stat.value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500, marginTop: '0.25rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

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
          { key: 'bookings', label: 'Bookings' },
          { key: 'payments', label: 'Payments' }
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

      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>No bookings yet. Browse services to get started!</p>
            </div>
          ) : (
            bookings.map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <div key={booking._id} className="card animate-fadeIn" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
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
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {booking.status.replace('_', ' ')}
                        </span>
                        {booking.isPaid && (
                          <span className="badge badge-success">Paid</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <span>{new Date(booking.date).toLocaleDateString()}</span>
                        <span>{booking.timeSlot}</span>
                        <span>{booking.provider?.name}</span>
                        <span style={{ fontWeight: 700, color: 'var(--accent-light)' }}>₹{booking.totalPrice}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      {booking.status === 'pending' && (
                        <button
                          onClick={() => setCancellingBooking(booking)}
                          className="btn-danger"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                          <HiXCircle /> Cancel
                        </button>
                      )}
                      {['confirmed', 'completed'].includes(booking.status) && !booking.isPaid && (
                        <button
                          onClick={() => { setPayingBooking(booking); setPaymentMethod('upi'); }}
                          className="btn-success"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                          <HiCash /> Pay ₹{booking.totalPrice}
                        </button>
                      )}
                      {booking.status === 'completed' && !booking.hasReview && (
                        <button
                          onClick={() => setReviewingBooking(reviewingBooking === booking._id ? null : booking._id)}
                          className="btn-secondary"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                        >
                          <HiStar /> Review
                        </button>
                      )}
                      {booking.status === 'completed' && booking.hasReview && (
                        <span className="badge badge-info">Reviewed</span>
                      )}
                    </div>
                  </div>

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

      {activeTab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {payments.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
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
                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                      <span>{payment.transactionId}</span>
                      <span>{new Date(payment.createdAt).toLocaleDateString()}</span>
                      <span style={{ textTransform: 'uppercase' }}>{payment.method.replace('_', ' ')}</span>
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

      {/* Payment Modal */}
      {payingBooking && (
        <div className="modal-overlay" onClick={() => setPayingBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Complete Payment</h2>
              <button onClick={() => setPayingBooking(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.4rem', cursor: 'pointer' }}>
                <HiX />
              </button>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
              <div style={{ fontWeight: 700 }}>{payingBooking.service?.title}</div>
              <div style={{ color: 'var(--accent-light)', fontSize: '1.35rem', fontWeight: 900, marginTop: '0.35rem' }}>
                ₹{payingBooking.totalPrice}
              </div>
            </div>
            <form onSubmit={handlePaySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                  Payment Method
                </label>
                <select className="input-field" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  {paymentMethods.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary" disabled={paying} style={{ justifyContent: 'center', width: '100%' }}>
                {paying ? 'Processing...' : `Pay ₹${payingBooking.totalPrice}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancellingBooking && (
        <div className="modal-overlay" onClick={() => setCancellingBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Cancel Booking?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Are you sure you want to cancel your booking for <strong>{cancellingBooking.service?.title}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setCancellingBooking(null)} style={{ padding: '0.55rem 1.1rem', fontSize: '0.85rem' }}>
                Keep Booking
              </button>
              <button className="btn-danger" onClick={confirmCancel}>
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
