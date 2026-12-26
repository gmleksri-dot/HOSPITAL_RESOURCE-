const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listBedsValidation,
  createBedValidation,
  allocateBedValidation,
  updateStatusValidation,
} = require('../validators/bedValidator');
const {
  listBeds,
  getBedStats,
  getBedById,
  getBedHistory,
  createBed,
  allocateBed,
  releaseBed,
  updateBedStatus,
} = require('../controllers/bedController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listBedsValidation, asyncHandler(listBeds));
router.get('/stats', asyncHandler(getBedStats));
router.get('/:id', idParamValidation, asyncHandler(getBedById));
router.get('/:id/history', idParamValidation, asyncHandler(getBedHistory));
router.post('/', authorizeRoles('admin'), createBedValidation, asyncHandler(createBed));
router.post(
  '/:id/allocate',
  authorizeRoles('admin', 'nurse'),
  allocateBedValidation,
  asyncHandler(allocateBed),
);
router.post(
  '/:id/release',
  authorizeRoles('admin', 'nurse'),
  idParamValidation,
  asyncHandler(releaseBed),
);
router.patch(
  '/:id/status',
  authorizeRoles('admin', 'nurse'),
  updateStatusValidation,
  asyncHandler(updateBedStatus),
);

module.exports = router;
