const express = require('express');

const configRoutes = require('./config.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const homeRoutes = require('./home.routes');
const collegeRoutes = require('./college.routes');
const courseRoutes = require('./course.routes');
const yearRoutes = require('./year.routes');
const semesterRoutes = require('./semester.routes');
const subjectRoutes = require('./subject.routes');
const materialRoutes = require('./material.routes');
const searchRoutes = require('./search.routes');
const bookmarkRoutes = require('./bookmark.routes');
const downloadRoutes = require('./download.routes');
const notificationRoutes = require('./notification.routes');
const reportRoutes = require('./report.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

// Mount API v1 Routes
router.use('/config', configRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/home', homeRoutes);
router.use('/colleges', collegeRoutes);
router.use('/courses', courseRoutes);
router.use('/years', yearRoutes);
router.use('/semesters', semesterRoutes);
router.use('/subjects', subjectRoutes);
router.use('/materials', materialRoutes);
router.use('/search', searchRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/downloads', downloadRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'StudyHub API is active and healthy 🚀',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
