const rateLimit = require('express-rate-limit');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Strict rate limiter for sensitive authentication endpoints (login, register, forgot-password)
 * Prevents credential stuffing, brute force, and email enumeration flooding.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // 15 attempts per 15 mins per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'Too many authentication attempts. Please try again after 15 minutes.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

/**
 * Strict rate limiter for AI generation endpoints
 * Protects Gemini quota and prevents Denial-of-Service / token draining attacks.
 */
const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // 20 AI calls per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      'AI request rate limit reached. Please wait a moment before trying again.',
      'AI_RATE_LIMIT_EXCEEDED',
      429
    );
  }
});

module.exports = {
  authLimiter,
  aiLimiter
};
