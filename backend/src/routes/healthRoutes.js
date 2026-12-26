const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const {
  getHealth,
  getDatabaseHealth,
} = require('../controllers/healthController');

const router = express.Router();

router.get('/', getHealth);
router.get('/database', asyncHandler(getDatabaseHealth));

module.exports = router;
