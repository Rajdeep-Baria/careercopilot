const fs = require('fs');
const path = require('path');
const { getResumeUploadDir } = require('../utils/uploadPath');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Usage = require('../models/Usage');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Generation = require('../models/Generation');

const emailService = require('./emailService');

let googleOAuth2Client = null;

const getGoogleClient = () => {
  if (!googleOAuth2Client) {
    googleOAuth2Client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return googleOAuth2Client;
};

// Allows injecting mock client for automated testing
const setGoogleClient = (customClient) => {
  googleOAuth2Client = customClient;
};

/**
 * Generate a 6-digit numeric OTP code
 */
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Format user for API responses consistently
 */
const formatUser = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || '',
    careerLevel: user.careerLevel,
    targetRole: user.targetRole,
    preferences: user.preferences,
    plan: user.plan,
    emailVerified: Boolean(user.emailVerified),
    authProvider: user.authProvider || 'local',
    hasPassword: Boolean(user.passwordHash),
    hasGoogleLinked: user.authProvider === 'google' || Boolean(user.googleId),
    createdAt: user.createdAt
  };
};

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET environment variable must be configured in production');
    }
    return 'careercopilot_jwt_dev_fallback_secret_not_for_production';
  }
  return secret;
};

/**
 * Generate JWT token for user authentication
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

/**
 * Register a new user and dispatch email verification OTP
 */
const registerUser = async ({ name, email, password, careerLevel, targetRole }) => {
  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  
  if (existingUser && existingUser.emailVerified) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 400;
    error.code = 'DUPLICATE_EMAIL';
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const otpCode = generateOtp();
  const otpData = {
    code: otpCode,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    attempts: 0,
    lastSentAt: new Date()
  };

  let user;
  if (existingUser && !existingUser.emailVerified) {
    // Re-registering with unverified email: update details and refresh OTP
    existingUser.name = name;
    existingUser.passwordHash = passwordHash;
    existingUser.careerLevel = careerLevel || 'fresher';
    existingUser.targetRole = targetRole || '';
    existingUser.otp = otpData;
    await existingUser.save();
    user = existingUser;
  } else {
    // Brand new user
    user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      authProvider: 'local',
      careerLevel: careerLevel || 'fresher',
      targetRole: targetRole || '',
      plan: 'free',
      emailVerified: false,
      otp: otpData
    });

    await Subscription.create({
      userId: user._id,
      plan: 'free',
      status: 'active'
    });

    await Usage.create({
      userId: user._id
    });
  }

  // Dispatch OTP email
  await emailService.sendOtpEmail({
    to: user.email,
    name: user.name,
    otp: otpCode
  });

  return {
    requireOtp: true,
    email: user.email,
    message: 'Verification code sent to your email'
  };
};

/**
 * Authenticate user with email and password
 */
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  if (!user.passwordHash) {
    const error = new Error('This account was created with Google. Please continue with Google or set a password.');
    error.statusCode = 401;
    error.code = 'PASSWORD_NOT_SET';
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // If user has not verified their email yet, prompt for OTP
  if (!user.emailVerified) {
    const otpCode = generateOtp();
    user.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
      lastSentAt: new Date()
    };
    await user.save();

    await emailService.sendOtpEmail({
      to: user.email,
      name: user.name,
      otp: otpCode
    });

    return {
      requireOtp: true,
      email: user.email,
      message: 'Please verify your email address to continue'
    };
  }

  const token = generateToken(user._id);

  return {
    user: formatUser(user),
    token
  };
};

/**
 * Verify 6-digit Email OTP
 */
