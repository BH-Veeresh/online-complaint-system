import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem('gp_token');
      const stored = localStorage.getItem('gp_user');
      if (!token || !stored) {
        localStorage.removeItem('gp_token');
        localStorage.removeItem('gp_user');
        return null;
      }
      const parsed = JSON.parse(stored);
      if (!parsed?.id || !parsed?.role || (parsed.role === 'ADMIN' && !parsed.panchayatId)) {
        localStorage.removeItem('gp_token');
        localStorage.removeItem('gp_user');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  // Future scope readiness: language preference ('en' active, 'kn' reserved)
  const [locale] = useState('en');

  const login = useCallback((authResponse) => {
    if (!authResponse?.token) {
      throw new Error('Authentication token missing from response.');
    }
    const userData = {
      id: authResponse.id,
      fullName: authResponse.fullName,
      email: authResponse.email,
      panchayatId: authResponse.panchayatId || null,
      panchayatCode: authResponse.panchayatCode || null,
      panchayatName: authResponse.panchayatName || null,
      villageName: authResponse.villageName,
      designation: authResponse.designation,
      role: authResponse.role,
    };
    localStorage.setItem('gp_token', authResponse.token);
    localStorage.setItem('gp_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('gp_token');
    localStorage.removeItem('gp_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('gp-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('gp-unauthorized', handleUnauthorized);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, locale, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
