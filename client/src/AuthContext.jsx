// src/AuthContext.jsx
// Manages authentication state: user, token, role

import { createContext, useContext, useState, useEffect } from 'react';
import { auth, decodeJWT } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      const decoded = decodeJWT(storedToken);
      if (decoded) {
        setToken(storedToken);
        setUser(decoded.sub); // email/username
        setRole(decoded.role); // "analyst" or "auditor"
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login handler
   */
  const login = async (email, password) => {
    try {
      const response = await auth.login(email, password);
      const { access_token } = response;

      // Decode JWT to extract role
      const decoded = decodeJWT(access_token);
      if (!decoded) {
        throw new Error('Invalid token received');
      }

      // Store token
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(decoded.sub);
      setRole(decoded.role); // CRITICAL: Extract role from JWT

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  /**
   * Register handler
   */
  const register = async (email, password, roleValue) => {
    try {
      await auth.register(email, password, roleValue);
      // Auto-login after registration
      return await login(email, password);
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  /**
   * Logout handler
   */
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setRole(null);
  };

  const value = {
    user,
    token,
    role,
    isAuthenticated: !!token,
    isAnalyst: role === 'analyst',
    isAuditor: role === 'auditor',
    login,
    register,
    logout,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-green-400 text-xl">Loading...</div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