const verifyOtp = async ({ email, otp }) => {
  if (!email || !otp) {
    const error = new Error('Email and verification code are required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const normalizedEmail = email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+otp.code +otp.expiresAt +otp.attempts +passwordHash');
  if (!user) {
    const error = new Error('No account found with this email');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (user.emailVerified) {
    const token = generateToken(user._id);
    return {
      message: 'Email is already verified',
      user: formatUser(user),
      token
    };
  }

  if (!user.otp || !user.otp.code) {
    const error = new Error('No active verification code found. Please request a new one.');
    error.statusCode = 400;
    error.code = 'OTP_EXPIRED';
    throw error;
  }

  // Check attempt limit (max 5)
  if (user.otp.attempts >= 5) {
    const error = new Error('Too many failed attempts. Please request a new verification code.');
    error.statusCode = 429;
    error.code = 'OTP_RATE_LIMITED';
    throw error;
  }

  // Check expiration (10 min)
  if (user.otp.expiresAt && Date.now() > new Date(user.otp.expiresAt).getTime()) {
    const error = new Error('Verification code has expired. Please request a new code.');
    error.statusCode = 400;
    error.code = 'OTP_EXPIRED';
    throw error;
  }

  // Check match
  if (user.otp.code !== otp.trim()) {
    user.otp.attempts = (user.otp.attempts || 0) + 1;
    await user.save();
    const remaining = 5 - user.otp.attempts;
    const error = new Error(`Incorrect verification code. ${remaining > 0 ? remaining + ' attempts remaining.' : 'Please request a new code.'}`);
    error.statusCode = 400;
    error.code = 'INVALID_OTP';
    throw error;
  }

  // OTP verified successfully
  user.emailVerified = true;
  user.otp = undefined;
  await user.save();

  // Ensure Subscription & Usage records exist
  const existingSub = await Subscription.findOne({ userId: user._id });
  if (!existingSub) {
    await Subscription.create({ userId: user._id, plan: 'free', status: 'active' });
  }
  const existingUsage = await Usage.findOne({ userId: user._id });
  if (!existingUsage) {
    await Usage.create({ userId: user._id });
  }

  const token = generateToken(user._id);

  return {
    message: 'Email verified successfully',
    user: formatUser(user),
    token
  };
};

/**
 * Resend 6-digit Email OTP
 */
const resendOtp = async ({ email }) => {
  if (!email) {
    const error = new Error('Email is required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const normalizedEmail = email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+otp.lastSentAt');
  if (!user) {
    const error = new Error('No account found with this email');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (user.emailVerified) {
    return { message: 'Email is already verified' };
  }

  // 60-second cooldown check
  if (user.otp && user.otp.lastSentAt) {
    const elapsed = Date.now() - new Date(user.otp.lastSentAt).getTime();
    if (elapsed < 60000) {
      const waitSeconds = Math.ceil((60000 - elapsed) / 1000);
      const error = new Error(`Please wait ${waitSeconds} seconds before requesting a new code`);
      error.statusCode = 429;
      error.code = 'COOLDOWN_ACTIVE';
      throw error;
    }
  }

  const otpCode = generateOtp();
  user.otp = {
    code: otpCode,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    attempts: 0,
    lastSentAt: new Date()
  };
  await user.save();

  await emailService.sendOtpEmail({
    to: user.email,
    name: user.name,
    otp: otpCode
  });

  return {
    message: 'A new verification code has been sent to your email'
  };
};

/**
 * Google SSO / Social Login via verified Google ID Token
 */
const googleLogin = async ({ idToken, credential }) => {
  const tokenToVerify = idToken || credential;
  if (!tokenToVerify) {
    const error = new Error('Google ID token is required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const client = getGoogleClient();

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: tokenToVerify,
      audience: clientId
    });
    payload = ticket.getPayload();
  } catch (verifyError) {
    const error = new Error(`Google token verification failed: ${verifyError.message}`);
    error.statusCode = 401;
    error.code = 'INVALID_GOOGLE_TOKEN';
    throw error;
  }

  if (!payload) {
    const error = new Error('Invalid Google token payload');
    error.statusCode = 401;
    error.code = 'INVALID_GOOGLE_TOKEN';
    throw error;
  }

  if (payload.email_verified !== true && payload.email_verified !== 'true') {
    const error = new Error('Google email is not verified');
    error.statusCode = 400;
    error.code = 'EMAIL_NOT_VERIFIED';
    throw error;
  }

  const normalizedEmail = payload.email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  let isNewUser = false;

  if (user) {
    // Existing user: Link Google identity without creating a duplicate
    let updated = false;
    if (!user.googleId && payload.sub) {
      user.googleId = payload.sub;
      updated = true;
    }
    if (!user.avatar && payload.picture) {
      user.avatar = payload.picture;
      updated = true;
    }
    if (!user.emailVerified) {
      user.emailVerified = true;
      updated = true;
    }
    if (updated) {
      await user.save();
    }
  } else {
    // New user: Create user with passwordHash null, name/avatar from payload, route through onboarding
    isNewUser = true;
    user = await User.create({
      name: payload.name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      passwordHash: null,
      avatar: payload.picture || '',
      authProvider: 'google',
      googleId: payload.sub || null,
      careerLevel: 'fresher',
      targetRole: '',
      plan: 'free',
      emailVerified: true
    });

    await Subscription.create({
      userId: user._id,
      plan: 'free',
      status: 'active'
    });

    await Usage.create({
      userId: user._id
    });
  }

  const token = generateToken(user._id);

  return {
    user: formatUser(user),
    token,
    isNewUser
  };
};

/**
 * Get current user profile by ID
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  const subscription = await Subscription.findOne({ userId });
  const usage = await Usage.findOne({ userId });

  return {
    ...formatUser(user),
    subscription: subscription || null,
    usage: usage || null
  };
};

/**
 * Update user profile details
 */
const updateUser = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  const allowedFields = ['name', 'avatar', 'careerLevel', 'targetRole', 'preferences'];
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      if (field === 'preferences') {
        user.preferences = {
          ...user.preferences,
          ...updates.preferences
        };
      } else {
        user[field] = updates[field];
      }
    }
  }

  await user.save();
  return await getUserById(userId);
};

