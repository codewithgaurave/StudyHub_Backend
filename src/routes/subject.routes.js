const express = require('express');
const {
  getSubjects,
  getSubjectDetails,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subject.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireStaff, requireAdmin } = require('../middlewares/admin.middleware');
const validate = require('../middlewares/validation.middleware');
const { subjectValidator } = require('../validators/subject.validator');

const router = express.Router();

// Public Routes
router.get('/', getSubjects);
router.get('/:id/details', getSubjectDetails); // Screen 10 Details
router.get('/:id', getSubjectById);

// Staff / Admin Routes
router.post('/', protect, requireStaff, subjectValidator, validate, createSubject);
router.put('/:id', protect, requireStaff, updateSubject);
router.delete('/:id', protect, requireAdmin, deleteSubject);

module.exports = router;
