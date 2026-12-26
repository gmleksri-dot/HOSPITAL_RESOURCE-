const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listEquipmentValidation,
  createEquipmentValidation,
  updateEquipmentValidation,
  reserveValidation,
} = require('../validators/equipmentValidator');
const {
  listEquipment,
  getEquipmentStats,
  getEquipmentById,
  getEquipmentReservations,
  createEquipment,
  updateEquipment,
  reserveEquipment,
  releaseEquipmentReservation,
} = require('../controllers/equipmentController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listEquipmentValidation, asyncHandler(listEquipment));
router.get('/stats', asyncHandler(getEquipmentStats));
router.post(
  '/reservations',
  authorizeRoles('admin', 'ot_coordinator'),
  reserveValidation,
  asyncHandler(reserveEquipment),
);
router.post(
  '/reservations/:id/release',
  authorizeRoles('admin', 'ot_coordinator'),
  idParamValidation,
  asyncHandler(releaseEquipmentReservation),
);
router.get('/:id', idParamValidation, asyncHandler(getEquipmentById));
router.get('/:id/reservations', idParamValidation, asyncHandler(getEquipmentReservations));
router.post(
  '/',
  authorizeRoles('admin', 'ot_coordinator'),
  createEquipmentValidation,
  asyncHandler(createEquipment),
);
router.patch(
  '/:id',
  authorizeRoles('admin', 'ot_coordinator'),
  updateEquipmentValidation,
  asyncHandler(updateEquipment),
);

module.exports = router;
