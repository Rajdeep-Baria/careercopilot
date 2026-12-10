const resumeService = require('../services/resumeService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get all user resumes
 * @route   GET /api/resumes
 * @access  Private
 */
const getResumes = async (req, res, next) => {
  try {
    const resumes = await resumeService.getUserResumes(req.user._id);
    return successResponse(res, { resumes }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single resume by ID
 * @route   GET /api/resumes/:id
 * @access  Private
 */
const getResumeById = async (req, res, next) => {
  try {
    const resume = await resumeService.getResumeById(req.user._id, req.params.id);
    return successResponse(res, { resume }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload / create a new resume
 * @route   POST /api/resumes
 * @access  Private
 */
const createResume = async (req, res, next) => {
  try {
    const { name, fileUrl, fileData, fileName, parsedData, analysis } = req.body;

    const { resume, source } = await resumeService.createResume(req.user._id, {
      name,
      fileUrl,
      fileData,
      fileName,
      parsedData,
      analysis
    });

    return successResponse(res, { resume, source }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a resume
 * @route   PATCH /api/resumes/:id
 * @access  Private
 */
const updateResume = async (req, res, next) => {
  try {
    const resume = await resumeService.updateResume(req.user._id, req.params.id, req.body);
    return successResponse(res, { resume }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Duplicate a resume
 * @route   POST /api/resumes/:id/duplicate
 * @access  Private
 */
const duplicateResume = async (req, res, next) => {
  try {
    const resume = await resumeService.duplicateResume(req.user._id, req.params.id);
    return successResponse(res, { resume }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Re-analyze a resume
 * @route   POST /api/resumes/:id/analyze
 * @access  Private
 */
const analyzeResume = async (req, res, next) => {
  try {
    const { resume, source } = await resumeService.analyzeResume(req.user._id, req.params.id);
    return successResponse(res, { resume, source }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resume
 * @route   DELETE /api/resumes/:id
 * @access  Private
 */
const deleteResume = async (req, res, next) => {
  try {
    const result = await resumeService.deleteResume(req.user._id, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResumes,
  getResumeById,
  createResume,
  updateResume,
  duplicateResume,
  analyzeResume,
  deleteResume
};
