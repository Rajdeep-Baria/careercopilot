const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Resume title is required'],
      trim: true
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required']
    },
    fileType: {
      type: String,
      enum: ['pdf'],
      default: 'pdf'
    },
    parsedData: {
      contact: {
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
        location: { type: String, default: '' }
      },
      summary: { type: String, default: '' },
      skills: [{ type: String }],
      experience: [
        {
          title: String,
          company: String,
          startDate: String,
          endDate: String,
          isCurrent: Boolean,
          description: String,
          achievements: [String]
        }
      ],
      education: [
        {
          degree: String,
          institution: String,
          graduationYear: String,
          gpa: String
        }
      ],
      projects: [
        {
          title: String,
          description: String,
          technologies: [String],
          link: String
        }
      ],
      certifications: [String],
      achievements: [String],
      links: [String]
    },
    analysis: {
      score: { type: Number, default: 0 },
      atsScore: { type: Number, default: 0 },
      formattingScore: { type: Number, default: 0 },
      contentScore: { type: Number, default: 0 },
      strengths: [String],
      weaknesses: [String],
      missingSections: [String],
      recommendations: [String],
      bulletAudit: [
        {
          experienceIndex: Number,
          bulletIndex: Number,
          company: String,
          jobTitle: String,
          originalText: String,
          level: { type: String, enum: ['Weak', 'Moderate', 'Strong'], default: 'Moderate' },
          actionVerb: String,
          hasMetric: Boolean,
          detectedMetric: String,
          feedback: String,
          improvedText: String,
          rationale: String,
          status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
        }
      ],
      cliches: [
        {
          phrase: String,
          count: Number,
          contextSnippet: String,
          alternatives: [String]
        }
      ],
      atsChecklist: [
        {
          id: String,
          label: String,
          passed: Boolean,
          severity: { type: String, default: 'info' },
          message: String
        }
      ],
      source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' }
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    version: {
      type: String,
      default: 'v1.0'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Resume', ResumeSchema);
