const User = require('../../models/User');
const Resume = require('../../models/Resume');
const Job = require('../../models/Job');
const Usage = require('../../models/Usage');
const Generation = require('../../models/Generation');
const {
  tailorResumeWithAI,
  tailorResumePrompt,
  coverLetterPrompt,
  generateInterviewQuestionsWithAI,
  generateInterviewQuestionsPrompt,
  evaluateInterviewAnswerPrompt
} = require('./aiClient');

/**
 * Check usage limits for AI operations
 */
const checkAndRecordUsage = async (userId, featureName) => {
  const user = await User.findById(userId);
  const usage = await Usage.findOne({ userId });

  const limits = {
    free: {
      resumeOptimizations: 3,
      coverLetters: 2
    },
    pro: {
      resumeOptimizations: 1000,
      coverLetters: 1000
    },
    pro_annual: {
      resumeOptimizations: 1000,
      coverLetters: 1000
    }
  };

  const userPlan = user ? (user.plan || 'free') : 'free';
  const planLimits = limits[userPlan] || limits.free;

  const currentUsage = usage ? (usage[featureName] || 0) : 0;
  const maxAllowed = planLimits[featureName] || 3;

  if (currentUsage >= maxAllowed) {
    const error = new Error(`Monthly limit of ${maxAllowed} ${featureName} reached on your ${userPlan.toUpperCase()} plan. Upgrade to Pro for unlimited AI access.`);
    error.statusCode = 403;
    error.code = 'LIMIT_EXCEEDED';
    throw error;
  }

  // Record usage
  await Usage.findOneAndUpdate(
    { userId },
    { $inc: { [featureName]: 1 } },
    { upsert: true }
  );
};

/**
 * AI Resume Tailoring / Optimization
 */
const tailorResume = async (userId, { resumeId, jobId, content }) => {
  await checkAndRecordUsage(userId, 'resumeOptimizations');

  let resumeBullets = [];
  let targetRole = 'Target Role';
  let company = 'Target Company';
  let jobDescription = '';
  let requiredSkills = [];

  // Fetch actual resume bullet points from database
  if (resumeId) {
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (resume && resume.parsedData && resume.parsedData.experience) {
      resumeBullets = resume.parsedData.experience.flatMap((e) => e.achievements || []);
      if (resumeBullets.length === 0) {
        resumeBullets = resume.parsedData.experience.map((e) => e.description).filter(Boolean);
      }
    }
  }

  if (resumeBullets.length === 0) {
    const defaultResume = await Resume.findOne({ userId, isDefault: true });
    if (defaultResume && defaultResume.parsedData && defaultResume.parsedData.experience) {
      resumeBullets = defaultResume.parsedData.experience.flatMap((e) => e.achievements || []);
      if (resumeBullets.length === 0) {
        resumeBullets = defaultResume.parsedData.experience.map((e) => e.description).filter(Boolean);
      }
    }
  }

  if (content && content !== 'Sample resume bullet points' && content.trim().length > 10) {
    resumeBullets = [content];
  }

  // Fetch actual job details from database
  if (jobId) {
    const job = await Job.findOne({ _id: jobId, userId });
    if (job) {
      targetRole = job.title;
      company = job.company;
      jobDescription = job.description;
      requiredSkills = job.extractedRequirements?.requiredSkills || [];
    }
  }

  const aiResult = await tailorResumeWithAI({
    resumeBullets,
    targetRole,
    company,
    jobDescription,
    requiredSkills
  });

  const suggestions = aiResult.suggestions || aiResult;
  const source = aiResult.source || 'fallback';

  // Track generation
  await Generation.create({
    userId,
    type: 'resume_optimization',
    inputReference: { resumeId, jobId },
    output: { suggestions },
    source,
    model: source === 'gemini' ? 'gemini-2.5-flash' : 'local-fallback',
    tokensUsed: source === 'gemini' ? 350 : 0
  });

  return { suggestions, source };
};

