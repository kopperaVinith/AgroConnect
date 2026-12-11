const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('./AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_agroconnect_secret_key';

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).lean();
    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired session token.', 401));
    }
    next(err);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied. Required role: ${roles.join(' or ')}.`, 403)
      );
    }
    next();
  };
}

module.exports = { authenticate, requireRole, JWT_SECRET };
