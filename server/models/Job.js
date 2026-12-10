const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    extractedRequirements: {
      requiredSkills: [String],
      preferredSkills: [String],
      experienceLevel: String,
      educationRequirements: String,
      responsibilities: [String],
      keywords: [String],
      technologies: [String],
      softSkills: [String]
    },
    analysis: {
      matchScore: { type: Number, default: 0 },
      atsScore: { type: Number, default: 0 },
      skillsMatchScore: { type: Number, default: 0 },
      experienceMatchScore: { type: Number, default: 0 },
      matchingSkills: [String],
      missingSkills: [String],
      weakEvidence: [
        {
          skill: String,
          reason: String
        }
      ],
      recommendations: [String],
      source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Job', JobSchema);
