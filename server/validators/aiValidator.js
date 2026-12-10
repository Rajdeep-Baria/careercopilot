const { z } = require('zod');

const tailorResumeSchema = z.object({
  resumeId: z.string().trim().optional(),
  jobId: z.string().trim().optional(),
  content: z.any().optional()
}).strip();

const generateCoverLetterSchema = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(200),
  role: z.string().trim().min(1, 'Role title is required').max(200),
  tone: z.string().trim().optional().default('Professional'),
  resumeId: z.string().trim().optional(),
  jobId: z.string().trim().optional()
}).strip();

const generateInterviewQuestionsSchema = z.object({
  role: z.string().trim().min(1, 'Role title is required').max(200),
  company: z.string().trim().max(200).optional().default('Target Company'),
  experienceLevel: z.string().trim().optional().default('mid'),
  resumeId: z.string().trim().optional(),
  jobId: z.string().trim().optional(),
  refresh: z.boolean().optional().default(false)
}).strip();

const evaluateInterviewAnswerSchema = z.object({
  question: z.string().trim().min(1, 'Question text is required'),
  answer: z.string().trim().min(1, 'Please provide an answer to evaluate').max(20000, 'Answer cannot exceed 20,000 characters'),
  category: z.string().trim().optional().default('Behavioral'),
  mode: z.enum(['voice', 'text']).optional().default('voice'),
  timing: z.object({
    durationSeconds: z.number().optional(),
    wordsPerMinute: z.number().optional()
  }).optional()
}).strip();

module.exports = {
  tailorResumeSchema,
  generateCoverLetterSchema,
  generateInterviewQuestionsSchema,
  evaluateInterviewAnswerSchema
};