/**
 * AI Cover Letter Generation
 */
const generateCoverLetter = async (userId, { company, role, tone, resumeId, jobId }) => {
  await checkAndRecordUsage(userId, 'coverLetters');

  const result = coverLetterPrompt({
    company: company || 'Target Company',
    role: role || 'Software Engineer',
    tone: tone || 'Professional'
  });

  // Track generation
  await Generation.create({
    userId,
    type: 'cover_letter',
    inputReference: { resumeId, jobId },
    output: result,
    model: 'gemini-2.5-flash',
    tokensUsed: 350
  });

  return result;
};

/**
 * AI Interview Question Generation (Resume-personalized, ever-fresh with refresh tracking)
 */
const generateInterviewQuestions = async (
  userId,
  { role, company, experienceLevel, resumeId, jobId, refresh }
) => {
  // 1. Fetch Candidate Resume
  let resume = null;
  if (resumeId) {
    resume = await Resume.findOne({ _id: resumeId, userId });
  }
  if (!resume) {
    resume = await Resume.findOne({ userId, isDefault: true });
  }
  if (!resume) {
    resume = await Resume.findOne({ userId }).sort({ updatedAt: -1 });
  }

  // 2. Fetch Job Context if requested or associated
  let job = null;
  if (jobId) {
    job = await Job.findOne({ _id: jobId, userId });
  }

  // Determine effective target role & company
  const targetRole = role || job?.title || (resume?.parsedData?.experience || [])[0]?.title || resume?.name || 'Software Engineer';
  const targetCompany = company || job?.company || 'Target Company';

  // 3. Retrieve previously shown questions for this user and candidate resume / role
  const historyQuery = {
    userId,
    type: 'interview_questions'
  };
  if (resume?._id) {
    historyQuery['inputReference.resumeId'] = resume._id;
  } else if (role) {
    historyQuery['inputReference.role'] = role;
  }

  const pastGenerations = await Generation.find(historyQuery)
    .sort({ createdAt: -1 })
    .limit(10);

  const previouslyShownQuestions = [];
  for (const gen of pastGenerations) {
    if (Array.isArray(gen.shownQuestions)) {
      previouslyShownQuestions.push(...gen.shownQuestions);
    }
  }

  // 4. Generate questions using AI engine (Gemini or resilient fallback)
  const result = await generateInterviewQuestionsWithAI({
    role: targetRole,
    company: targetCompany,
    experienceLevel: experienceLevel || 'Mid-Senior Level',
    resumeData: resume?.parsedData,
    resumeTitle: resume?.name,
    jobData: job,
    previouslyShownQuestions
  });

  const questions = result.questions || [];
  const source = result.source || 'fallback';

  const newShownQuestions = questions.map((q) => q.question);

  // 5. Persist generation record with shown questions for refresh tracking
  await Generation.create({
    userId,
    type: 'interview_questions',
    inputReference: {
      resumeId: resume?._id,
      jobId: job?._id,
      role: targetRole,
      company: targetCompany
    },
    shownQuestions: newShownQuestions,
    output: { questions },
    source,
    model: source === 'gemini' ? 'gemini-2.5-flash' : 'fallback-interview-engine',
    tokensUsed: source === 'gemini' ? 750 : 0
  });

  return { questions, source };
};

/**
 * AI Interview Answer Feedback Evaluation
 */
const evaluateInterviewAnswer = async (userId, { question, answer, category, mode, timing }) => {
  const evaluation = evaluateInterviewAnswerPrompt({ question, answer, category, mode, timing });

  await Generation.create({
    userId,
    type: 'interview_feedback',
    inputReference: { question, role: category },
    output: evaluation,
    model: 'gemini-2.5-flash',
    tokensUsed: 400
  });

  return evaluation;
};

module.exports = {
  tailorResume,
  generateCoverLetter,
  generateInterviewQuestions,
  evaluateInterviewAnswer
};
