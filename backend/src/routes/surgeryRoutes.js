const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listSurgeriesValidation,
  createSurgeryValidation,
  updateSurgeryValidation,
  updateStatusValidation,
} = require('../validators/surgeryValidator');
const {
  listSurgeries,
  getUpcomingSurgeries,
  getSurgeryById,
  createSurgery,
  updateSurgery,
  updateSurgeryStatus,
  cancelSurgery,
} = require('../controllers/surgeryController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listSurgeriesValidation, asyncHandler(listSurgeries));
router.get('/upcoming', asyncHandler(getUpcomingSurgeries));
router.get('/:id', idParamValidation, asyncHandler(getSurgeryById));
router.post(
  '/',
  authorizeRoles('admin', 'ot_coordinator'),
  createSurgeryValidation,
  asyncHandler(createSurgery),
);
router.patch(
  '/:id',
  authorizeRoles('admin', 'ot_coordinator'),
  updateSurgeryValidation,
  asyncHandler(updateSurgery),
);
router.patch(
  '/:id/status',
  authorizeRoles('admin', 'ot_coordinator'),
  updateStatusValidation,
  asyncHandler(updateSurgeryStatus),
);
router.post(
  '/:id/cancel',
  authorizeRoles('admin', 'ot_coordinator'),
  idParamValidation,
  asyncHandler(cancelSurgery),
);

module.exports = router;
