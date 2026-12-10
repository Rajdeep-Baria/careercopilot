/**
 * Standardized API Response Formatter
 * Per Architecture.md Section 22 and Decision 023
 */

const successResponse = (res, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data
  });
};

const errorResponse = (res, message = 'An unexpected error occurred', code = 'INTERNAL_ERROR', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message
    }
  });
};

module.exports = {
  successResponse,
  errorResponse
};
