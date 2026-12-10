const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
    },
    passwordHash: {
      type: String,
      required: false,
      default: null,
      select: false
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local'
    },
    googleId: {
      type: String,
      default: null,
      sparse: true
    },
    avatar: {
      type: String,
      default: ''
    },
    careerLevel: {
      type: String,
      enum: ['student', 'fresher', 'entry', 'mid', 'senior', 'lead', 'executive'],
      default: 'fresher'
    },
    targetRole: {
      type: String,
      default: ''
    },
    preferences: {
      industry: { type: String, default: '' },
      location: { type: String, default: '' },
      remoteOnly: { type: Boolean, default: false },
      goal: { type: String, default: '' },
      skippedOnboarding: { type: Boolean, default: true }
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'pro_annual'],
      default: 'free'
    },
    emailVerified: {
      type: Boolean,
      default: false
    },
    otp: {
      code: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      attempts: { type: Number, default: 0, select: false },
      lastSentAt: { type: Date, select: false }
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    verificationToken: String
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

UserSchema.virtual('hasPassword').get(function () {
  return Boolean(this.passwordHash);
});

module.exports = mongoose.model('User', UserSchema);
