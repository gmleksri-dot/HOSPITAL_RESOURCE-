const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_AVAILABILITY = ['available', 'on_duty', 'in_surgery', 'off_duty'];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid doctor ID').toInt(),
  handleValidation,
];

const listDoctorsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('availability').optional().isIn(ALLOWED_AVAILABILITY),
  handleValidation,
];

const createDoctorValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 120 }),
  body('specialization').optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
  body('department').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('availability')
    .optional()
    .isIn(ALLOWED_AVAILABILITY)
    .withMessage(`Availability must be one of: ${ALLOWED_AVAILABILITY.join(', ')}`),
  handleValidation,
];

const updateDoctorValidation = [
  ...idParamValidation,
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('specialization').optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
  body('department').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('availability')
    .optional()
    .isIn(ALLOWED_AVAILABILITY)
    .withMessage(`Availability must be one of: ${ALLOWED_AVAILABILITY.join(', ')}`),
  handleValidation,
];

const createShiftValidation = [
  ...idParamValidation,
  body('startTime').notEmpty().withMessage('startTime is required'),
  body('endTime').notEmpty().withMessage('endTime is required'),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listDoctorsValidation,
  createDoctorValidation,
  updateDoctorValidation,
  createShiftValidation,
  ALLOWED_AVAILABILITY,
};
