const Application = require('../models/Application');

/**
 * Get all applications for a user
 */
const getUserApplications = async (userId) => {
  return await Application.find({ userId })
    .populate('jobId', 'title company description analysis')
    .populate('resumeId', 'title fileName parsedData')
    .sort({ updatedAt: -1 });
};

/**
 * Get single application by ID verifying user ownership
 */
const getApplicationById = async (userId, applicationId) => {
  const application = await Application.findOne({ _id: applicationId, userId })
    .populate('jobId')
    .populate('resumeId');

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    error.code = 'APPLICATION_NOT_FOUND';
    throw error;
  }

  return application;
};

/**
 * Create a new job application entry
 */
const createApplication = async (userId, data) => {
  const { company, position, jobId, resumeId, status, matchScore, atsScore, coverLetter, notes, appliedAt, interviewAt } = data;

  if (!company || !position) {
    const error = new Error('Company and position are required');
    error.statusCode = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const initialStatus = status || 'Saved';
  const initialTimeline = [
    {
      status: initialStatus,
      date: new Date(),
      note: `Added application for ${position} at ${company}`
    }
  ];

  const application = await Application.create({
    userId,
    company,
    position,
    jobId: jobId || null,
    resumeId: resumeId || null,
    status: initialStatus,
    matchScore: matchScore || 0,
    atsScore: atsScore || 0,
    coverLetter: coverLetter || '',
    notes: notes || '',
    timeline: initialTimeline,
    appliedAt: appliedAt || (initialStatus === 'Applied' ? new Date() : null),
    interviewAt: interviewAt || null
  });

  return await getApplicationById(userId, application._id);
};

/**
 * Update an existing job application
 */
const updateApplication = async (userId, applicationId, data) => {
  const application = await Application.findOne({ _id: applicationId, userId });

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    error.code = 'APPLICATION_NOT_FOUND';
    throw error;
  }

  const { company, position, status, jobId, resumeId, matchScore, atsScore, coverLetter, notes, note, appliedAt, interviewAt } = data;

  if (company !== undefined) application.company = company;
  if (position !== undefined) application.position = position;
  if (jobId !== undefined) application.jobId = jobId || null;
  if (resumeId !== undefined) application.resumeId = resumeId || null;
  if (matchScore !== undefined) application.matchScore = matchScore;
  if (atsScore !== undefined) application.atsScore = atsScore;
  if (coverLetter !== undefined) application.coverLetter = coverLetter;
  if (notes !== undefined) application.notes = notes;
  if (appliedAt !== undefined) application.appliedAt = appliedAt;
  if (interviewAt !== undefined) application.interviewAt = interviewAt;

  // Track status change in timeline
  if (status && status !== application.status) {
    const prevStatus = application.status;
    application.status = status;
    application.timeline.push({
      status,
      date: new Date(),
      note: note || `Status updated from ${prevStatus} to ${status}`
    });

    if (status === 'Applied' && !application.appliedAt) {
      application.appliedAt = new Date();
    }
  } else if (note) {
    // Adding note to timeline without changing status
    application.timeline.push({
      status: application.status,
      date: new Date(),
      note
    });
  }

  await application.save();
  return await getApplicationById(userId, application._id);
};

/**
 * Delete job application
 */
const deleteApplication = async (userId, applicationId) => {
  const application = await Application.findOne({ _id: applicationId, userId });

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    error.code = 'APPLICATION_NOT_FOUND';
    throw error;
  }

  await application.deleteOne();
  return { message: 'Application deleted successfully' };
};

module.exports = {
  getUserApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication
};
