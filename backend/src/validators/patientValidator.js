const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

const ALLOWED_CREATE_FIELDS = ['fullName', 'age', 'gender', 'phone', 'department'];
const ALLOWED_UPDATE_FIELDS = ['fullName', 'age', 'gender', 'phone', 'department', 'status'];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

function rejectUnknownFields(allowed) {
  return (req, res, next) => {
    const keys = Object.keys(req.body || {});
    const unknown = keys.filter((k) => !allowed.includes(k));
    if (unknown.length > 0) {
      return sendError(res, `Unknown field(s): ${unknown.join(', ')}`, 400);
    }
    return next();
  };
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid patient ID').toInt(),
  handleValidation,
];

const listPatientsValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('limit must be between 1 and 50')
    .toInt(),
  query('search').optional().isString().trim(),
  query('department').optional().isString().trim(),
  query('status').optional().isString().trim(),
  handleValidation,
];

const createPatientValidation = [
  rejectUnknownFields(ALLOWED_CREATE_FIELDS),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('age')
    .optional({ nullable: true })
    .isInt({ min: 0, max: 150 })
    .withMessage('Age must be an integer between 0 and 150')
    .toInt(),
  body('gender').optional({ nullable: true }).isString().trim().isLength({ max: 20 }),
  body('phone')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage('Phone number must be between 7 and 20 characters'),
  body('department').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  handleValidation,
];

const updatePatientValidation = [
  ...idParamValidation,
  rejectUnknownFields(ALLOWED_UPDATE_FIELDS),
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('age')
    .optional({ nullable: true })
    .isInt({ min: 0, max: 150 })
    .withMessage('Age must be an integer between 0 and 150')
    .toInt(),
  body('gender').optional({ nullable: true }).isString().trim().isLength({ max: 20 }),
  body('phone')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage('Phone number must be between 7 and 20 characters'),
  body('department').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('status').optional().isString().trim().isLength({ max: 30 }),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listPatientsValidation,
  createPatientValidation,
  updatePatientValidation,
};
