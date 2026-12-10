const jobService = require('../services/jobService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get all user saved job analyses
 * @route   GET /api/jobs
 * @access  Private
 */
const getJobs = async (req, res, next) => {
  try {
    const jobs = await jobService.getUserJobs(req.user._id);
    return successResponse(res, { jobs }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job analysis by ID
 * @route   GET /api/jobs/:id
 * @access  Private
 */
const getJobById = async (req, res, next) => {
  try {
    const job = await jobService.getJobById(req.user._id, req.params.id);
    return successResponse(res, { job }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Analyze job description
 * @route   POST /api/jobs/analyze
 * @access  Private
 */
const analyzeJob = async (req, res, next) => {
  try {
    const { title, company, description, resumeId } = req.body;

    if (!title || !description) {
      return errorResponse(res, 'Please provide job title and description', 'VALIDATION_ERROR', 400);
    }

    const { job, source } = await jobService.analyzeJob(req.user._id, {
      title,
      company,
      description,
      resumeId
    });

    return successResponse(res, { job, source }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete saved job analysis
 * @route   DELETE /api/jobs/:id
 * @access  Private
 */
const deleteJob = async (req, res, next) => {
  try {
    const result = await jobService.deleteJob(req.user._id, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  analyzeJob,
  deleteJob
};
