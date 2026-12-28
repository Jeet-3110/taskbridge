import { useState } from 'react';
import { HiUser, HiPhone, HiLocationMarker, HiSave } from 'react-icons/hi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.location?.city || '',
    state: user?.location?.state || '',
    pincode: user?.location?.pincode || '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
              <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required maxLength={50} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiPhone /> Phone
              </label>
              <input type="tel" name="phone" className="input-field" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HiLocationMarker /> City
              </label>
              <input type="text" name="city" className="input-field" placeholder="Mumbai" value={formData.city} onChange={handleChange} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
                State
              </label>
              <input type="text" name="state" className="input-field" placeholder="Maharashtra" value={formData.state} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
              Pincode
            </label>
            <input type="text" name="pincode" className="input-field" placeholder="400001" value={formData.pincode} onChange={handleChange} />
          </div>

          {user?.role === 'provider' && (
            <>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'block' }}>
                  Skills (comma separated)
                </label>
                <input type="text" name="skills" className="input-field" placeholder="e.g. Wiring, Fan Installation, MCB Repair" value={formData.skills} onChange={handleChange} />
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
