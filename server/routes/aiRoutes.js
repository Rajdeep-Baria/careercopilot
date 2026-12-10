const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimitMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  tailorResumeSchema,
  generateCoverLetterSchema,
  generateInterviewQuestionsSchema,
  evaluateInterviewAnswerSchema
} = require('../validators/aiValidator');

router.use(protect); // Protected AI endpoints
router.use(aiLimiter); // Protect AI endpoints from rapid quota drain

router.post('/tailor-resume', validate(tailorResumeSchema), aiController.tailorResume);
router.post('/cover-letter', validate(generateCoverLetterSchema), aiController.generateCoverLetter);
router.post('/interview-questions', validate(generateInterviewQuestionsSchema), aiController.generateInterviewQuestions);
router.post('/interview-feedback', validate(evaluateInterviewAnswerSchema), aiController.evaluateInterviewAnswer);

module.exports = router;
