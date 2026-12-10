const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID parameter format')
}).strip();

module.exports = {
  idParamSchema
};
