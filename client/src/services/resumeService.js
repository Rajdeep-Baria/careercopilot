import { apiRequest } from '../utils/api';

export const resumeService = {
  async getResumes() {
    return await apiRequest('/resumes', { method: 'GET' });
  },

  async getResumeById(id) {
    return await apiRequest(`/resumes/${id}`, { method: 'GET' });
  },

  async createResume(data) {
    return await apiRequest('/resumes', {
      method: 'POST',
      body: data
    });
  },

  async updateResume(id, updates) {
    return await apiRequest(`/resumes/${id}`, {
      method: 'PATCH',
      body: updates
    });
  },

  async duplicateResume(id) {
    return await apiRequest(`/resumes/${id}/duplicate`, {
      method: 'POST'
    });
  },

  async analyzeResume(id) {
    return await apiRequest(`/resumes/${id}/analyze`, {
      method: 'POST'
    });
  },

  async deleteResume(id) {
    return await apiRequest(`/resumes/${id}`, {
      method: 'DELETE'
    });
  }
};
