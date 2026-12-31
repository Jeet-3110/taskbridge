import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HiArrowLeft, HiLocationMarker, HiPhone, HiStar } from 'react-icons/hi';
import { Navigation } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ServiceCard from '../components/ServiceCard';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import { getDirectionsUrl } from '../utils/mapLinks';

const ProviderProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userLocation } = useAuth();
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [servicesRes, reviewsRes] = await Promise.all([
          API.get(`/services/provider/${id}`),
          API.get(`/reviews/provider/${id}`)
        ]);
        const list = servicesRes.data.services || [];
        setServices(list);
        setReviews(reviewsRes.data.reviews || []);

        if (list.length > 0) {
          const detailRes = await API.get(`/services/${list[0]._id}`);
          setProvider(detailRes.data.service?.provider || list[0].provider);
        }
      } catch (error) {
        console.error('Failed to load provider profile:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingSpinner />;

  if (!provider && services.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center', minHeight: '70vh' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.75rem' }}>Provider not found</h2>
        <button className="btn-primary" onClick={() => navigate('/services')}>Browse Services</button>
      </div>
    );
  }

  const directionsUrl = getDirectionsUrl(provider?.location, userLocation);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <button
        onClick={() => navigate(-1)}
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
        <HiArrowLeft /> Back
      </button>

      {/* Provider Header */}
      <div className="card animate-fadeIn" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '20px',
            background: 'var(--gradient-1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            fontWeight: 800,
            color: 'white'
          }}>
            {provider?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.3rem' }}>{provider?.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                <HiStar style={{ color: '#fbbf24' }} /> {provider?.avgRating?.toFixed(1) || '0.0'} ({provider?.totalReviews || 0} reviews)
              </span>
              {provider?.location?.city && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <HiLocationMarker /> {provider.location.city}{provider.location.state ? `, ${provider.location.state}` : ''}
                </span>
              )}
              {provider?.phone && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <HiPhone /> {provider.phone}
                </span>
              )}
              {directionsUrl && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary service-directions-link"
                >
                  <Navigation size={15} /> Get directions
                </a>
              )}
            </div>
          </div>
        </div>

        {provider?.bio && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, marginBottom: '1rem' }}>
            {provider.bio}
          </p>
        )}

        {provider?.skills?.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {provider.skills.map((skill, idx) => (
              <span key={idx} className="badge badge-info">{skill}</span>
            ))}
          </div>
        )}
      </div>

      {/* Services */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
          Services Offered ({services.length})
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      </div>

      {/* Reviews */}
      <div className="card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
          Customer Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>No reviews yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reviews.map((review) => (
              <div key={review._id} style={{
                background: 'var(--bg-surface)',
                borderRadius: '12px',
                padding: '1rem',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{review.customer?.name || 'Anonymous'}</div>
                  <StarRating rating={review.rating} size="0.85rem" />
                  {review.service?.title && (
                    <span className="badge badge-primary">{review.service.title}</span>
                  )}
                  <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  {review.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderProfile;
