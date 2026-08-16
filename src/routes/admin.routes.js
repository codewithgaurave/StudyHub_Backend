const express = require('express');
const {
  getAdminDashboardStats,
  getPendingMaterials,
  getBanners,
  createBanner,
  getLiveActivityFeed,
  getMasterDownloadsLog,
  getCollegeDemographics,
  getPopularSearchKeywords,
} = require('../controllers/admin.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireStaff, requireAdmin } = require('../middlewares/admin.middleware');
const { uploadSingleFile } = require('../middlewares/upload.middleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', requireStaff, getAdminDashboardStats);
router.get('/pending-materials', requireStaff, getPendingMaterials);

// Big Data & Student Analytics
router.get('/analytics/live-activity', requireStaff, getLiveActivityFeed);
router.get('/analytics/downloads-log', requireStaff, getMasterDownloadsLog);
router.get('/analytics/colleges-breakdown', requireStaff, getCollegeDemographics);
router.get('/analytics/searches', requireStaff, getPopularSearchKeywords);

// Banner management
router.get('/banners', requireStaff, getBanners);
router.post('/banners', requireAdmin, uploadSingleFile('banner'), createBanner);

module.exports = router;
