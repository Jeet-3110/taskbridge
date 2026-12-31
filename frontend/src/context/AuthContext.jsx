/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedToken = sessionStorage.getItem('token');
      const savedUser = sessionStorage.getItem('user');
      return savedToken && savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));
  const [loading, setLoading] = useState(() => !!sessionStorage.getItem('token') && !sessionStorage.getItem('user'));
  const [userLocation, setUserLocation] = useState(() => {
    const saved = localStorage.getItem('userLocation');
    return saved ? JSON.parse(saved) : null;
  });
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState(null);

  const detectLocation = useCallback(() => {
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
        } catch {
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
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const res = await API.get('/auth/me');
      setUser(res.data.user);
      sessionStorage.setItem('user', JSON.stringify(res.data.user));
    } catch (error) {
      console.error('Auth check failed:', error);
      if (error.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchUser();
    }
  }, [token, fetchUser]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    detectLocation();
  }, [detectLocation]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    sessionStorage.setItem('token', newToken);
    sessionStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (data) => {
    const res = await API.post('/auth/register', data);
    const { token: newToken, user: userData } = res.data;
    sessionStorage.setItem('token', newToken);
    sessionStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const updateUser = (userData) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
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
