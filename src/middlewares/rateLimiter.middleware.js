const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/response');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Max 300 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(res, 429, {
      message: 'Too many requests from this IP, please try again after 15 minutes.',
      error: 'RateLimitExceeded',
    });
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30, // Max 30 attempts per 15 minutes for auth endpoints
  handler: (req, res) => {
    return sendError(res, 429, {
      message: 'Too many login attempts. Please try again after 15 minutes.',
      error: 'AuthRateLimitExceeded',
    });
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
};
