const { errorResponse } = require('../utils/apiResponse');

/**
 * Zod validation middleware for Express
 * Validates request data (body, query, or params) against a Zod schema.
 * Automatically strips undeclared / unknown fields, preventing mass assignment and parameter pollution.
 *
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @param {'body' | 'query' | 'params'} [source='body'] - Request property to validate
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      // Strip undeclared fields by replacing the request property with the parsed, validated object
      req[source] = parsed;
      next();
    } catch (err) {
      if (err.name === 'ZodError') {
        const issues = err.issues.map(i => ({
          field: i.path.join('.'),
          message: i.message
        }));
        const primaryMessage = issues[0]?.message || 'Validation failed';
        return errorResponse(res, primaryMessage, 'VALIDATION_ERROR', 400, { issues });
      }
      next(err);
    }
  };
};

module.exports = { validate };
