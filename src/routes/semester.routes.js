const express = require('express');
const {
  getSemesters,
  createSemester,
  deleteSemester,
} = require('../controllers/semester.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');

const router = express.Router();

router.get('/', getSemesters);
router.post('/', protect, requireAdmin, createSemester);
router.delete('/:id', protect, requireAdmin, deleteSemester);

module.exports = router;
