const Job = require('../models/Job');
const Resume = require('../models/Resume');
const Usage = require('../models/Usage');
const Generation = require('../models/Generation');
const { analyzeJobWithAI } = require('./ai/aiClient');

/**
 * Get all saved jobs for a user
 */
const getUserJobs = async (userId) => {
  return await Job.find({ userId }).sort({ updatedAt: -1 });
};

/**
 * Get single job by ID verifying ownership
 */
const getJobById = async (userId, jobId) => {
  const job = await Job.findOne({ _id: jobId, userId });
  if (!job) {
    const error = new Error('Job analysis not found');
    error.statusCode = 404;
    error.code = 'JOB_NOT_FOUND';
    throw error;
  }
  return job;
};

/**
 * Analyze job description against a user resume
 */
const analyzeJob = async (userId, { title, company, description, resumeId }) => {
  if (!title || !description) {
    const error = new Error('Job title and description are required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Fetch resume for real skill & experience matching
  let candidateSkills = [];
  let candidateExperience = [];
  let matchedResumeId = null;

  if (resumeId) {
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (resume && resume.parsedData) {
      candidateSkills = resume.parsedData.skills || [];
      candidateExperience = resume.parsedData.experience || [];
      matchedResumeId = resume._id;
    }
  } else {
    // Fallback to default user resume
    const defaultResume = await Resume.findOne({ userId, isDefault: true });
    if (defaultResume && defaultResume.parsedData) {
      candidateSkills = defaultResume.parsedData.skills || [];
      candidateExperience = defaultResume.parsedData.experience || [];
      matchedResumeId = defaultResume._id;
    }
  }

  // Call AI job analysis engine
  const aiResult = await analyzeJobWithAI({
    jobTitle: title,
    company: company || 'Target Company',
    jobDescription: description,
    candidateSkills,
    candidateExperience
  });

  const source = aiResult.source || 'fallback';

  const job = await Job.create({
    userId,
    title,
    company: company || 'Target Company',
    description,
    extractedRequirements: aiResult.extractedRequirements,
    analysis: aiResult.analysis
  });

  // Increment usage count
  await Usage.findOneAndUpdate(
    { userId },
    { $inc: { jobAnalyses: 1 } },
    { upsert: true }
  );

  // Track Generation record
  await Generation.create({
    userId,
    type: 'job_analysis',
    inputReference: {
      jobId: job._id,
      resumeId: matchedResumeId
    },
    output: aiResult,
    source,
    model: source === 'gemini' ? 'gemini-2.5-flash' : 'local-fallback',
    tokensUsed: source === 'gemini' ? 450 : 0
  });

  return { job, source };
};

/**
 * Delete job analysis by ID
 */
const deleteJob = async (userId, jobId) => {
  const job = await getJobById(userId, jobId);
  await job.deleteOne();
  return { message: 'Job analysis deleted successfully' };
};

module.exports = {
  getUserJobs,
  getJobById,
  analyzeJob,
  deleteJob
};
