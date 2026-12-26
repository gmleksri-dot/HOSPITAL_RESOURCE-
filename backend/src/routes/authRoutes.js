const express = require('express');
const { rateLimit } = require('express-rate-limit');
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  loginValidation,
  createUserValidation,
} = require('../validators/authValidator');
const {
  login,
  me,
  createUser,
} = require('../controllers/authController');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

router.post('/login', loginLimiter, loginValidation, asyncHandler(login));
router.get('/me', authMiddleware, asyncHandler(me));
router.post(
  '/users',
  authMiddleware,
  authorizeRoles('admin'),
  createUserValidation,
  asyncHandler(createUser),
);

module.exports = router;
