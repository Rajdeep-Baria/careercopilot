import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadUser = useCallback(async () => {
    try {
      const res = await authService.getMe();
      setUser(res.user);
    } catch (err) {
      setUser(null);
      setToken(null);
      localStorage.removeItem('careercopilot_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Purge any previously stored plaintext token in localStorage for security
    localStorage.removeItem('careercopilot_token');
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const res = await authService.login(email, password);
      if (res.requireOtp) {
        return { requireOtp: true, email: res.email };
      }
      setToken(res.token || null);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    }
  }, []);

  const register = useCallback(async (name, email, password, careerLevel, targetRole) => {
    setError(null);
    try {
      const res = await authService.register(name, email, password, careerLevel, targetRole);
      if (res.requireOtp) {
        return { requireOtp: true, email: res.email };
      }
      setToken(res.token || null);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  }, []);

  const verifyOtp = useCallback(async (email, otp) => {
    setError(null);
    try {
      const res = await authService.verifyOtp(email, otp);
      setToken(res.token || null);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || 'Verification failed');
      throw err;
    }
  }, []);

  const resendOtp = useCallback(async (email) => {
    setError(null);
    try {
      const res = await authService.resendOtp(email);
      return res;
    } catch (err) {
      setError(err.message || 'Failed to resend code');
      throw err;
    }
  }, []);

  const googleLogin = useCallback(async (credentialOrData) => {
    setError(null);
    try {
      const res = await authService.googleLogin(credentialOrData);
      setToken(res.token || null);
      setUser(res.user);
      return { user: res.user, isNewUser: Boolean(res.isNewUser) };
    } catch (err) {
      setError(err.message || 'Google sign-in failed');
      throw err;
    }
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setError(null);
    try {
      const res = await authService.updateProfile(updates);
      setUser(res.user);
      return res.user;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    setError(null);
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      return res;
    } catch (err) {
      setError(err.message || 'Failed to change password');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('careercopilot_token');
    authService.logout().catch(() => {});
  }, []);

  const deleteAccount = useCallback(async () => {
    try {
      await authService.deleteAccount();
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('careercopilot_token');
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      isAuthenticated: !!user,
      login,
      register,
      verifyOtp,
      resendOtp,
      googleLogin,
      updateProfile,
      changePassword,
      logout,
      deleteAccount,
      refetchUser: loadUser,
      setError
    }),
    [
      user,
      token,
      loading,
      error,
      login,
      register,
      verifyOtp,
      resendOtp,
      googleLogin,
      updateProfile,
      changePassword,
      logout,
      deleteAccount,
      loadUser
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
