const express = require('express');
const {
  register,
  login,
  guestLogin,
  getMe,
  updateProfile,
  changePassword,
  getUserStats,
} = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const { uploadSingleFile } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validation.middleware');
const {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/auth.validator');
const { authLimiter } = require('../middlewares/rateLimiter.middleware');

const router = express.Router();

router.post('/register', authLimiter, registerValidator, validate, register);
router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/guest', guestLogin);

// Protected routes
router.get('/me', protect, getMe);
router.put(
  '/profile',
  protect,
  uploadSingleFile('profileImage'),
  updateProfileValidator,
  validate,
  updateProfile
);
router.put('/change-password', protect, changePasswordValidator, validate, changePassword);
router.get('/stats', protect, getUserStats);

module.exports = router;
