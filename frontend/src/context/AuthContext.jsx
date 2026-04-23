import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(() => {
    const saved = localStorage.getItem('userLocation');
    return saved ? JSON.parse(saved) : null;
  });
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState(null);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  // Detect user's live location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };

        // Reverse geocode to get full address using free Nominatim API
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json&accept-language=en&addressdetails=1`
          );
          const data = await res.json();
          const addr = data.address || {};
          loc.city = addr.city || addr.town || addr.village || addr.county || 'Unknown';
          loc.state = addr.state || '';
          loc.displayName = `${loc.city}, ${loc.state}`;

          // Build full address for auto-fill
          const parts = [
            addr.road || addr.pedestrian || '',
            addr.neighbourhood || addr.suburb || '',
            addr.city || addr.town || addr.village || '',
            addr.state_district || '',
            addr.state || '',
            addr.postcode || ''
          ].filter(Boolean);
          loc.fullAddress = parts.join(', ');
        } catch (e) {
          loc.city = 'Unknown';
          loc.state = '';
          loc.displayName = 'Location detected';
          loc.fullAddress = '';
        }

        setUserLocation(loc);
        localStorage.setItem('userLocation', JSON.stringify(loc));
        setLocationLoading(false);
        setLocationError(null);
      },
      (error) => {
        console.warn('Location access denied:', error.message);
        setLocationError('Location access denied — distance features unavailable');
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const fetchUser = async () => {
    try {
      const res = await API.get('/auth/me');
      setUser(res.data.user);
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (data) => {
    const res = await API.post('/auth/register', data);
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateUser,
      isAuthenticated: !!token && !!user,
      userLocation,
      locationLoading,
      locationError,
      detectLocation
    }}>
      {children}
    </AuthContext.Provider>
  );
};
