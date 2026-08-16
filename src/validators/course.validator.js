const { body } = require('express-validator');

const courseValidator = [
  body('name').trim().notEmpty().withMessage('Course name is required'),
  body('shortName').trim().notEmpty().withMessage('Short course name is required (e.g. B.Tech)'),
  body('collegeId').optional().isMongoId().withMessage('Invalid college ID'),
  body('totalYears').optional().isNumeric().withMessage('Total years must be a number'),
  body('totalSemesters').optional().isNumeric().withMessage('Total semesters must be a number'),
];

module.exports = {
  courseValidator,
};
