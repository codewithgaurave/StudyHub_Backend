const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

/**
 * Middleware to check express-validator errors and return clean response
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return sendError(res, 400, {
      message: formattedErrors[0].message || 'Validation error occurred',
      errors: formattedErrors,
    });
  }
  next();
};

module.exports = validate;
