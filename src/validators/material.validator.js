const { body } = require('express-validator');
const { MATERIAL_TYPES, EXAM_TYPES } = require('../utils/constants');

const createMaterialValidator = [
  body('title').trim().notEmpty().withMessage('Material title is required'),
  body('materialType')
    .isIn(Object.values(MATERIAL_TYPES))
    .withMessage(`Material type must be one of: ${Object.values(MATERIAL_TYPES).join(', ')}`),
  body('courseId').isMongoId().withMessage('Valid Course ID is required'),
  body('yearId').isMongoId().withMessage('Valid Year ID is required'),
  body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
  body('subjectId').isMongoId().withMessage('Valid Subject ID is required'),
  body('examType')
    .optional()
    .isIn(Object.values(EXAM_TYPES))
    .withMessage(`Exam type must be one of: ${Object.values(EXAM_TYPES).join(', ')}`),
  body('examYear')
    .optional()
    .isInt({ min: 1990, max: 2100 })
    .withMessage('Exam year must be a valid 4-digit year'),
];

module.exports = {
  createMaterialValidator,
};
