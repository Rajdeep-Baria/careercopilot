const { z } = require('zod');

const createResumeSchema = z.object({
  name: z.string().trim().min(1, 'Resume title is required').max(200, 'Title cannot exceed 200 characters'),
  fileUrl: z.string().optional(),
  fileData: z.string().optional(),
  fileName: z.string().optional(),
  parsedData: z.record(z.any()).optional(),
  analysis: z.record(z.any()).optional()
}).strip();

const updateResumeSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  parsedData: z.record(z.any()).optional(),
  analysis: z.record(z.any()).optional(),
  isDefault: z.boolean().optional()
}).strip();

module.exports = {
  createResumeSchema,
  updateResumeSchema
};
