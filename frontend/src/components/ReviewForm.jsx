import { useState } from 'react';
import { HiStar } from 'react-icons/hi';
import { Star, Send } from 'lucide-react';
import API from '../api/axios';

const ReviewForm = ({ bookingId, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a review');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await API.post('/reviews', {
        bookingId,
        rating,
        comment: comment.trim()
      });
      onSuccess(res.data.review);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{
      background: 'var(--bg-surface)',
      borderRadius: '14px',
      padding: '1.25rem',
      border: '1px solid var(--border-color)'
    }}>
      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Star size={16} color="#fbbf24" fill="#fbbf24" /> Rate this service
      </h4>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '8px',
          padding: '0.6rem',
          marginBottom: '1rem',
          color: '#f87171',
          fontSize: '0.8rem'
        }}>
          {error}
        </div>
      )}

      {/* Star Selection */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem', cursor: 'pointer' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <HiStar
            key={star}
            style={{
              fontSize: '2rem',
              color: star <= (hoverRating || rating) ? '#fbbf24' : '#374151',
              transition: 'all 0.15s ease',
              transform: star <= (hoverRating || rating) ? 'scale(1.1)' : 'scale(1)'
            }}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => setRating(star)}
          />
        ))}
        {rating > 0 && (
          <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', alignSelf: 'center' }}>
            {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Very Good' : 'Excellent'}
          </span>
        )}
      </div>

      {/* Comment */}
      <textarea
        className="input-field"
        rows={3}
        placeholder="Write your review..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        style={{ resize: 'vertical', marginBottom: '1rem' }}
      />

      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
      >
        {loading ? 'Submitting...' : <><Send size={15} /> Submit Review</>}
      </button>
    </form>
  );
};

export default ReviewForm;
