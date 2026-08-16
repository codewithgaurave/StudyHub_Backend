const express = require('express');
const {
  getAllUsers,
  getUserById,
  updateUser,
  toggleBlockUser,
  deleteUser,
  getUserActivity,
} = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireAdmin } = require('../middlewares/admin.middleware');
const { uploadSingleFile } = require('../middlewares/upload.middleware');

const router = express.Router();

// All user management routes strictly require Admin permissions
router.use(protect, requireAdmin);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', uploadSingleFile('profileImage'), updateUser);
router.patch('/:id/block', toggleBlockUser); // Block / Unblock user
router.delete('/:id', deleteUser);
router.get('/:id/activity', getUserActivity);

module.exports = router;
