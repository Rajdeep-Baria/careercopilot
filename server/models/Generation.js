const mongoose = require('mongoose');

const GenerationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: [
        'resume_analysis',
        'job_analysis',
        'resume_optimization',
        'cover_letter',
        'interview_questions',
        'interview_feedback',
        'mock_interview'
      ],
      required: true
    },
    inputReference: {
      resumeId: mongoose.Schema.Types.ObjectId,
      jobId: mongoose.Schema.Types.ObjectId,
      applicationId: mongoose.Schema.Types.ObjectId,
      role: String,
      company: String
    },
    shownQuestions: [{ type: String }],
    shownQuestionHashes: [{ type: String }],
    output: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    source: {
      type: String,
      enum: ['gemini', 'fallback'],
      default: 'fallback'
    },
    model: {
      type: String,
      default: 'gemini-2.5-flash'
    },
    tokensUsed: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Generation', GenerationSchema);
