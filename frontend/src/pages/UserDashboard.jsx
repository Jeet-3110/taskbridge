import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiClipboardCheck, HiCash, HiClock, HiCheckCircle, HiXCircle, HiX, HiStar, HiViewGrid, HiPencil } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReviewForm from '../components/ReviewForm';
import BookingEditModal from '../components/BookingEditModal';
import LoadingSpinner from '../components/LoadingSpinner';
import DashboardLayout, { DashboardMetricCard } from '../components/DashboardLayout';
import { MonthlyTrend, StatusBreakdown } from '../components/DashboardCharts';
import { formatDashboardCurrency } from '../components/DashboardUtils';

const statusColors = {
  pending: { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24' },
  confirmed: { bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.3)', text: 'var(--primary-light)' },
  in_progress: { bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.3)', text: 'var(--primary-light)' },
  completed: { bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.3)', text: 'var(--success)' },
  cancelled: { bg: 'rgba(220, 38, 38, 0.1)', border: 'rgba(220, 38, 38, 0.3)', text: 'var(--danger)' },
};

const paymentMethods = [
  { value: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'net_banking', label: 'Net Banking' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'cash', label: 'Cash on Service' },
];

const isBookingEditableToday = (booking) => {
  if (typeof booking.canCustomerEdit === 'boolean') return booking.canCustomerEdit;
  if (!['pending', 'confirmed'].includes(booking.status) || !booking.createdAt) return false;
  const created = new Date(booking.createdAt);
  const now = new Date();
  return created.getFullYear() === now.getFullYear()
    && created.getMonth() === now.getMonth()
    && created.getDate() === now.getDate();
};

const dashboardNavigation = [
  { key: 'overview', label: 'Overview', icon: HiViewGrid },
  { key: 'bookings', label: 'Bookings', icon: HiClipboardCheck },
  { key: 'payments', label: 'Payments', icon: HiCash },
  { key: 'reviews', label: 'Reviews', icon: HiStar },
];

const UserDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();
  const validTabs = ['overview', 'bookings', 'payments', 'reviews'];
  const urlTab = searchParams.get('tab');
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTabState] = useState(validTabs.includes(urlTab) ? urlTab : 'overview');
  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true });
  };
  const [reviewingBooking, setReviewingBooking] = useState(null);
  const [payingBooking, setPayingBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);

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

  useEffect(() => {
    const onUpdated = () => fetchAll();
    window.addEventListener('bookings-updated', onUpdated);
    return () => window.removeEventListener('bookings-updated', onUpdated);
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

  const handleBookingEditSuccess = () => {
    setEditingBooking(null);
    toast.success('Booking updated');
    fetchAll();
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
    <DashboardLayout
      activeTab={activeTab}
      navigation={dashboardNavigation}
      onTabChange={setActiveTab}
      subtitle={`Welcome back, ${user?.name || 'there'} · Activity and payments in INR`}
    >
      {stats && (
        <div className="dashboard-metrics-grid">
          <DashboardMetricCard icon={HiClipboardCheck} label="Total bookings" value={stats.totalBookings} />
          <DashboardMetricCard icon={HiClock} label="Active bookings" value={stats.activeBookings} />
          <DashboardMetricCard icon={HiCheckCircle} label="Completed" value={stats.completedBookings} />
          <DashboardMetricCard icon={HiCash} label="Total spent" value={formatDashboardCurrency(stats.totalSpent)} />
        </div>
      )}

      {activeTab === 'overview' && (
        <>
          <div className="dashboard-overview-grid">
            <MonthlyTrend
              title="Booking activity"
              caption="Bookings over the past six months"
              records={bookings}
              getDate={booking => booking.date}
              getValue={() => 1}
            />
            <StatusBreakdown
              title="Booking status"
              items={Object.entries(statusColors).map(([status, colors]) => ({
                label: status.replace('_', ' ').replace(/^\w/, letter => letter.toUpperCase()),
                value: bookings.filter(booking => booking.status === status).length,
                color: colors.text,
              }))}
            />
          </div>
          <section className="dashboard-panel">
            <div className="dashboard-section-heading">
              <h2>Your Requests &amp; Bookings</h2>
              <button type="button" className="dashboard-text-button" onClick={() => setActiveTab('bookings')}>
                View all
              </button>
            </div>
            {bookings.length === 0 ? (
              <div className="dashboard-empty">No bookings yet. Browse services to get started.</div>
            ) : bookings.slice(0, 6).map(booking => {
              const sc = statusColors[booking.status] || statusColors.pending;
              return (
                <button
                  type="button"
                  className="dashboard-recent-row"
                  key={booking._id}
                  onClick={() => setActiveTab('bookings')}
                >
                  <div className="dashboard-recent-main">
                    <strong>{booking.service?.title || 'Service'}</strong>
                    <span>
                      {booking.provider?.name || 'Provider'} · {new Date(booking.date).toLocaleDateString()} · {booking.timeSlot || 'Time not set'}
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
              );
            })}
          </section>
        </>
      )}

      {activeTab === 'bookings' && (
        <div className="dashboard-tab-content">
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
                      {isBookingEditableToday(booking) && (
                        <button
                          onClick={() => setEditingBooking(booking)}
                          className="btn-secondary"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          title="Editable only on the day requested"
                        >
                          <HiPencil /> Edit
                        </button>
                      )}
                      {['pending', 'confirmed'].includes(booking.status) && !isBookingEditableToday(booking) && (
                        <span className="badge badge-warning" title="Requests can only be edited on the day they were created">
                          Edit closed
                        </span>
                      )}
                      {['pending', 'confirmed', 'in_progress'].includes(booking.status) && (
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
                          onClick={() => setReviewingBooking(booking)}
                          className="btn-secondary"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                        >
                          <HiStar /> Leave Feedback
                        </button>
                      )}
                      {booking.status === 'completed' && booking.hasReview && (
                        <span className="badge badge-info">Reviewed</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="dashboard-tab-content">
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

      {activeTab === 'reviews' && (
        <div className="dashboard-tab-content">
          {bookings.filter((b) => b.status === 'completed' && !b.hasReview).length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem' }}>
                Share Your Feedback
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {bookings.filter((b) => b.status === 'completed' && !b.hasReview).map((booking) => (
                  <div key={booking._id} className="dashboard-recent-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div className="dashboard-recent-main">
                      <strong>{booking.service?.title || 'Service'}</strong>
                      <span>{booking.provider?.name} · Completed {new Date(booking.date).toLocaleDateString()}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      onClick={() => setReviewingBooking(booking)}
                    >
                      <HiStar /> Leave Feedback
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Submitted Reviews
            </h3>
            {bookings.filter((b) => b.hasReview).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                You haven't reviewed any completed bookings yet.
              </p>
            ) : (
              bookings.filter((b) => b.hasReview).map((booking) => (
                <div key={booking._id} className="dashboard-recent-row">
                  <div className="dashboard-recent-main">
                    <strong>{booking.service?.title || 'Service'}</strong>
                    <span>{booking.provider?.name} · {new Date(booking.date).toLocaleDateString()}</span>
                  </div>
                  <span className="badge badge-success">Feedback Submitted</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Feedback / Review Modal */}
      {reviewingBooking && (
        <div className="modal-overlay" onClick={() => setReviewingBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Leave Feedback</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {reviewingBooking.service?.title || 'Service'} · {reviewingBooking.provider?.name}
                </p>
              </div>
              <button type="button" onClick={() => setReviewingBooking(null)} aria-label="Close review modal" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.4rem', cursor: 'pointer' }}>
                <HiX />
              </button>
            </div>
            <ReviewForm bookingId={reviewingBooking._id} onSuccess={handleReviewSuccess} />
          </div>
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
                <select className="input-field" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} required>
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

export default UserDashboard;
