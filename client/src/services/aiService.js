import { apiRequest } from '../utils/api';

export const aiService = {
  async tailorResume(resumeId, jobId, content) {
    return await apiRequest('/ai/tailor-resume', {
      method: 'POST',
      body: { resumeId, jobId, content }
    });
  },

  async generateCoverLetter(company, role, tone, resumeId, jobId) {
    return await apiRequest('/ai/cover-letter', {
      method: 'POST',
      body: { company, role, tone, resumeId, jobId }
    });
  },

  async generateInterviewQuestions(role, company, experienceLevel) {
    return await apiRequest('/ai/interview-questions', {
      method: 'POST',
      body: { role, company, experienceLevel }
    });
  },

  async evaluateInterviewAnswer(question, answer, category, mode = 'voice', timing = {}) {
    return await apiRequest('/ai/interview-feedback', {
      method: 'POST',
      body: { question, answer, category, mode, timing }
    });
  }
};
