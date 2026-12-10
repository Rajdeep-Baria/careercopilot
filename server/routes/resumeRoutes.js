const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { createResumeSchema, updateResumeSchema } = require('../validators/resumeValidator');
const { idParamSchema } = require('../validators/paramValidator');

router.use(protect); // Require auth for all resume endpoints

router.get('/', resumeController.getResumes);
router.post('/', validate(createResumeSchema), resumeController.createResume);
router.get('/:id', validate(idParamSchema, 'params'), resumeController.getResumeById);
router.patch('/:id', validate(idParamSchema, 'params'), validate(updateResumeSchema), resumeController.updateResume);
router.post('/:id/duplicate', validate(idParamSchema, 'params'), resumeController.duplicateResume);
router.post('/:id/analyze', validate(idParamSchema, 'params'), resumeController.analyzeResume);
router.delete('/:id', validate(idParamSchema, 'params'), resumeController.deleteResume);

module.exports = router;
