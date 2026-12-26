const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_BED_STATUSES = ['available', 'occupied', 'reserved', 'maintenance'];
const DIRECT_STATUS_UPDATES = ['available', 'maintenance'];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid bed ID').toInt(),
  handleValidation,
];

const listBedsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('status').optional().isIn(ALLOWED_BED_STATUSES),
  handleValidation,
];

const createBedValidation = [
  body('bedNumber')
    .trim()
    .notEmpty()
    .withMessage('bedNumber is required')
    .isLength({ max: 30 }),
  body('department').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('bedType').optional({ nullable: true }).isString().trim().isLength({ max: 50 }),
  body('status').optional().isIn(ALLOWED_BED_STATUSES),
  handleValidation,
];

const allocateBedValidation = [
  ...idParamValidation,
  body('patientId').isInt({ min: 1 }).withMessage('Valid patientId is required').toInt(),
  body('visitId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('visitId must be a positive integer')
    .toInt(),
  handleValidation,
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .isIn(DIRECT_STATUS_UPDATES)
    .withMessage('Direct status update only allows: available, maintenance'),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listBedsValidation,
  createBedValidation,
  allocateBedValidation,
  updateStatusValidation,
};
