import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('coursePlatformUser');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('coursePlatformToken');
    if (!token) return;
    apiRequest('/auth/me')
      .then((data) => setStoredAuth(token, data.user))
      .catch(() => logout());
  }, []);

  function setStoredAuth(token, userData) {
    localStorage.setItem('coursePlatformToken', token);
    localStorage.setItem('coursePlatformUser', JSON.stringify(userData));
    setUser(userData);
  }

  async function login(email, password) {
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setStoredAuth(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }

  async function register(name, email, password) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  }

  function logout() {
    localStorage.removeItem('coursePlatformToken');
    localStorage.removeItem('coursePlatformUser');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
