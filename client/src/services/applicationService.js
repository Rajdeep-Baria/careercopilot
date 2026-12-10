import { apiRequest } from '../utils/api';

export const applicationService = {
  async getApplications() {
    return await apiRequest('/applications', { method: 'GET' });
  },

  async getApplicationById(id) {
    return await apiRequest(`/applications/${id}`, { method: 'GET' });
  },

  async createApplication(data) {
    return await apiRequest('/applications', {
      method: 'POST',
      body: data
    });
  },

  async updateApplication(id, data) {
    return await apiRequest(`/applications/${id}`, {
      method: 'PUT',
      body: data
    });
  },

  async deleteApplication(id) {
    return await apiRequest(`/applications/${id}`, { method: 'DELETE' });
  }
};
