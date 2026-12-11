const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../middleware/AppError');
const { JWT_SECRET } = require('../middleware/auth');

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitizeUser(userDoc) {
  return {
    id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    farmName: userDoc.farmName || '',
    location: userDoc.location,
    phone: userDoc.phone || '',
    createdAt: userDoc.createdAt,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role, farmName, location, phone } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      farmName: role === 'farmer' ? farmName || `${name}'s Farm` : '',
      location,
      phone,
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res) {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
}

module.exports = { register, login, getProfile };
