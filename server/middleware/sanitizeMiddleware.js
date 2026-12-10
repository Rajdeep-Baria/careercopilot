/**
 * NoSQL Injection Protection Middleware
 * Recursively strips keys starting with '$' or containing '.' from req.body, req.query, and req.params
 */
const cleanObject = (obj) => {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }

  const cleaned = {};
  for (const [key, value] of Object.entries(obj)) {
    // Drop keys containing MongoDB operators ($) or dots (.)
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    cleaned[key] = typeof value === 'object' && value !== null ? cleanObject(value) : value;
  }
  return cleaned;
};

const sanitizeInput = (req, res, next) => {
  if (req.body) {
    req.body = cleanObject(req.body);
  }
  if (req.query) {
    req.query = cleanObject(req.query);
  }
  if (req.params) {
    req.params = cleanObject(req.params);
  }
  next();
};

module.exports = { sanitizeInput, cleanObject };
