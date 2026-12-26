const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_STATUSES = [
  'waiting',
  'in_treatment',
  'admitted',
  'discharged',
  'transferred',
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid visit ID').toInt(),
  handleValidation,
];

const listValidation = [
  query('priority').optional().isInt({ min: 1, max: 3 }).toInt(),
  query('status').optional().isIn(ALLOWED_STATUSES),
  handleValidation,
];

const createVisitValidation = [
  body('patientId').isInt({ min: 1 }).withMessage('Valid patientId is required').toInt(),
  body('priority')
    .isInt({ min: 1, max: 3 })
    .withMessage('Priority must be 1 (Critical), 2 (Urgent), or 3 (Normal)')
    .toInt(),
  body('complaint').optional({ nullable: true }).isString().trim().isLength({ max: 255 }),
  body('arrivalTime').notEmpty().withMessage('arrivalTime is required'),
  handleValidation,
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .isIn(ALLOWED_STATUSES)
    .withMessage(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}`),
  handleValidation,
];

const assignDoctorValidation = [
  ...idParamValidation,
  body('doctorId').isInt({ min: 1 }).withMessage('Valid doctorId is required').toInt(),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listValidation,
  createVisitValidation,
  updateStatusValidation,
  assignDoctorValidation,
  ALLOWED_STATUSES,
};
