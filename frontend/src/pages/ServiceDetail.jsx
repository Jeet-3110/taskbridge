import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { HiStar, HiLocationMarker, HiClock, HiCash, HiPhone, HiMail, HiArrowLeft } from 'react-icons/hi';
import { CheckCircle2, MapPin, Car, Star, User, Calendar, Ban, Navigation } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BookingModal from '../components/BookingModal';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import { getDirectionsUrl } from '../utils/mapLinks';

const ServiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, userLocation } = useAuth();
  const toast = useToast();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  const fetchService = useCallback(async () => {
    try {
      const params = {};
      if (userLocation?.lat && userLocation?.lng) {
        params.lat = userLocation.lat;
        params.lng = userLocation.lng;
      }
      const res = await API.get(`/services/${id}`, { params });
      setService(res.data.service);
    } catch (error) {
      console.error('Failed to fetch service:', error);
      navigate('/services');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, userLocation]);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await API.get(`/reviews/service/${id}`);
      setReviews(res.data.reviews);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchService();
    fetchReviews();
  }, [fetchService, fetchReviews]);

  const handleBookingSuccess = (booking) => {
    setShowBooking(false);
    setCreatedBooking(booking);
    toast.success('Booking request sent successfully!');
  };

  if (loading) return <LoadingSpinner />;
  if (!service) return null;

  const provider = service.provider;
  const directionsUrl = getDirectionsUrl(service.location, userLocation)
    || getDirectionsUrl(provider?.location, userLocation);

  return (
    <div style={{ minHeight: '80vh' }}>
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Back Button */}
        <button
          onClick={() => navigate('/services')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            marginBottom: '1.5rem',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500
          }}
        >
          <HiArrowLeft /> Back to Services
        </button>

        {/* Booking Request Sent Popup */}
        {createdBooking && (
          <div className="request-popup-overlay" onClick={() => setCreatedBooking(null)}>
            <div className="request-popup-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                <CheckCircle2 size={24} color="var(--success)" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Booking Request Sent!</h2>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Your request has been sent to <strong>{service.provider?.name}</strong>.
              </p>
              <button
                type="button"
                className="request-popup-summary"
                onClick={() => {
                  setCreatedBooking(null);
                  navigate('/dashboard?tab=bookings');
                }}
                style={{ width: '100%', textAlign: 'left', cursor: 'pointer', color: 'inherit', fontFamily: 'inherit' }}
              >
                <strong>{service.title}</strong>
                <span>{new Date(createdBooking.date).toLocaleDateString()} · {createdBooking.timeSlot}</span>
                <span style={{ fontWeight: 800, color: 'var(--accent)' }}>Total: ₹{createdBooking.totalPrice}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Editable only on the day requested</span>
              </button>
              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setCreatedBooking(null)} style={{ padding: '0.55rem 1rem', fontSize: '0.85rem' }}>
                  Close
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setCreatedBooking(null);
                    navigate('/dashboard?tab=bookings');
                  }}
                >
                  View Request on Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: '2rem',
          alignItems: 'start'
        }} className="service-detail-grid">
          {/* Main Content */}
          <div>
            {/* Service Header */}
            <div className="card animate-fadeIn" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">{service.category}</span>
                {service.priceUnit && (
                  <span className="badge badge-info">{service.priceUnit.replace('_', '/')}</span>
                )}
              </div>

              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem', lineHeight: 1.3 }}>
                {service.title}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <HiStar style={{ color: '#fbbf24' }} />
                  <span style={{ fontWeight: 700 }}>{service.avgRating?.toFixed(1) || '0.0'}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({service.totalReviews || 0} reviews)</span>
                </div>
                {service.location?.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                    <HiLocationMarker /> {service.location.city}{service.location.state ? `, ${service.location.state}` : ''}
                  </div>
                )}
              </div>

              <div style={{
                fontSize: '2rem',
                fontWeight: 900,
                color: 'var(--accent-light)',
                marginBottom: '0.5rem'
              }}>
                ₹{service.price}
                <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                  /{service.priceUnit === 'per_hour' ? 'hour' : service.priceUnit === 'per_visit' ? 'visit' : 'job'}
                </span>
              </div>

              {/* Distance & Surcharge Info */}
              {service.distance !== null && service.distance !== undefined && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1.5rem',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    ...(service.distance <= 5
                      ? { background: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.25)', color: 'var(--success)' }
                      : service.distance <= 20
                        ? { background: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.25)', color: 'var(--accent)' }
                        : service.distance <= 50
                          ? { background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', color: '#fbbf24' }
                          : { background: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.25)', color: 'var(--danger)' }
                    )
                  }}>
                    <MapPin size={14} /> {service.distance < 1 ? 'Less than 1' : service.distance} km from you
                    {service.distance <= 5 && ' — Nearby!'}
                  </span>
                  {service.distanceSurcharge > 0 && (
                    <span style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '10px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.25)',
                      color: '#fbbf24',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}>
                      <Car size={14} /> +₹{service.distanceSurcharge} travel charge applies
                    </span>
                  )}
                </div>
              )}

              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Description</h3>
              <p style={{
                color: 'var(--text-secondary)',
                lineHeight: 1.8,
                fontSize: '0.95rem',
                whiteSpace: 'pre-line'
              }}>
                {service.description}
              </p>
            </div>

            {/* Reviews */}
            <div className="card animate-fadeIn" style={{ animationDelay: '0.1s' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Star size={18} color="#fbbf24" fill="#fbbf24" /> Reviews ({reviews.length})
              </h3>

              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                  No reviews yet. Be the first to share your experience!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {reviews.map(review => (
                    <div key={review._id} style={{
                      background: 'var(--bg-surface)',
                      borderRadius: '12px',
                      padding: '1rem',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: 'var(--gradient-2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: 'white'
                        }}>
                          {review.customer?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{review.customer?.name || 'Anonymous'}</div>
                          <StarRating rating={review.rating} size="0.85rem" />
                        </div>
                        <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ position: 'sticky', top: '5rem' }}>
            {/* Provider Card */}
            <div className="card animate-fadeIn" style={{ marginBottom: '1.5rem', animationDelay: '0.15s' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <User size={17} color="var(--primary-light)" /> Service Provider
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '14px',
                  background: 'var(--gradient-1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.2rem',
                  color: 'white'
                }}>
                  {provider?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div>
                  <Link
                    to={`/providers/${provider?._id}`}
                    style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', textDecoration: 'none' }}
                  >
                    {provider?.name}
                  </Link>
                  <StarRating rating={provider?.avgRating || 0} size="0.85rem" showCount count={provider?.totalReviews || 0} />
                </div>
              </div>

              {provider?.bio && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                  {provider.bio}
                </p>
              )}

              {provider?.skills?.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Skills</span>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {provider.skills.map((skill, i) => (
                      <span key={i} className="badge badge-info">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              {provider?.location?.city && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <HiLocationMarker /> {provider.location.city}
                </div>
              )}
              {provider?.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <HiPhone /> {provider.phone}
                </div>
              )}
              {directionsUrl && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary service-directions-link"
                >
                  <Navigation size={16} /> Get directions
                </a>
              )}
            </div>

            {/* Book Button */}
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                setShowBooking(true);
              }}
              className="btn-primary animate-pulse-glow"
              disabled={user?.role === 'provider'}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '1rem',
                fontSize: '1.1rem',
                borderRadius: '14px',
                opacity: user?.role === 'provider' ? 0.5 : 1
              }}
            >
              {user?.role === 'provider'
                ? <><Ban size={18} /> Providers cannot book</>
                : <><Calendar size={18} /> Book Now — ₹{service.price + (service.distanceSurcharge || 0)}</>}
            </button>
            {service.distanceSurcharge > 0 && (
              <p style={{ textAlign: 'center', marginTop: '0.4rem', color: '#fbbf24', fontSize: '0.75rem', fontWeight: 600 }}>
                Includes ₹{service.distanceSurcharge} travel charge
              </p>
            )}
            {!isAuthenticated && (
              <p style={{ textAlign: 'center', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                You need to sign in to book
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <BookingModal
          service={service}
          userLocation={userLocation}
          onClose={() => setShowBooking(false)}
          onSuccess={handleBookingSuccess}
        />
      )}

      <style>{`
        @media (max-width: 768px) {
          .service-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ServiceDetail;
