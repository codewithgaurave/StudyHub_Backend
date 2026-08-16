const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/course.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');
const validate = require('../middlewares/validation.middleware');
const { courseValidator } = require('../validators/course.validator');

const router = express.Router();

router.get('/', getCourses);
router.get('/:id', getCourseById);

// Admin Only
router.post('/', protect, requireAdmin, courseValidator, validate, createCourse);
router.put('/:id', protect, requireAdmin, updateCourse);
router.delete('/:id', protect, requireAdmin, deleteCourse);

module.exports = router;
