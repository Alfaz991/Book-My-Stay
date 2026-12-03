const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect Middleware
 * Verifies the JWT token from the Authorization header ("Bearer <token>"),
 * loads the corresponding user (without password), and attaches it to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please sign in to continue.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Authentication token missing.',
      });
    }

    // Verify JWT signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user document (password is excluded by schema select: false)
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please sign in again.',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token. Please sign in again.',
      });
    }
    next(error);
  }
};

/**
 * adminOnly Middleware
 * Restricts route access to users with role === 'admin'.
 * Must be placed after `protect` middleware.
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges are required.',
    });
  }
  next();
};

module.exports = { protect, adminOnly };
