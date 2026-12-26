const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  idParamValidation,
  listTheatresValidation,
  createTheatreValidation,
  updateTheatreValidation,
  updateStatusValidation,
} = require('../validators/theatreValidator');
const {
  listTheatres,
  getTheatreStats,
  getTheatreById,
  getTheatreSchedule,
  createTheatre,
  updateTheatre,
  updateTheatreStatus,
} = require('../controllers/theatreController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', listTheatresValidation, asyncHandler(listTheatres));
router.get('/stats', asyncHandler(getTheatreStats));
router.get('/:id', idParamValidation, asyncHandler(getTheatreById));
router.get('/:id/schedule', idParamValidation, asyncHandler(getTheatreSchedule));
router.post(
  '/',
  authorizeRoles('admin', 'ot_coordinator'),
  createTheatreValidation,
  asyncHandler(createTheatre),
);
router.patch(
  '/:id',
  authorizeRoles('admin', 'ot_coordinator'),
  updateTheatreValidation,
  asyncHandler(updateTheatre),
);
router.patch(
  '/:id/status',
  authorizeRoles('admin', 'ot_coordinator'),
  updateStatusValidation,
  asyncHandler(updateTheatreStatus),
);

module.exports = router;
