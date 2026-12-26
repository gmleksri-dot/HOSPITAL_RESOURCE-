const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_SURGERY_STATUSES = [
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid surgery ID').toInt(),
  handleValidation,
];

const listSurgeriesValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('theatreId').optional().isInt({ min: 1 }).toInt(),
  query('doctorId').optional().isInt({ min: 1 }).toInt(),
  query('status').optional().isIn(ALLOWED_SURGERY_STATUSES),
  handleValidation,
];

const createSurgeryValidation = [
  body('patientId').isInt({ min: 1 }).withMessage('Valid patientId is required').toInt(),
  body('doctorId').isInt({ min: 1 }).withMessage('Valid doctorId is required').toInt(),
  body('theatreId').isInt({ min: 1 }).withMessage('Valid theatreId is required').toInt(),
  body('surgeryType').trim().notEmpty().withMessage('surgeryType is required').isLength({ max: 100 }),
  body('startTime').notEmpty().withMessage('startTime is required'),
  body('endTime').notEmpty().withMessage('endTime is required'),
  handleValidation,
];

const updateSurgeryValidation = [
  ...idParamValidation,
  body('doctorId').optional().isInt({ min: 1 }).toInt(),
  body('theatreId').optional().isInt({ min: 1 }).toInt(),
  body('surgeryType').optional().trim().isLength({ min: 1, max: 100 }),
  handleValidation,
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .isIn(ALLOWED_SURGERY_STATUSES)
    .withMessage(`Status must be one of: ${ALLOWED_SURGERY_STATUSES.join(', ')}`),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listSurgeriesValidation,
  createSurgeryValidation,
  updateSurgeryValidation,
  updateStatusValidation,
};
