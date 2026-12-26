const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listPatientsValidation,
  createPatientValidation,
  updatePatientValidation,
} = require('../validators/patientValidator');
const {
  listPatients,
  getPatientStats,
  getPatientById,
  createPatient,
  updatePatient,
} = require('../controllers/patientController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listPatientsValidation, asyncHandler(listPatients));
router.get('/stats', asyncHandler(getPatientStats));
router.get('/:id', idParamValidation, asyncHandler(getPatientById));
router.post(
  '/',
  authorizeRoles('admin', 'nurse'),
  createPatientValidation,
  asyncHandler(createPatient),
);
router.patch(
  '/:id',
  authorizeRoles('admin', 'nurse'),
  updatePatientValidation,
  asyncHandler(updatePatient),
);

module.exports = router;
