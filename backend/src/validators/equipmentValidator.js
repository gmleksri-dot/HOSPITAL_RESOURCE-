const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  return next();
}

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt(),
  handleValidation,
];

const listEquipmentValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  handleValidation,
];

const createEquipmentValidation = [
  body('equipmentName').trim().notEmpty().withMessage('equipmentName is required').isLength({ max: 120 }),
  body('category').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('totalQuantity').isInt({ min: 0 }).withMessage('totalQuantity must be >= 0').toInt(),
  body('availableQuantity').isInt({ min: 0 }).withMessage('availableQuantity must be >= 0').toInt(),
  body('maintenanceQuantity').optional().isInt({ min: 0 }).withMessage('maintenanceQuantity must be >= 0').toInt(),
  handleValidation,
];

const updateEquipmentValidation = [
  ...idParamValidation,
  body('equipmentName').optional().trim().isLength({ min: 1, max: 120 }),
  body('category').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('totalQuantity').optional().isInt({ min: 0 }).toInt(),
  body('availableQuantity').optional().isInt({ min: 0 }).toInt(),
  body('maintenanceQuantity').optional().isInt({ min: 0 }).toInt(),
  handleValidation,
];

const reserveValidation = [
  body('surgeryId').isInt({ min: 1 }).withMessage('Valid surgeryId is required').toInt(),
  body('equipmentId').isInt({ min: 1 }).withMessage('Valid equipmentId is required').toInt(),
  body('quantity').isInt({ min: 1 }).withMessage('quantity must be a positive integer').toInt(),
  handleValidation,
];

module.exports = {
  idParamValidation,
  listEquipmentValidation,
  createEquipmentValidation,
  updateEquipmentValidation,
  reserveValidation,
};
