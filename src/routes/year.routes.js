const express = require('express');
const { getYears, createYear, deleteYear } = require('../controllers/year.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');

const router = express.Router();

router.get('/', getYears);
router.post('/', protect, requireAdmin, createYear);
router.delete('/:id', protect, requireAdmin, deleteYear);

module.exports = router;
