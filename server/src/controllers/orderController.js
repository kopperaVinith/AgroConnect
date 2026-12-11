const Order = require('../models/Order');
const Produce = require('../models/Produce');
const AppError = require('../middleware/AppError');

function computeStockStatus(quantity) {
  if (quantity <= 0) return 'sold_out';
  if (quantity <= 10) return 'low_stock';
  return 'available';
}

async function createOrder(req, res, next) {
  try {
    const { produceId, quantity, deliveryAddress, notes } = req.body;
    const orderQty = Number(quantity);

    const targetProduce = await Produce.findById(produceId);
    if (!targetProduce) {
      return next(new AppError('Produce listing not found.', 404));
    }

    if (targetProduce.farmer.toString() === req.user._id.toString()) {
      return next(new AppError('Farmers cannot order their own produce.', 400));
    }

    // Atomically decrement stock only if sufficient quantity remains
    const updatedProduce = await Produce.findOneAndUpdate(
      { _id: produceId, quantity: { $gte: orderQty } },
      { $inc: { quantity: -orderQty } },
      { new: true }
    );

    if (!updatedProduce) {
      return next(
        new AppError(
          `Insufficient stock. Only ${targetProduce.quantity} ${targetProduce.unit} available.`,
          400
        )
      );
    }

    const nextStatus = computeStockStatus(updatedProduce.quantity);
    if (updatedProduce.status !== nextStatus) {
      updatedProduce.status = nextStatus;
      await updatedProduce.save();
    }

    const totalPrice = orderQty * updatedProduce.pricePerUnit;

    const order = await Order.create({
      buyer: req.user._id,
      farmer: updatedProduce.farmer,
      produce: updatedProduce._id,
      cropNameSnapshot: updatedProduce.cropName,
      unitSnapshot: updatedProduce.unit,
      quantity: orderQty,
      pricePerUnit: updatedProduce.pricePerUnit,
      totalPrice,
      deliveryAddress,
      notes: notes || '',
    });

    const populated = await Order.findById(order._id)
      .populate('buyer', 'name location phone')
      .populate('farmer', 'name farmName location phone')
      .populate('produce', 'cropName category unit')
      .lean();

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

async function listOrders(req, res, next) {
  try {
    const query =
      req.user.role === 'farmer'
        ? { farmer: req.user._id }
        : { buyer: req.user._id };

    const orders = await Order.find(query)
      .populate('buyer', 'name location phone')
      .populate('farmer', 'name farmName location phone')
      .populate('produce', 'cropName category unit')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    const isFarmer = order.farmer.toString() === req.user._id.toString();
    const isBuyer = order.buyer.toString() === req.user._id.toString();

    if (!isFarmer && !isBuyer) {
      return next(new AppError('You are not authorized to update this order.', 403));
    }

    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return next(
        new AppError(`Cannot modify an order that is already ${order.status}.`, 400)
      );
    }

    if (isBuyer && !isFarmer) {
      if (status !== 'Cancelled' || order.status !== 'Pending') {
        return next(
          new AppError('Buyers can only cancel orders while they are Pending.', 403)
        );
      }
    }

    // Restore produce stock when an active order is cancelled
    if (status === 'Cancelled') {
      const produce = await Produce.findById(order.produce);
      if (produce) {
        produce.quantity += order.quantity;
        await produce.save();
      }
    }

    order.status = status;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('buyer', 'name location phone')
      .populate('farmer', 'name farmName location phone')
      .populate('produce', 'cropName category unit')
      .lean();

    res.json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, listOrders, updateOrderStatus };
