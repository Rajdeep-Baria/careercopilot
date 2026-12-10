import { apiRequest } from '../utils/api';

export const authService = {
  async register(name, email, password, careerLevel, targetRole) {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password, careerLevel, targetRole }
    });
  },

  async login(email, password) {
    return await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  },

  async googleLogin(idTokenOrData) {
    const body = typeof idTokenOrData === 'string'
      ? { idToken: idTokenOrData }
      : (idTokenOrData || {});
    return await apiRequest('/auth/google', {
      method: 'POST',
      body
    });
  },

  async getMe() {
    return await apiRequest('/auth/me', {
      method: 'GET'
    });
  },

  async updateProfile(updates) {
    return await apiRequest('/auth/me', {
      method: 'PATCH',
      body: updates
    });
  },

  async changePassword(currentPassword, newPassword) {
    return await apiRequest('/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword }
    });
  },

  async logout() {
    return await apiRequest('/auth/logout', {
      method: 'POST'
    });
  },

  async deleteAccount() {
    return await apiRequest('/auth/me', {
      method: 'DELETE'
    });
  },

  async forgotPassword(email) {
    return await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email }
    });
  },

  async resetPassword(token, password) {
    return await apiRequest('/auth/reset-password', {
      method: 'POST',
      body: { token, password }
    });
  },

  async verifyEmail(token) {
    return await apiRequest('/auth/verify-email', {
      method: 'POST',
      body: { token }
    });
  },

  async verifyOtp(email, otp) {
    return await apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: { email, otp }
    });
  },

  async resendOtp(email) {
    return await apiRequest('/auth/resend-otp', {
      method: 'POST',
      body: { email }
    });
  }
};
