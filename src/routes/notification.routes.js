const express = require('express');
const {
  getNotifications,
  createNotification,
  deleteNotification,
} = require('../controllers/notification.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');

const router = express.Router();

router.get('/', getNotifications);
router.post('/', protect, requireAdmin, createNotification);
router.delete('/:id', protect, requireAdmin, deleteNotification);

module.exports = router;
