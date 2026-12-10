const applicationService = require('../services/applicationService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get all user applications
 * @route   GET /api/applications
 * @access  Private
 */
const getApplications = async (req, res, next) => {
  try {
    const applications = await applicationService.getUserApplications(req.user._id);
    return successResponse(res, { applications }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application by ID
 * @route   GET /api/applications/:id
 * @access  Private
 */
const getApplicationById = async (req, res, next) => {
  try {
    const application = await applicationService.getApplicationById(req.user._id, req.params.id);
    return successResponse(res, { application }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new application
 * @route   POST /api/applications
 * @access  Private
 */
const createApplication = async (req, res, next) => {
  try {
    const { company, position } = req.body;
    if (!company || !position) {
      return errorResponse(res, 'Company and position are required', 'VALIDATION_ERROR', 400);
    }

    const application = await applicationService.createApplication(req.user._id, req.body);
    return successResponse(res, { application }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application
 * @route   PUT /api/applications/:id
 * @access  Private
 */
const updateApplication = async (req, res, next) => {
  try {
    const application = await applicationService.updateApplication(req.user._id, req.params.id, req.body);
    return successResponse(res, { application }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete application
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
const deleteApplication = async (req, res, next) => {
  try {
    const result = await applicationService.deleteApplication(req.user._id, req.params.id);
    return successResponse(res, result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication
};
