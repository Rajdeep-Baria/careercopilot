const aiService = require('../services/ai/aiService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Optimize resume content against job description
 * @route   POST /api/ai/tailor-resume
 * @access  Private
 */
const tailorResume = async (req, res, next) => {
  try {
    const { resumeId, jobId, content } = req.body;
    const result = await aiService.tailorResume(req.user._id, { resumeId, jobId, content });
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate tailored cover letter
 * @route   POST /api/ai/cover-letter
 * @access  Private
 */
const generateCoverLetter = async (req, res, next) => {
  try {
    const { company, role, tone, resumeId, jobId } = req.body;
    const result = await aiService.generateCoverLetter(req.user._id, {
      company,
      role,
      tone,
      resumeId,
      jobId
    });
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate tailored interview questions
 * @route   POST /api/ai/interview-questions
 * @access  Private
 */
const generateInterviewQuestions = async (req, res, next) => {
  try {
    const { role, company, experienceLevel, resumeId, jobId, refresh } = req.body;
    const result = await aiService.generateInterviewQuestions(req.user._id, {
      role,
      company,
      experienceLevel,
      resumeId,
      jobId,
      refresh
    });
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Evaluate interview answer against STAR method
 * @route   POST /api/ai/interview-feedback
 * @access  Private
 */
const evaluateInterviewAnswer = async (req, res, next) => {
  try {
    const { question, answer, category, mode, timing } = req.body;
    if (!answer) {
      return errorResponse(res, 'Please provide an answer to evaluate', 'VALIDATION_ERROR', 400);
    }
    const result = await aiService.evaluateInterviewAnswer(req.user._id, {
      question,
      answer,
      category,
      mode: mode || 'voice',
      timing: timing || {}
    });
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  tailorResume,
  generateCoverLetter,
  generateInterviewQuestions,
  evaluateInterviewAnswer
};

