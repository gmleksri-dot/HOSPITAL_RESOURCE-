const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listValidation,
  createVisitValidation,
  updateStatusValidation,
  assignDoctorValidation,
} = require('../validators/emergencyValidator');
const {
  listVisits,
  getQueue,
  getStats,
  getVisitById,
  createVisit,
  updateVisitStatus,
  assignVisitDoctor,
} = require('../controllers/emergencyController');

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles('admin', 'doctor', 'nurse'));

router.get('/', listValidation, asyncHandler(listVisits));
router.get('/queue', asyncHandler(getQueue));
router.get('/stats', asyncHandler(getStats));
router.get('/:id', idParamValidation, asyncHandler(getVisitById));
router.post('/', createVisitValidation, asyncHandler(createVisit));
router.patch('/:id/status', updateStatusValidation, asyncHandler(updateVisitStatus));
router.patch('/:id/doctor', assignDoctorValidation, asyncHandler(assignVisitDoctor));

module.exports = router;
