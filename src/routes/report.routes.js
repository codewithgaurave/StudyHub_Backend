const express = require('express');
const {
  createReport,
  getReports,
  updateReport,
} = require('../controllers/report.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireStaff } = require('../middlewares/admin.middleware');

const router = express.Router();

// Student creates report
router.post('/', protect, createReport);

// Staff / Admin reviews report
router.get('/', protect, requireStaff, getReports);
router.put('/:id', protect, requireStaff, updateReport);

module.exports = router;
