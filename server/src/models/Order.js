const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const orderSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    produce: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produce',
      required: true,
    },
    cropNameSnapshot: {
      type: String,
      required: true,
    },
    unitSnapshot: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Order quantity is required'],
      min: [1, 'Order quantity must be at least 1'],
    },
    pricePerUnit: {
      type: Number,
      required: true,
      min: [1, 'Price per unit must be positive'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [1, 'Total price must be positive'],
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
      minlength: [5, 'Delivery address must be at least 5 characters'],
      maxlength: [250, 'Delivery address cannot exceed 250 characters'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ORDER_STATUSES,
        message: `Status must be one of: ${ORDER_STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
