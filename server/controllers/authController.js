const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

const sendAuthResponse = (res, result, statusCode = 200) => {
  if (result && result.token) {
    res.cookie('token', result.token, COOKIE_OPTIONS);
  }
  return successResponse(res, result, statusCode);
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, careerLevel, targetRole } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Please provide name, email, and password', 'VALIDATION_ERROR', 400);
    }

    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 'VALIDATION_ERROR', 400);
    }

    const result = await authService.registerUser({ name, email, password, careerLevel, targetRole });
    return sendAuthResponse(res, result, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide email and password', 'VALIDATION_ERROR', 400);
    }

    const result = await authService.loginUser({ email, password });
    return sendAuthResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google OAuth / SSO login
 * @route   POST /api/auth/google
 * @access  Public
 */
const googleAuth = async (req, res, next) => {
  try {
    const { idToken, credential, token } = req.body;
    const tokenToVerify = idToken || credential || token;
    const result = await authService.googleLogin({ idToken: tokenToVerify });
    return sendAuthResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user / clear token
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res, next) => {
  try {
    res.clearCookie('token', COOKIE_OPTIONS);
    return successResponse(res, { message: 'Successfully logged out' }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user._id);
    return successResponse(res, { user }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user profile
 * @route   PATCH /api/auth/me
 * @access  Private
 */
const updateMe = async (req, res, next) => {
  try {
    const user = await authService.updateUser(req.user._id, req.body);
    return successResponse(res, { user }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password
 * @route   POST /api/auth/change-password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword) {
      return errorResponse(res, 'New password is required', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.changePassword(req.user._id, currentPassword, newPassword);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Forgot password
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return errorResponse(res, 'Please provide email', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.forgotPassword(email);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return errorResponse(res, 'Token and new password required', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.resetPassword(token, password);
    return sendAuthResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify email
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return errorResponse(res, 'Verification token required', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.verifyEmail(token);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify 6-digit email OTP
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return errorResponse(res, 'Email and verification code are required', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.verifyOtp({ email, otp });
    return sendAuthResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resend 6-digit email OTP
 * @route   POST /api/auth/resend-otp
 * @access  Public
 */
const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return errorResponse(res, 'Email is required', 'VALIDATION_ERROR', 400);
    }
    const result = await authService.resendOtp({ email });
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Permanently delete account and all candidate history
 * @route   DELETE /api/auth/me
 * @access  Private
 */
const deleteAccount = async (req, res, next) => {
  try {
    const result = await authService.deleteAccount(req.user._id);
    res.clearCookie('token', COOKIE_OPTIONS);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  logout,
  getMe,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  verifyOtp,
  resendOtp,
  deleteAccount
};
