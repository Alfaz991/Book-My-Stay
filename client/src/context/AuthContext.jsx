import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

/**
 * AuthProvider
 * Manages authenticated user state, JWT token persistence in localStorage,
 * and exposes login, register, and logout actions across the React app.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bms_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('bms_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('bms_token')));

  // Verify stored token with backend on initial mount
  useEffect(() => {
    const verifySession = async () => {
      const storedToken = localStorage.getItem('bms_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await authAPI.getMe();
        setUser(data.user);
        localStorage.setItem('bms_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('bms_token');
        localStorage.removeItem('bms_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('bms_token', newToken);
    localStorage.setItem('bms_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (formData) => {
    const { data } = await authAPI.register(formData);
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('bms_token');
    localStorage.removeItem('bms_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
