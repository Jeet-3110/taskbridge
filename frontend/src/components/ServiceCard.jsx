import { Link } from 'react-router-dom';
import { HiStar, HiLocationMarker } from 'react-icons/hi';
import { Star, MapPin } from 'lucide-react';
import { CATEGORY_ICONS } from '../utils/categoryIcons';
import { Briefcase } from 'lucide-react';

const ServiceCard = ({ service }) => {
  const Icon = CATEGORY_ICONS[service.category] || Briefcase;

  return (
    <Link
      to={`/services/${service._id}`}
      style={{ textDecoration: 'none' }}
    >
      <div className="card" style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        padding: 0,
        cursor: 'pointer'
      }}>
        {/* Image / Gradient Header */}
        <div style={{
          height: '140px',
          background: `linear-gradient(135deg, ${getGradientColor(service.category)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem',
          color: 'white',
          position: 'relative'
        }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.18)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.2rem',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.18)'
          }}>
            <Icon size={34} strokeWidth={1.8} />
          </div>
          <span className="badge badge-primary" style={{
            position: 'absolute',
            top: '0.75rem',
            right: '0.75rem',
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            fontSize: '0.7rem'
          }}>
            {service.category}
          </span>
          {/* Distance badge */}
          {service.distance !== null && service.distance !== undefined && (
            <span style={{
              position: 'absolute',
              top: '0.75rem',
              left: '0.75rem',
              background: service._isLocal || service.distance <= 15
                ? 'rgba(16, 185, 129, 0.9)'
                : service.distance <= 50
                  ? 'rgba(245, 158, 11, 0.85)'
                  : 'rgba(239, 68, 68, 0.85)',
              backdropFilter: 'blur(10px)',
              color: 'white',
              fontSize: '0.68rem',
              fontWeight: 700,
              padding: '0.25rem 0.6rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              ...(service._isLocal || service.distance <= 15 ? { boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)' } : {})
            }}>
              {service._isLocal || service.distance <= 15
                ? <><Star size={11} fill="currentColor" /> LOCAL • {service.distance < 1 ? '<1' : service.distance} km</>
                : <><MapPin size={11} /> {service.distance} km</>}
            </span>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '0.5rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {service.title}
          </h3>

          <p style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            lineHeight: 1.5,
            marginBottom: '0.75rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {service.description}
          </p>

          {/* Provider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.75rem'
          }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'var(--gradient-1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'white'
            }}>
              {service.provider?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {service.provider?.name || 'Unknown'}
            </span>
          </div>

          {/* Footer */}
          <div style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <HiStar style={{ color: '#fbbf24', fontSize: '1rem' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {service.avgRating?.toFixed(1) || '0.0'}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                ({service.totalReviews || 0})
              </span>
            </div>

            {service.location?.city && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <HiLocationMarker />
                {service.location.city}
              </div>
            )}

            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontWeight: 800,
                fontSize: '1.05rem',
                color: 'var(--accent-light)'
              }}>
                ₹{service.price}
                <span style={{ fontSize: '0.65rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                  /{service.priceUnit === 'per_hour' ? 'hr' : service.priceUnit === 'per_visit' ? 'visit' : 'job'}
                </span>
              </div>
              {service.distanceSurcharge > 0 && (
                <div style={{ fontSize: '0.62rem', color: '#fbbf24', fontWeight: 600, marginTop: '0.15rem' }}>
                  +₹{service.distanceSurcharge} travel
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const getGradientColor = (category) => {
  const map = {
    'Electrician': '#f59e0b, #d97706',
    'Plumber': '#3b82f6, #2563eb',
    'Carpenter': '#a16207, #92400e',
    'Cleaner': '#10b981, #059669',
    'Tutor': '#8b5cf6, #7c3aed',
    'Mechanic': '#6b7280, #4b5563',
    'Painter': '#ec4899, #db2777',
    'Gardener': '#22c55e, #16a34a',
    'Cook': '#f97316, #ea580c',
    'Driver': '#06b6d4, #0891b2',
    'Pest Control': '#ef4444, #dc2626',
    'AC Repair': '#0ea5e9, #0284c7',
    'Appliance Repair': '#64748b, #475569',
    'Beauty & Salon': '#f472b6, #ec4899',
    'Fitness Trainer': '#a855f7, #9333ea',
    'Other': '#16a34a, #059669'
  };
  return map[category] || '#16a34a, #059669';
};

export default ServiceCard;
