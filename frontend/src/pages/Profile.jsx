import { useState, useEffect } from 'react';
import { HiUser, HiPhone, HiLocationMarker, HiSave } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  isValidOptionalPhone,
  isValidOptionalPincode,
  sanitizePhoneInput,
  sanitizeIntegerInput,
  PHONE_ERROR_MESSAGE,
  PINCODE_ERROR_MESSAGE,
} from '../utils/fieldValidation';

const toFormState = (user) => ({
  name: user?.name || '',
  phone: user?.phone || '',
  city: user?.location?.city || '',
  state: user?.location?.state || '',
  pincode: user?.location?.pincode || '',
  skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
  bio: user?.bio || '',
});

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState(() => toFormState(user));
  const [saving, setSaving] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [pincodeError, setPincodeError] = useState('');
  const [pincodeTouched, setPincodeTouched] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(toFormState(user));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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

  const handlePincodeChange = (e) => {
    const pincode = sanitizeIntegerInput(e.target.value, 6);
    setFormData((prev) => ({ ...prev, pincode }));
    if (pincodeTouched) {
      setPincodeError(isValidOptionalPincode(pincode) ? '' : PINCODE_ERROR_MESSAGE);
    }
  };

  const handlePincodeBlur = () => {
    setPincodeTouched(true);
    setPincodeError(isValidOptionalPincode(formData.pincode) ? '' : PINCODE_ERROR_MESSAGE);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Name is required.');
      return;
    }
    if (!isValidOptionalPhone(formData.phone)) {
      setPhoneTouched(true);
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    if (!isValidOptionalPincode(formData.pincode)) {
      setPincodeTouched(true);
      setPincodeError(PINCODE_ERROR_MESSAGE);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        location: {
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
          lat: user?.location?.lat ?? null,
          lng: user?.location?.lng ?? null,
        },
      };

      if (user?.role === 'provider') {
        payload.skills = formData.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        payload.bio = formData.bio.trim();
      }

      const res = await API.put('/auth/profile', payload);
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh', maxWidth: '680px' }}>
      <div className="animate-fadeIn" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
          Profile <span className="gradient-text">Settings</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Keep your contact and location details up to date.</p>
      </div>

      <div className="card animate-slideUp">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'var(--gradient-1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.4rem',
            fontWeight: 800,
            color: 'white'
          }}>
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{user?.name}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user?.email}</div>
            <span className="badge badge-primary" style={{ marginTop: '0.3rem', textTransform: 'capitalize' }}>
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiUser /> Full Name
              </label>
              <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required maxLength={50} autoComplete="name" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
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
                aria-describedby="profile-phone-error"
              />
              <small id="profile-phone-error" role={phoneError ? 'alert' : undefined} style={{ display: 'block', marginTop: '0.3rem', color: phoneError ? 'var(--danger)' : 'var(--text-muted)', fontSize: '0.75rem' }}>
                {phoneError || 'Optional. Digits only (7–15 digits); leading +, spaces, hyphens, or parentheses allowed.'}
              </small>
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiLocationMarker /> City
              </label>
              <input type="text" name="city" className="input-field" placeholder="Mumbai" value={formData.city} onChange={handleChange} maxLength={100} autoComplete="address-level2" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
                State
              </label>
              <input type="text" name="state" className="input-field" placeholder="Maharashtra" value={formData.state} onChange={handleChange} maxLength={100} autoComplete="address-level1" />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
              Pincode
            </label>
            <input
              type="text"
              name="pincode"
              className="input-field"
              placeholder="400001"
              value={formData.pincode}
              onChange={handlePincodeChange}
              onBlur={handlePincodeBlur}
              maxLength={6}
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="postal-code"
              style={pincodeError ? { borderColor: 'var(--danger)' } : undefined}
              aria-invalid={Boolean(pincodeError)}
              aria-describedby="profile-pincode-error"
            />
            <small id="profile-pincode-error" role={pincodeError ? 'alert' : undefined} style={{ display: 'block', marginTop: '0.3rem', color: pincodeError ? 'var(--danger)' : 'var(--text-muted)', fontSize: '0.75rem' }}>
              {pincodeError || 'Optional. 6-digit numeric pincode.'}
            </small>
          </div>

          {user?.role === 'provider' && (
            <>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
                  Skills (comma separated)
                </label>
                <input type="text" name="skills" className="input-field" placeholder="e.g. Wiring, Fan Installation, MCB Repair" value={formData.skills} onChange={handleChange} maxLength={500} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
                  Bio
                </label>
                <textarea name="bio" className="input-field" rows={4} placeholder="Describe your experience..." value={formData.bio} onChange={handleChange} maxLength={500} style={{ resize: 'vertical' }} />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary" disabled={saving} style={{ justifyContent: 'center', marginTop: '0.5rem', opacity: saving ? 0.7 : 1 }}>
            <HiSave /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
