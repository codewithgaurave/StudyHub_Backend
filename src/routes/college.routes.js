const express = require('express');
const {
  getColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  deleteCollege,
} = require('../controllers/college.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');
const { uploadSingleFile } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validation.middleware');
const { collegeValidator } = require('../validators/college.validator');

const router = express.Router();

// Public
router.get('/', getColleges);
router.get('/:id', getCollegeById);

// Admin Only
router.post(
  '/',
  protect,
  requireAdmin,
  uploadSingleFile('logo'),
  collegeValidator,
  validate,
  createCollege
);
router.put('/:id', protect, requireAdmin, uploadSingleFile('logo'), updateCollege);
router.delete('/:id', protect, requireAdmin, deleteCollege);

module.exports = router;
