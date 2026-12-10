const fs = require('fs');
const path = require('path');
const Resume = require('../models/Resume');
const Usage = require('../models/Usage');
const User = require('../models/User');
const Generation = require('../models/Generation');
const { parseResumeText } = require('./resumeParser');
const { analyzeResumeWithAI } = require('./ai/aiClient');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Get all resumes for a user with authorization check
 */
const getUserResumes = async (userId) => {
  return await Resume.find({ userId }).sort({ isDefault: -1, updatedAt: -1 });
};

/**
 * Get single resume by ID verifying ownership (server-side authorization)
 */
const getResumeById = async (userId, resumeId) => {
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) {
    const error = new Error('Resume not found');
    error.statusCode = 404;
    error.code = 'RESUME_NOT_FOUND';
    throw error;
  }
  return resume;
};

/**
 * Upload and parse resume PDF or text
 */
const createResume = async (userId, { name, fileUrl, fileData, fileName, parsedData, analysis }) => {
  // 1. Enforce Free Plan limit (Max 2 resumes for free plan)
  const user = await User.findById(userId);
  const currentCount = await Resume.countDocuments({ userId });

  if (user && user.plan === 'free' && currentCount >= 2) {
    const limitError = new Error('Free plan includes up to 2 active resume versions. Upgrade to Pro for unlimited version branches.');
    limitError.statusCode = 403;
    limitError.code = 'LIMIT_EXCEEDED';
    throw limitError;
  }

  // 2. Handle File Storage if Base64 fileData is provided
  let storedFileUrl = fileUrl || '/uploads/resumes/default-resume.pdf';
  let extractedContent = null;

  if (fileData) {
    // Validate file extension if fileName provided
    if (fileName) {
      const ext = path.extname(fileName).toLowerCase();
      if (!ext || ext !== '.pdf') {
        const extError = new Error('Invalid file extension: Only .pdf files are supported');
        extError.statusCode = 400;
        extError.code = 'INVALID_FILE_EXTENSION';
        throw extError;
      }
    }

    const base64Data = fileData.replace(/^data:application\/pdf;base64,/, '').replace(/^data:.*;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Empty file check
    if (buffer.length === 0) {
      const emptyError = new Error('Uploaded file is empty (0 bytes). Please upload a valid document.');
      emptyError.statusCode = 400;
      emptyError.code = 'EMPTY_FILE';
      throw emptyError;
    }

    // Server-side file size limit: 5MB
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    if (buffer.length > MAX_FILE_SIZE) {
      const sizeError = new Error('File size exceeds 5MB limit');
      sizeError.statusCode = 400;
      sizeError.code = 'FILE_TOO_LARGE';
      throw sizeError;
    }

    // Server-side MIME & Magic Bytes validation: PDF starts with %PDF- (0x25 0x50 0x44 0x46)
    const magicHeader = buffer.subarray(0, 4).toString('utf-8');
    if (magicHeader !== '%PDF') {
      const typeError = new Error('Invalid file type: Only authentic PDF documents are permitted');
      typeError.statusCode = 400;
      typeError.code = 'INVALID_FILE_TYPE';
      throw typeError;
    }

    const filename = `resume_${userId}_${Date.now()}.pdf`;
    const filePath = path.join(uploadDir, filename);

    try {
      // Validate and parse PDF structure before storing
      extractedContent = await parseResumeText(buffer);
      fs.writeFileSync(filePath, buffer);
      storedFileUrl = `/uploads/resumes/${filename}`;
    } catch (err) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (_) {}
      }
      throw err;
    }
  }

  // Fallback or override with passed analysis/parsedData if no file buffer was uploaded
  if (!extractedContent) {
    extractedContent = await parseResumeText(name || 'Software Engineer');
  }

  const finalParsedData = parsedData || extractedContent.parsedData;
  let finalAnalysis = analysis;
  let analysisSource = 'fallback';
  if (!finalAnalysis) {
    finalAnalysis = await analyzeResumeWithAI({
      resumeText: finalParsedData.summary,
      parsedData: finalParsedData,
      resumeTitle: name
    });
    analysisSource = finalAnalysis.source || 'fallback';
  } else {
    analysisSource = finalAnalysis.source || 'fallback';
  }

  // First resume created is default, or unset others if requested
  const isDefault = currentCount === 0;

  const resume = await Resume.create({
    userId,
    name: name || 'Master Resume',
    fileUrl: storedFileUrl,
    fileType: 'pdf',
    parsedData: finalParsedData,
    analysis: finalAnalysis,
    isDefault,
    version: `v${currentCount + 1}.0`
  });

  // Track usage
  await Usage.findOneAndUpdate(
    { userId },
    { $inc: { resumeUploads: 1 } },
    { upsert: true }
  );

  // Track Generation audit record
  await Generation.create({
    userId,
    type: 'resume_analysis',
    inputReference: { resumeId: resume._id },
    output: finalAnalysis,
    source: analysisSource,
    model: analysisSource === 'gemini' ? 'gemini-2.5-flash' : 'local-fallback',
    tokensUsed: analysisSource === 'gemini' ? 420 : 0
  });

  return { resume, source: analysisSource };
};

