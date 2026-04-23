import { HiStar } from 'react-icons/hi';

const StarRating = ({ rating, size = '1rem', showCount = false, count = 0 }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(
        <HiStar key={i} style={{ color: '#fbbf24', fontSize: size }} />
      );
    } else if (i === fullStars + 1 && hasHalf) {
      stars.push(
        <div key={i} style={{ position: 'relative', display: 'inline-flex', fontSize: size }}>
          <HiStar style={{ color: '#374151' }} />
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '50%',
            overflow: 'hidden'
          }}>
            <HiStar style={{ color: '#fbbf24', fontSize: size }} />
          </div>
        </div>
      );
    } else {
      stars.push(
        <HiStar key={i} style={{ color: '#374151', fontSize: size }} />
      );
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
      {stars}
      {showCount && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
          ({count})
        </span>
      )}
    </div>
  );
};

export default StarRating;
