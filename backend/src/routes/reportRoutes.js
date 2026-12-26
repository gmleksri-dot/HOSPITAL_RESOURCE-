const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getBedUtilization,
  getEmergencyFlow,
  getTheatreUtilization,
  getEquipmentAvailability,
} = require('../controllers/reportController');

const router = express.Router();

router.use(authMiddleware);

router.get('/bed-utilization', asyncHandler(getBedUtilization));
router.get('/emergency-flow', asyncHandler(getEmergencyFlow));
router.get('/theatre-utilization', asyncHandler(getTheatreUtilization));
router.get('/equipment-availability', asyncHandler(getEquipmentAvailability));

module.exports = router;
