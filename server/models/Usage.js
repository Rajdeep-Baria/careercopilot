const mongoose = require('mongoose');

const UsageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    periodStart: {
      type: Date,
      default: Date.now
    },
    periodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    resumeUploads: {
      type: Number,
      default: 0
    },
    jobAnalyses: {
      type: Number,
      default: 0
    },
    resumeOptimizations: {
      type: Number,
      default: 0
    },
    coverLetters: {
      type: Number,
      default: 0
    },
    interviewQuestions: {
      type: Number,
      default: 0
    },
    applications: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Usage', UsageSchema);
