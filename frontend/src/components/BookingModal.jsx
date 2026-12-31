import { useState, useRef } from 'react';
import { HiX, HiCalendar, HiClock, HiCash, HiLocationMarker } from 'react-icons/hi';
import { Calendar, FileText, CheckCircle2, MapPin, Car } from 'lucide-react';
import API from '../api/axios';

const timeSlots = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM'
];

const getTomorrowLocal = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const BookingModal = ({ service, userLocation, onClose, onSuccess }) => {
  const dateInputRef = useRef(null);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState(userLocation?.fullAddress || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const surcharge = service.distanceSurcharge || 0;
  const totalPrice = service.price + surcharge;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!date || !timeSlot) {
      setError('Please select a date and time slot');
      return;
    }

    setLoading(true);
    try {
      const body = {
        serviceId: service._id,
        date,
        timeSlot,
        notes,
        address
      };

      // Send user coordinates for distance surcharge calculation on backend
      if (userLocation?.lat && userLocation?.lng) {
        body.userLat = userLocation.lat;
        body.userLng = userLocation.lng;
      }

      const res = await API.post('/bookings', body);
      onSuccess(res.data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const minDate = getTomorrowLocal();

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    input.focus();
    try {
      input.showPicker?.();
    } catch {
      // Fallback: focus already lets the browser open the picker
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Calendar size={20} color="var(--primary-light)" /> Book Service
          </h2>
          <button onClick={onClose} style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '1.5rem',
            cursor: 'pointer'
          }}>
            <HiX />
          </button>
        </div>

        {/* Service Summary */}
        <div style={{
          background: 'var(--bg-surface)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.5rem',
          border: '1px solid var(--border-color)'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.3rem' }}>{service.title}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <HiCash style={{ color: 'var(--accent-light)' }} />
              ₹{service.price}
            </span>
            <span className="badge badge-primary">{service.category}</span>
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 38, 38, 0.08)',
            border: '1px solid rgba(220, 38, 38, 0.24)',
            borderRadius: '10px',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: 'var(--danger)',
            fontSize: '0.85rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Date */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <HiCalendar /> Date
            </label>
            <div className="date-picker-wrapper">
              <input
                ref={dateInputRef}
                type="date"
                className="input-field"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onClick={openDatePicker}
                min={minDate}
                required
              />
              <button
                type="button"
                className="date-picker-trigger"
                onClick={openDatePicker}
                aria-label="Open calendar"
              >
                <Calendar size={17} />
              </button>
            </div>
          </div>

          {/* Time Slot */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <HiClock /> Time Slot
            </label>
            <select
              className="input-field"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              <option value="">Select time slot</option>
              {timeSlots.map(slot => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>

          {/* Address */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                <HiLocationMarker /> Address
              </label>
              {userLocation?.fullAddress && address !== userLocation.fullAddress && (
                <button
                  type="button"
                  onClick={() => setAddress(userLocation.fullAddress)}
                  style={{
                    background: 'rgba(13, 148, 136, 0.1)',
                    border: '1px solid rgba(13, 148, 136, 0.25)',
                    color: 'var(--accent-light)',
                    borderRadius: '8px',
                    padding: '0.2rem 0.6rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <MapPin size={13} /> Use Current Location
                </button>
              )}
            </div>
            <input
              type="text"
              className="input-field"
              placeholder="Enter your address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              maxLength={500}
            />
            {address && userLocation?.fullAddress === address && (
              <div style={{ fontSize: '0.7rem', color: 'var(--success)', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <CheckCircle2 size={13} /> Auto-filled from your GPS location
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <FileText size={15} /> Notes (optional)
            </label>
            <textarea
              className="input-field"
              rows={3}
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Price Breakdown */}
          <div style={{
            background: 'var(--bg-surface)',
            borderRadius: '12px',
            padding: '1rem',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: surcharge > 0 ? '0.5rem' : 0 }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Service Fee</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>₹{service.price}</span>
            </div>

            {surcharge > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ color: '#fbbf24', fontWeight: 500, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Car size={14} /> Travel Charge
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      ({service.distance} km)
                    </span>
                  </span>
                  <span style={{ fontWeight: 600, color: '#fbbf24' }}>+₹{surcharge}</span>
                </div>

                <div style={{
                  height: '1px',
                  background: 'var(--border-color)',
                  margin: '0.5rem 0'
                }} />
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Total</span>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent-light)' }}>₹{totalPrice}</span>
            </div>
          </div>

          {/* Distance info banner */}
          {service.distance !== null && service.distance !== undefined && (
            <div style={{
              padding: '0.6rem 0.9rem',
              borderRadius: '10px',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              ...(surcharge > 0
                ? { background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', color: '#fbbf24' }
                : { background: 'rgba(13, 148, 136, 0.08)', border: '1px solid rgba(13, 148, 136, 0.2)', color: 'var(--accent-light)' }
              )
            }}>
              <MapPin size={14} style={{ flexShrink: 0 }} /> Provider is {service.distance < 1 ? 'less than 1' : service.distance} km from your location
              {surcharge === 0 && ' — No extra travel charge!'}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '0.9rem',
              fontSize: '1rem',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Booking...' : <><CheckCircle2 size={18} /> Confirm Booking — ₹{totalPrice}</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
