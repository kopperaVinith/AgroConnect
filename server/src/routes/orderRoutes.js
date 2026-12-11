const express = require('express');
const { body, param } = require('express-validator');
const {
  createOrder,
  listOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { ORDER_STATUSES } = require('../models/Order');
const { authenticate, requireRole } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.get('/', listOrders);

router.post(
  '/',
  requireRole('buyer'),
  [
    body('produceId').isMongoId().withMessage('Valid produceId is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('deliveryAddress')
      .trim()
      .isLength({ min: 5, max: 250 })
      .withMessage('Delivery address must be 5-250 characters'),
  ],
  validateRequest,
  createOrder
);

router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid order ID'),
    body('status')
      .isIn(ORDER_STATUSES)
      .withMessage(`Status must be one of: ${ORDER_STATUSES.join(', ')}`),
  ],
  validateRequest,
  updateOrderStatus
);

module.exports = router;
