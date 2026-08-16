const express = require('express');
const {
  toggleBookmark,
  getUserBookmarks,
} = require('../controllers/bookmark.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(protect); // All bookmark routes require authentication

router.get('/', getUserBookmarks);
router.post('/:materialId', toggleBookmark);
router.delete('/:materialId', toggleBookmark);

module.exports = router;