/**
 * Update resume details or toggle default
 */
const updateResume = async (userId, resumeId, updates) => {
  const resume = await getResumeById(userId, resumeId);

  if (updates.isDefault) {
    // Only one default resume at a time (Decisions.md & Prompt Requirement)
    await Resume.updateMany({ userId }, { isDefault: false });
    resume.isDefault = true;
  }

  if (updates.name) resume.name = updates.name.trim();
  if (updates.parsedData) resume.parsedData = updates.parsedData;
  if (updates.analysis) resume.analysis = updates.analysis;

  await resume.save();
  return resume;
};

/**
 * Duplicate a resume version
 */
const duplicateResume = async (userId, resumeId) => {
  // Check limit
  const user = await User.findById(userId);
  const currentCount = await Resume.countDocuments({ userId });

  if (user && user.plan === 'free' && currentCount >= 2) {
    const limitError = new Error('Free plan includes up to 2 active resume versions. Upgrade to Pro to create more branches.');
    limitError.statusCode = 403;
    limitError.code = 'LIMIT_EXCEEDED';
    throw limitError;
  }

  const original = await getResumeById(userId, resumeId);

  const duplicate = await Resume.create({
    userId,
    name: `${original.name} (Copy)`,
    fileUrl: original.fileUrl,
    fileType: original.fileType,
    parsedData: original.parsedData,
    analysis: original.analysis,
    isDefault: false,
    version: `v${currentCount + 1}.0`
  });

  return duplicate;
};

/**
 * Trigger AI re-analysis and optimization audit for a resume
 */
const analyzeResume = async (userId, resumeId) => {
  const resume = await getResumeById(userId, resumeId);

  // Parse and re-calculate scores from parsedData
  const textRepresentation = `
    ${resume.parsedData?.summary || ''}
    ${(resume.parsedData?.skills || []).join(', ')}
    ${(resume.parsedData?.experience || []).map((e) => `${e.title} at ${e.company}. ${e.description} ${(e.achievements || []).join('. ')}`).join('\n')}
  `;

  const newAnalysis = await analyzeResumeWithAI({
    resumeText: textRepresentation,
    parsedData: resume.parsedData,
    resumeTitle: resume.name
  });

  const source = newAnalysis.source || 'fallback';
  resume.analysis = newAnalysis;
  await resume.save();

  // Save Generation audit record per Architecture.md §12
  await Generation.create({
    userId,
    type: 'resume_analysis',
    inputReference: { resumeId: resume._id },
    output: newAnalysis,
    source,
    model: source === 'gemini' ? 'gemini-2.5-flash' : 'local-fallback',
    tokensUsed: source === 'gemini' ? 420 : 0
  });

  return { resume, source };
};

/**
 * Delete resume by ID
 */
const deleteResume = async (userId, resumeId) => {
  const resume = await getResumeById(userId, resumeId);
  const wasDefault = resume.isDefault;

  // Remove local file if exists in uploads
  if (resume.fileUrl && resume.fileUrl.startsWith('/uploads/resumes/')) {
    const filename = path.basename(resume.fileUrl);
    const fullPath = path.join(uploadDir, filename);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch (err) {
        console.warn('Could not delete resume file from disk:', err.message);
      }
    }
  }

  await resume.deleteOne();

  // If deleted resume was default, set next newest as default
  if (wasDefault) {
    const nextResume = await Resume.findOne({ userId }).sort({ updatedAt: -1 });
    if (nextResume) {
      nextResume.isDefault = true;
      await nextResume.save();
    }
  }

  return { message: 'Resume deleted successfully' };
};

module.exports = {
  getUserResumes,
  getResumeById,
  createResume,
  updateResume,
  duplicateResume,
  analyzeResume,
  deleteResume
};
