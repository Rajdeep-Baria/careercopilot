const { z } = require('zod');

const statusEnum = z.enum(['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected']);

const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(200),
  position: z.string().trim().min(1, 'Position title is required').max(200),
  jobId: z.string().trim().nullable().optional(),
  resumeId: z.string().trim().nullable().optional(),
  status: statusEnum.optional(),
  matchScore: z.number().min(0).max(100).optional(),
  atsScore: z.number().min(0).max(100).optional(),
  coverLetter: z.string().optional(),
  notes: z.string().max(10000).optional(),
  appliedAt: z.string().nullable().optional(),
  interviewAt: z.string().nullable().optional()
}).strip();

const updateApplicationSchema = z.object({
  company: z.string().trim().min(1).max(200).optional(),
  position: z.string().trim().min(1).max(200).optional(),
  jobId: z.string().trim().nullable().optional(),
  resumeId: z.string().trim().nullable().optional(),
  status: statusEnum.optional(),
  matchScore: z.number().min(0).max(100).optional(),
  atsScore: z.number().min(0).max(100).optional(),
  coverLetter: z.string().optional(),
  notes: z.string().max(10000).optional(),
  appliedAt: z.string().nullable().optional(),
  interviewAt: z.string().nullable().optional(),
  timeline: z.array(
    z.object({
      status: z.string(),
      date: z.string().or(z.date()),
      note: z.string().optional()
    })
  ).optional()
}).strip();

module.exports = {
  createApplicationSchema,
  updateApplicationSchema
};
