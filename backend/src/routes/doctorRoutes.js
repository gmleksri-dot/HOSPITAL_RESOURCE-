const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listDoctorsValidation,
  createDoctorValidation,
  updateDoctorValidation,
  createShiftValidation,
} = require('../validators/doctorValidator');
const {
  listDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  listDoctorShifts,
  createDoctorShift,
} = require('../controllers/doctorController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listDoctorsValidation, asyncHandler(listDoctors));
router.get('/:id', idParamValidation, asyncHandler(getDoctorById));
router.post(
  '/',
  authorizeRoles('admin'),
  createDoctorValidation,
  asyncHandler(createDoctor),
);
router.patch(
  '/:id',
  authorizeRoles('admin'),
  updateDoctorValidation,
  asyncHandler(updateDoctor),
);
router.get('/:id/shifts', idParamValidation, asyncHandler(listDoctorShifts));
router.post(
  '/:id/shifts',
  authorizeRoles('admin'),
  createShiftValidation,
  asyncHandler(createDoctorShift),
);

module.exports = router;
