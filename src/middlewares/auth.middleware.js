const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/response');

/**
 * Protect routes: Verify Bearer JWT token in Authorization header
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 401, {
      message: 'Not authorized to access this route. Please provide a valid token.',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'studyhub_secret_key_2025'
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, 401, {
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (!user.isActive) {
      return sendError(res, 403, {
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return sendError(res, 401, {
      message: 'Token verification failed or token has expired.',
      error: error.message,
    });
  }
};

/**
 * Optional Auth: If token is provided, attach req.user, otherwise continue as guest
 */
const optionalAuth = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'studyhub_secret_key_2025'
    );
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    } else {
      req.user = null;
    }
  } catch (err) {
    req.user = null;
  }

  next();
};

module.exports = {
  protect,
  optionalAuth,
};
