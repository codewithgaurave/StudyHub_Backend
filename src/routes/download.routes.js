const express = require('express');
const {
  getUserDownloads,
  deleteDownload,
} = require('../controllers/download.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(protect); // All user downloads library routes require authentication

router.get('/', getUserDownloads);
router.delete('/:id', deleteDownload);

module.exports = router;