/**
 * Change or set password for authenticated user
 */
const changePassword = async (userId, currentPassword, newPassword) => {
  if (!newPassword || newPassword.length < 6) {
    const error = new Error('New password must be at least 6 characters long');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // If user signed up with Google and has no password yet
  if (!user.passwordHash) {
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();
    return { message: 'Password set successfully', hasPassword: true };
  }

  // If user already has a password, verify current password
  if (!currentPassword) {
    const error = new Error('Current password is required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    const error = new Error('Current password does not match');
    error.statusCode = 400;
    error.code = 'INVALID_PASSWORD';
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  await user.save();

  return { message: 'Password changed successfully', hasPassword: true };
};

/**
 * Request password reset token
 */
const forgotPassword = async (email) => {
  const genericResponse = {
    message: 'If an account exists with that email address, a password reset link has been sent.'
  };

  if (!email) {
    return genericResponse;
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Return identical response to prevent email enumeration
    return genericResponse;
  }

  const resetToken = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  // Send password reset email with the link (token never returned in API response)
  await emailService.sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetToken
  });

  return genericResponse;
};

/**
 * Reset password using token
 */
const resetPassword = async (token, newPassword) => {
  if (!token || !newPassword || newPassword.length < 6) {
    const error = new Error('Valid token and password (min 6 chars) are required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    const error = new Error('Invalid or expired password reset token');
    error.statusCode = 400;
    error.code = 'INVALID_TOKEN';
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const newToken = generateToken(user._id);

  return {
    message: 'Password reset successfully',
    token: newToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      plan: user.plan
    }
  };
};

/**
 * Verify user email
 */
const verifyEmail = async (token) => {
  if (!token || typeof token !== 'string') {
    const error = new Error('Invalid or missing verification token');
    error.statusCode = 400;
    error.code = 'INVALID_TOKEN';
    throw error;
  }

  const user = await User.findOne({ verificationToken: token });
  if (!user) {
    const error = new Error('Invalid or expired verification token');
    error.statusCode = 400;
    error.code = 'INVALID_TOKEN';
    throw error;
  }

  user.emailVerified = true;
  user.verificationToken = undefined;
  await user.save();

  return { message: 'Email successfully verified' };
};

/**
 * Permanently delete user account and cascade delete all associated data
 * (resumes, files on disk, jobs, applications, generations, usage, subscription)
 */
const deleteAccount = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // 1. Delete physical resume files from disk
  const resumes = await Resume.find({ userId });
  for (const r of resumes) {
    if (r.fileUrl && r.fileUrl.startsWith('/uploads/resumes/')) {
      const filename = path.basename(r.fileUrl);
      const filePath = path.join(getResumeUploadDir(), filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.warn('Could not delete resume file from disk during account purge:', err.message);
        }
      }
    }
  }

  // 2. Cascade delete all user data across all models
  await Resume.deleteMany({ userId });
  await Job.deleteMany({ userId });
  await Application.deleteMany({ userId });
  await Generation.deleteMany({ userId });
  await Subscription.deleteMany({ userId });
  await Usage.deleteMany({ userId });

  // 3. Delete user document
  await user.deleteOne();

  return { message: 'Account and all associated candidate history deleted successfully' };
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  getUserById,
  updateUser,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  verifyOtp,
  resendOtp,
  generateToken,
  setGoogleClient,
  deleteAccount
};
