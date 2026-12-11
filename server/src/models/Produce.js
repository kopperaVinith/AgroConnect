const mongoose = require('mongoose');

const PRODUCE_CATEGORIES = [
  'Grains',
  'Vegetables',
  'Fruits',
  'Pulses',
  'Spices',
  'Dairy',
];

const PRODUCE_UNITS = ['kg', 'quintal', 'ton', 'crate', 'liter'];

const produceSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
      minlength: [2, 'Crop name must be at least 2 characters'],
      maxlength: [80, 'Crop name cannot exceed 80 characters'],
    },
    category: {
      type: String,
      enum: {
        values: PRODUCE_CATEGORIES,
        message: `Category must be one of: ${PRODUCE_CATEGORIES.join(', ')}`,
      },
      required: [true, 'Category is required'],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unit: {
      type: String,
      enum: {
        values: PRODUCE_UNITS,
        message: `Unit must be one of: ${PRODUCE_UNITS.join(', ')}`,
      },
      default: 'kg',
    },
    pricePerUnit: {
      type: Number,
      required: [true, 'Price per unit is required'],
      min: [1, 'Price per unit must be at least 1'],
    },
    harvestDate: {
      type: Date,
      required: [true, 'Harvest date is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['available', 'low_stock', 'sold_out'],
      default: 'available',
    },
  },
  { timestamps: true }
);

produceSchema.pre('save', function syncStockStatus(next) {
  if (this.quantity <= 0) {
    this.status = 'sold_out';
  } else if (this.quantity <= 10) {
    this.status = 'low_stock';
  } else {
    this.status = 'available';
  }
  next();
});

produceSchema.index({ cropName: 'text', location: 'text', description: 'text' });

module.exports = mongoose.model('Produce', produceSchema);
module.exports.PRODUCE_CATEGORIES = PRODUCE_CATEGORIES;
module.exports.PRODUCE_UNITS = PRODUCE_UNITS;
