const { body } = require('express-validator');

const subjectValidator = [
  body('name').trim().notEmpty().withMessage('Subject name is required'),
  body('code').trim().notEmpty().withMessage('Subject code is required (e.g. CS-301)'),
  body('courseId').isMongoId().withMessage('Valid Course ID is required'),
  body('yearId').isMongoId().withMessage('Valid Year ID is required'),
  body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
  body('collegeId').optional().isMongoId().withMessage('Invalid College ID'),
  body('credits').optional().isNumeric().withMessage('Credits must be a number'),
];

module.exports = {
  subjectValidator,
};
