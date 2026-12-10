const { z } = require('zod');

const analyzeJobSchema = z.object({
  title: z.string().trim().min(1, 'Job title is required').max(200, 'Job title cannot exceed 200 characters'),
  company: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().min(1, 'Job description is required').max(50000, 'Description cannot exceed 50,000 characters'),
  resumeId: z.string().trim().optional()
}).strip();

module.exports = {
  analyzeJobSchema
};
