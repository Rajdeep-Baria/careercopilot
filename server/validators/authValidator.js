const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name cannot exceed 100 characters'),
  email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long').max(128, 'Password cannot exceed 128 characters'),
  careerLevel: z.enum(['fresher', 'entry', 'mid', 'senior', 'lead', 'executive', '']).optional(),
  targetRole: z.string().trim().max(100).optional()
}).strip();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required')
}).strip();

const googleAuthSchema = z.object({
  idToken: z.string().optional(),
  credential: z.string().optional(),
  token: z.string().optional()
}).refine(data => data.idToken || data.credential || data.token, {
  message: 'Google authorization token or credential is required'
}).transform(data => ({
  idToken: data.idToken || data.credential || data.token
}));

const changePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, 'New password must be at least 6 characters long').max(128)
}).strip();

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address')
}).strip();

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  password: z.string().min(6, 'Password must be at least 6 characters long').max(128)
}).strip();

const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, 'Verification token is required')
}).strip();

const verifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Verification code must be exactly 6 digits')
}).strip();

const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address')
}).strip();

const updateMeSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  careerLevel: z.string().trim().optional(),
  targetRole: z.string().trim().max(100).optional(),
  avatar: z.string().trim().optional(),
  preferences: z.object({
    industry: z.string().optional(),
    location: z.string().optional(),
    remoteOnly: z.boolean().optional(),
    goal: z.string().optional(),
    skippedOnboarding: z.boolean().optional()
  }).optional()
}).strip();

module.exports = {
  registerSchema,
  loginSchema,
  googleAuthSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyOtpSchema,
  resendOtpSchema,
  updateMeSchema
};
