import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiMail, HiLockClosed, HiUser, HiPhone, HiLocationMarker, HiArrowRight, HiEye, HiEyeOff } from 'react-icons/hi';
import BrandLogo from '../components/BrandLogo';
import { isValidOptionalPhone, sanitizePhoneInput, PHONE_ERROR_MESSAGE } from '../utils/fieldValidation';

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'user';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
    phone: '',
    city: '',
    state: '',
    skills: '',
    bio: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'provider' ? '/provider-dashboard' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhoneChange = (e) => {
    const phone = sanitizePhoneInput(e.target.value);
    setFormData((prev) => ({ ...prev, phone }));
    if (phoneTouched) {
      setPhoneError(isValidOptionalPhone(phone) ? '' : PHONE_ERROR_MESSAGE);
    }
  };

  const handlePhoneBlur = () => {
    setPhoneTouched(true);
    setPhoneError(isValidOptionalPhone(formData.phone) ? '' : PHONE_ERROR_MESSAGE);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!isValidOptionalPhone(formData.phone)) {
      setPhoneTouched(true);
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const data = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        phone: formData.phone.trim(),
        location: {
          city: formData.city.trim(),
          state: formData.state.trim()
        }
      };

      if (formData.role === 'provider') {
        data.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        data.bio = formData.bio;
      }

      const registeredUser = await register(data);
      navigate(registeredUser.role === 'provider' ? '/provider-dashboard' : '/dashboard');
    } catch (err) {
      const apiMessage = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg;
      if (apiMessage) {
        setError(apiMessage);
      } else if (!err.response) {
        setError('Cannot reach the server. Make sure the Laravel backend is running on http://localhost:5000.');
      } else if (err.response.status >= 500) {
        setError('Server error while creating account. Check that MySQL and the Laravel backend are running.');
      } else {
        setError('Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-pattern" style={{
      minHeight: '90vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div className="glass animate-slideUp" style={{
        width: '100%',
        maxWidth: '520px',
        borderRadius: '24px',
        padding: '2.5rem',
        position: 'relative'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <BrandLogo compact />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Join TaskBridge today</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 38, 38, 0.08)',
            border: '1px solid rgba(220, 38, 38, 0.24)',
            borderRadius: '12px',
            padding: '0.75rem',
            marginBottom: '1.25rem',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <div className="glass auth-role-switch" style={{
          display: 'flex',
          borderRadius: '12px',
          padding: '0.3rem',
          marginBottom: '1.5rem',
          border: '1px solid var(--border-color)'
        }}>
          {[
            { value: 'user', label: 'Customer' },
            { value: 'provider', label: 'Service Provider' }
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFormData({ ...formData, role: opt.value })}
              className={`auth-role-option${formData.role === opt.value ? ' is-active' : ''}`}
              style={{
                flex: 1,
                padding: '0.7rem',
                borderRadius: '10px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s',
                fontFamily: 'Inter, sans-serif',
                ...(formData.role === opt.value
                  ? { color: 'white' }
                  : { color: 'var(--text-muted)' }
                )
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiUser /> Full Name
              </label>
              <input type="text" name="name" className="input-field" placeholder="John Doe" value={formData.name} onChange={handleChange} required maxLength={50} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiPhone /> Phone
              </label>
              <input
                type="tel"
                name="phone"
                className="input-field"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handlePhoneChange}
                onBlur={handlePhoneBlur}
                maxLength={30}
                pattern="\+?[0-9][0-9().\s-]*"
                inputMode="tel"
                autoComplete="tel"
                style={phoneError ? { borderColor: 'var(--danger)' } : undefined}
                aria-invalid={Boolean(phoneError)}
                aria-describedby="register-phone-error"
              />
              <small
                id="register-phone-error"
                role={phoneError ? 'alert' : undefined}
                style={{
                  display: phoneError ? 'block' : 'none',
                  marginTop: '0.3rem',
                  color: 'var(--danger)',
                  fontSize: '0.75rem'
                }}
              >
                {phoneError}
              </small>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <HiMail /> Email
            </label>
            <input type="email" name="email" className="input-field" placeholder="you@example.com" value={formData.email} onChange={handleChange} required maxLength={254} autoComplete="email" />
          </div>

          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiLockClosed /> Password
              </label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="input-field"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ paddingRight: '2.75rem' }}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <HiEyeOff /> : <HiEye />}
                </button>
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiLockClosed /> Confirm
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                className="input-field"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiLocationMarker /> City
              </label>
              <input type="text" name="city" className="input-field" placeholder="Mumbai" value={formData.city} onChange={handleChange} maxLength={100} autoComplete="address-level2" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>
                State
              </label>
              <input type="text" name="state" className="input-field" placeholder="Maharashtra" value={formData.state} onChange={handleChange} maxLength={100} autoComplete="address-level1" />
            </div>
          </div>

          {formData.role === 'provider' && (
            <>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>
                  Skills (comma separated)
                </label>
                <input type="text" name="skills" className="input-field" placeholder="e.g. Wiring, Fan Installation, MCB Repair" value={formData.skills} onChange={handleChange} maxLength={500} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem', display: 'block' }}>
                  Bio
                </label>
                <textarea name="bio" className="input-field" rows={3} placeholder="Tell customers about your experience..." value={formData.bio} onChange={handleChange} maxLength={500} style={{ resize: 'vertical' }} />
              </div>
            </>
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
              marginTop: '0.3rem',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Creating Account...' : <>Create Account <HiArrowRight /></>}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          color: 'var(--text-muted)',
          fontSize: '0.9rem'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
