const express = require('express');
const router = express.Router();
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { createApplicationSchema, updateApplicationSchema } = require('../validators/applicationValidator');
const { idParamSchema } = require('../validators/paramValidator');

router.use(protect);

router.route('/')
  .get(getApplications)
  .post(validate(createApplicationSchema), createApplication);

router.route('/:id')
  .get(validate(idParamSchema, 'params'), getApplicationById)
  .put(validate(idParamSchema, 'params'), validate(updateApplicationSchema), updateApplication)
  .delete(validate(idParamSchema, 'params'), deleteApplication);

module.exports = router;
