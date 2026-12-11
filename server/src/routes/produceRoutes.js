const express = require('express');
const { body, param } = require('express-validator');
const {
  listProduce,
  getProduceById,
  createProduce,
  updateProduce,
  deleteProduce,
  getFarmerSummary,
} = require('../controllers/produceController');
const { PRODUCE_CATEGORIES, PRODUCE_UNITS } = require('../models/Produce');
const { authenticate, requireRole } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

const produceRules = [
  body('cropName')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Crop name must be 2-80 characters'),
  body('category')
    .isIn(PRODUCE_CATEGORIES)
    .withMessage(`Category must be one of: ${PRODUCE_CATEGORIES.join(', ')}`),
  body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be 0 or greater'),
  body('unit')
    .optional()
    .isIn(PRODUCE_UNITS)
    .withMessage(`Unit must be one of: ${PRODUCE_UNITS.join(', ')}`),
  body('pricePerUnit')
    .isFloat({ min: 1 })
    .withMessage('Price per unit must be at least 1'),
  body('harvestDate').isISO8601().withMessage('Valid harvest date is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
];

router.get('/', listProduce);
router.get('/farmer/summary', authenticate, requireRole('farmer'), getFarmerSummary);
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid produce ID')],
  validateRequest,
  getProduceById
);

router.post(
  '/',
  authenticate,
  requireRole('farmer'),
  produceRules,
  validateRequest,
  createProduce
);

router.put(
  '/:id',
  authenticate,
  requireRole('farmer'),
  [param('id').isMongoId().withMessage('Invalid produce ID')],
  validateRequest,
  updateProduce
);

router.delete(
  '/:id',
  authenticate,
  requireRole('farmer'),
  [param('id').isMongoId().withMessage('Invalid produce ID')],
  validateRequest,
  deleteProduce
);

module.exports = router;
