const { sendError } = require('../utils/response');

/**
 * Custom AppError class
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Centralized Error Middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  let statusCode = err.statusCode || 500;

  // Log error in console in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('💥 Error caught in middleware:', err);
  }

  // Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found with invalid ID format: ${err.value}`;
    return sendError(res, 404, { message, error: 'CastError' });
  }

  // Mongoose Duplicate Key (11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = `Duplicate value entered for '${field}'. Please use another value.`;
    return sendError(res, 400, { message, error: 'DuplicateKeyError' });
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
    return sendError(res, 400, { message, error: 'ValidationError' });
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, {
      message: 'Invalid authorization token. Please login again.',
      error: 'InvalidToken',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, 401, {
      message: 'Your authorization token has expired. Please login again.',
      error: 'TokenExpired',
    });
  }

  // Multer Errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 400, {
        message: `File size exceeds the limit of ${process.env.MAX_FILE_SIZE_MB || 50}MB.`,
        error: 'FileSizeLimitExceeded',
      });
    }
    return sendError(res, 400, {
      message: err.message,
      error: 'MulterUploadError',
    });
  }

  // Default response
  return sendError(res, statusCode, {
    message: error.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

/**
 * 404 Not Found Middleware
 */
const notFoundHandler = (req, res, next) => {
  return sendError(res, 404, {
    message: `API endpoint not found: [${req.method}] ${req.originalUrl}`,
  });
};

module.exports = {
  AppError,
  errorHandler,
  notFoundHandler,
};
