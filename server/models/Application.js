const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: false
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: false
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
      default: 'Saved',
      index: true
    },
    matchScore: {
      type: Number,
      default: 0
    },
    atsScore: {
      type: Number,
      default: 0
    },
    coverLetter: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    timeline: [
      {
        status: String,
        date: { type: Date, default: Date.now },
        note: String
      }
    ],
    appliedAt: Date,
    interviewAt: Date
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Application', ApplicationSchema);
