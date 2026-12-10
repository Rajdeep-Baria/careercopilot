const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

/**
 * JWT Authentication Middleware
 * Protects routes and attaches current user to req.user
 */
const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 'Not authorized to access this route', 'UNAUTHORIZED', 401);
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret && process.env.NODE_ENV === 'production') {
      return errorResponse(res, 'Internal server authentication configuration error', 'SERVER_ERROR', 500);
    }
    const decoded = jwt.verify(token, secret || 'careercopilot_jwt_dev_fallback_secret_not_for_production');
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return errorResponse(res, 'User no longer exists', 'UNAUTHORIZED', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Not authorized, token failed', 'UNAUTHORIZED', 401);
  }
};

module.exports = { protect };
