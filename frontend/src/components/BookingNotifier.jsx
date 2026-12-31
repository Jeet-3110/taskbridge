import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar, Clock, CheckCircle2, XCircle, X } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const POLL_INTERVAL_MS = 8000;

const BookingNotifier = () => {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const initializedRef = useRef(false);
  const seenIdsRef = useRef(new Set());
  const seenStatusesRef = useRef(new Map());
  const [popup, setPopup] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    initializedRef.current = false;
    seenIdsRef.current = new Set();
    seenStatusesRef.current = new Map();
    setPopup(null);

    if (!isAuthenticated || !user?.role) return undefined;

    const endpoint = user.role === 'provider'
      ? '/bookings/provider-bookings'
      : '/bookings/my-bookings';

    const checkBookings = async () => {
      try {
        const res = await API.get(endpoint);
        const list = res.data?.bookings || [];

        if (!initializedRef.current) {
          list.forEach((b) => {
            seenIdsRef.current.add(b._id);
            seenStatusesRef.current.set(b._id, b.status);
          });
          initializedRef.current = true;
          return;
        }

        if (user.role === 'provider') {
          const incoming = list.find(
            (b) => b.status === 'pending' && !seenIdsRef.current.has(b._id)
          );
          if (incoming) {
            setPopup({ type: 'incoming', booking: incoming });
            toast.info(`New booking request from ${incoming.customer?.name || 'a customer'}!`);
            window.dispatchEvent(new CustomEvent('bookings-updated'));
          }
        } else {
          const changed = list.find((b) => {
            const prevStatus = seenStatusesRef.current.get(b._id);
            return prevStatus && prevStatus !== b.status;
          });
          if (changed) {
            setPopup({ type: 'status', booking: changed });
            toast.info(`Booking "${changed.service?.title || 'Service'}" is now ${changed.status.replace('_', ' ')}`);
            window.dispatchEvent(new CustomEvent('bookings-updated'));
          }
        }

        list.forEach((b) => {
          seenIdsRef.current.add(b._id);
          seenStatusesRef.current.set(b._id, b.status);
        });
      } catch {
        // Silent polling failure so the user isn't disrupted
      }
    };

    checkBookings();
    const timer = setInterval(checkBookings, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isAuthenticated, user?.id, user?.role, toast]);

  const handleGoToDashboard = () => {
    const target = user?.role === 'provider'
      ? '/provider-dashboard?tab=requests'
      : '/dashboard?tab=bookings';
    setPopup(null);
    navigate(target);
  };

  const handleProviderAction = async (status) => {
    if (!popup?.booking) return;
    setUpdating(true);
    try {
      await API.put(`/bookings/${popup.booking._id}/status`, { status });
      toast.success(`Booking ${status === 'confirmed' ? 'accepted' : 'rejected'}!`);
      seenStatusesRef.current.set(popup.booking._id, status);
      window.dispatchEvent(new CustomEvent('bookings-updated'));
      setPopup(null);
      navigate('/provider-dashboard?tab=requests');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update booking');
    } finally {
      setUpdating(false);
    }
  };

  if (!popup) return null;

  const { type, booking } = popup;

  return (
    <div className="request-popup-overlay" onClick={() => setPopup(null)}>
      <div className="request-popup-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'rgba(13, 148, 136, 0.18)',
              color: 'var(--accent)',
              display: 'grid',
              placeItems: 'center'
            }}>
              <Bell size={19} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                {type === 'incoming' ? 'New Booking Request!' : 'Booking Status Updated'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {type === 'incoming'
                  ? `From ${booking.customer?.name || 'Customer'}`
                  : `Status: ${booking.status.replace('_', ' ')}`}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPopup(null)}
            aria-label="Close notification"
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
          >
            <X size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoToDashboard}
          className="request-popup-summary"
          style={{ width: '100%', textAlign: 'left', cursor: 'pointer', color: 'inherit', fontFamily: 'inherit' }}
        >
          <strong style={{ fontSize: '0.96rem' }}>{booking.service?.title || 'Service'}</strong>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
            <Calendar size={14} /> {new Date(booking.date).toLocaleDateString()}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
            <Clock size={14} /> {booking.timeSlot}
          </span>
          <span style={{ fontWeight: 800, color: 'var(--accent)' }}>₹{booking.totalPrice}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click to open on dashboard</span>
        </button>

        {type === 'incoming' ? (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn-danger"
              disabled={updating}
              onClick={() => handleProviderAction('cancelled')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
            >
              <XCircle size={15} /> Reject
            </button>
            <button
              type="button"
              className="btn-success"
              disabled={updating}
              onClick={() => handleProviderAction('confirmed')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
            >
              <CheckCircle2 size={15} /> Accept
            </button>
            <button type="button" className="btn-primary" onClick={handleGoToDashboard}>
              Open Dashboard
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" onClick={() => setPopup(null)} style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}>
              Dismiss
            </button>
            <button type="button" className="btn-primary" onClick={handleGoToDashboard}>
              View on Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingNotifier;
