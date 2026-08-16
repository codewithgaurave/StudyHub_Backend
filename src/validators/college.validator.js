const { body, param } = require('express-validator');

const collegeValidator = [
  body('name').trim().notEmpty().withMessage('College name is required'),
  body('location').trim().notEmpty().withMessage('College location is required'),
  body('shortName').optional().trim(),
  body('university').optional().trim(),
  body('state').optional().trim(),
  body('type').optional().trim(),
];

module.exports = {
  collegeValidator,
};
