const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { analyzeJobSchema } = require('../validators/jobValidator');
const { idParamSchema } = require('../validators/paramValidator');

router.use(protect); // All job routes protected

router.get('/', jobController.getJobs);
router.post('/analyze', validate(analyzeJobSchema), jobController.analyzeJob);
router.get('/:id', validate(idParamSchema, 'params'), jobController.getJobById);
router.delete('/:id', validate(idParamSchema, 'params'), jobController.deleteJob);

module.exports = router;
