import { useState, useRef } from 'react';
import { HiCalendar, HiClock, HiLocationMarker, HiX } from 'react-icons/hi';
import { Calendar } from 'lucide-react';
import API from '../api/axios';

const timeSlots = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
];

const toDateInputValue = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().slice(0, 10);
};

const getTomorrow = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const BookingEditModal = ({ booking, onClose, onSuccess }) => {
  const dateInputRef = useRef(null);
  const [date, setDate] = useState(toDateInputValue(booking.date));
  const [timeSlot, setTimeSlot] = useState(booking.timeSlot || '');
  const [address, setAddress] = useState(booking.address || '');
  const [notes, setNotes] = useState(booking.notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await API.put(`/bookings/${booking._id}`, { date, timeSlot, address, notes });
      onSuccess();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={saving ? undefined : onClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Edit Booking</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              {booking.service?.title || 'Service'}
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close edit booking dialog" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.4rem', cursor: 'pointer' }}>
            <HiX />
          </button>
        </div>

        {error && (
          <div role="alert" style={{ background: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.24)', borderRadius: '10px', padding: '0.75rem', marginBottom: '1rem', color: 'var(--danger)', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="booking-edit-date" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
              <HiCalendar /> Date
            </label>
            <div className="date-picker-wrapper">
              <input
                ref={dateInputRef}
                id="booking-edit-date"
                className="input-field"
                type="date"
                min={getTomorrow()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                onClick={openDatePicker}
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

          <div>
            <label htmlFor="booking-edit-time" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
              <HiClock /> Time Slot
            </label>
            <select id="booking-edit-time" className="input-field" value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="booking-edit-address" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
              <HiLocationMarker /> Service Address
            </label>
            <input id="booking-edit-address" className="input-field" type="text" maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} />
          </div>

          <div>
            <label htmlFor="booking-edit-notes" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
              Notes
            </label>
            <textarea id="booking-edit-notes" className="input-field" rows={3} maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} style={{ resize: 'vertical' }} />
          </div>

          <button type="submit" className="btn-primary" disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
            {saving ? 'Saving...' : 'Save Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingEditModal;
