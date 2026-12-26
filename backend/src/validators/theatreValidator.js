const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_THEATRE_STATUSES = [
  'available',
  'booked',
  'in_surgery',
  'cleaning',
  'maintenance',
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid theatre ID').toInt(),
  handleValidation,
];

const listTheatresValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('status').optional().isIn(ALLOWED_THEATRE_STATUSES),
  handleValidation,
];

const createTheatreValidation = [
  body('theatreName')
    .trim()
    .notEmpty()
    .withMessage('theatreName is required')
    .isLength({ max: 100 }),
  body('theatreType').optional({ nullable: true }).isString().trim().isLength({ max: 60 }),
  handleValidation,
];

const updateTheatreValidation = [
  ...idParamValidation,
  body('theatreName').optional().trim().isLength({ min: 2, max: 100 }),
  body('theatreType').optional({ nullable: true }).isString().trim().isLength({ max: 60 }),
  handleValidation,
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .isIn(ALLOWED_THEATRE_STATUSES)
    .withMessage(`Status must be one of: ${ALLOWED_THEATRE_STATUSES.join(', ')}`),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listTheatresValidation,
  createTheatreValidation,
  updateTheatreValidation,
  updateStatusValidation,
  ALLOWED_THEATRE_STATUSES,
};
