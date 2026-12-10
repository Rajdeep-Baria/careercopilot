import { apiRequest } from '../utils/api';

export const jobService = {
  async getJobs() {
    return await apiRequest('/jobs', { method: 'GET' });
  },

  async getJobById(id) {
    return await apiRequest(`/jobs/${id}`, { method: 'GET' });
  },

  async analyzeJob(title, company, description, resumeId) {
    return await apiRequest('/jobs/analyze', {
      method: 'POST',
      body: { title, company, description, resumeId }
    });
  },

  async deleteJob(id) {
    return await apiRequest(`/jobs/${id}`, { method: 'DELETE' });
  }
};
