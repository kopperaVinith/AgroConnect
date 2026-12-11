const Produce = require('../models/Produce');
const Order = require('../models/Order');
const AppError = require('../middleware/AppError');

async function listProduce(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      organic = '',
      inStock = '',
      farmerId = '',
      sort = 'newest',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (organic === 'true') {
      filter.isOrganic = true;
    }

    if (inStock === 'true') {
      filter.quantity = { $gt: 0 };
    }

    if (farmerId) {
      filter.farmer = farmerId;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ cropName: regex }, { location: regex }, { description: regex }];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { pricePerUnit: 1 },
      price_desc: { pricePerUnit: -1 },
      quantity_desc: { quantity: -1 },
    };
    const sortBy = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Produce.find(filter)
        .populate('farmer', 'name farmName location phone')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Produce.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getProduceById(req, res, next) {
  try {
    const item = await Produce.findById(req.params.id)
      .populate('farmer', 'name farmName location phone')
      .lean();

    if (!item) {
      return next(new AppError('Produce listing not found.', 404));
    }

    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

async function createProduce(req, res, next) {
  try {
    const {
      cropName,
      category,
      quantity,
      unit,
      pricePerUnit,
      harvestDate,
      location,
      isOrganic,
      description,
    } = req.body;

    const produce = await Produce.create({
      farmer: req.user._id,
      cropName,
      category,
      quantity: Number(quantity),
      unit: unit || 'kg',
      pricePerUnit: Number(pricePerUnit),
      harvestDate,
      location: location || req.user.location,
      isOrganic: Boolean(isOrganic),
      description: description || '',
    });

    const populated = await Produce.findById(produce._id)
      .populate('farmer', 'name farmName location phone')
      .lean();

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

async function updateProduce(req, res, next) {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) {
      return next(new AppError('Produce listing not found.', 404));
    }

    if (produce.farmer.toString() !== req.user._id.toString()) {
      return next(new AppError('You can only edit your own produce listings.', 403));
    }

    const editableFields = [
      'cropName',
      'category',
      'quantity',
      'unit',
      'pricePerUnit',
      'harvestDate',
      'location',
      'isOrganic',
      'description',
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        produce[field] = req.body[field];
      }
    }

    await produce.save();

    const populated = await Produce.findById(produce._id)
      .populate('farmer', 'name farmName location phone')
      .lean();

    res.json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteProduce(req, res, next) {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) {
      return next(new AppError('Produce listing not found.', 404));
    }

    if (produce.farmer.toString() !== req.user._id.toString()) {
      return next(new AppError('You can only delete your own produce listings.', 403));
    }

    const activeOrderCount = await Order.countDocuments({
      produce: produce._id,
      status: { $in: ['Pending', 'Confirmed', 'Dispatched'] },
    });

    if (activeOrderCount > 0) {
      return next(
        new AppError(
          'Cannot delete listing while there are active orders in progress.',
          400
        )
      );
    }

    await produce.deleteOne();
    res.json({
      success: true,
      message: 'Produce listing removed.',
    });
  } catch (err) {
    next(err);
  }
}

async function getFarmerSummary(req, res, next) {
  try {
    const farmerId = req.user._id;
    const [listings, orders] = await Promise.all([
      Produce.find({ farmer: farmerId }).sort({ createdAt: -1 }).lean(),
      Order.find({ farmer: farmerId }).lean(),
    ]);

    const totalStockValue = listings.reduce(
      (sum, item) => sum + item.quantity * item.pricePerUnit,
      0
    );
    const lowStockCount = listings.filter((item) => item.status === 'low_stock').length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedRevenue = orders
      .filter((o) => o.status === 'Delivered')
      .reduce((sum, o) => sum + o.totalPrice, 0);

    res.json({
      success: true,
      data: {
        listings,
        metrics: {
          totalListings: listings.length,
          availableListings: listings.filter((i) => i.quantity > 0).length,
          lowStockCount,
          totalStockValue,
          pendingOrders,
          completedRevenue,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProduce,
  getProduceById,
  createProduce,
  updateProduce,
  deleteProduce,
  getFarmerSummary,
};
