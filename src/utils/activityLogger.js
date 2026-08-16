const UserActivity = require('../models/UserActivity');

/**
 * Log user actions asynchronously for Big Data Analytics
 */
const logActivity = async ({
  userId = null,
  action,
  collegeId = null,
  courseId = null,
  yearId = null,
  semesterId = null,
  subjectId = null,
  materialId = null,
  searchQuery = '',
  req = null,
  metadata = {},
}) => {
  try {
    const ipAddress = req
      ? req.headers['x-forwarded-for'] || req.socket?.remoteAddress || ''
      : '';
    const deviceInfo = req ? req.headers['user-agent'] || 'Mobile App' : 'Mobile App';

    // If userId not explicitly passed, try getting from req.user
    const resolvedUserId = userId || (req && req.user ? req.user._id : null);

    await UserActivity.create({
      userId: resolvedUserId,
      action,
      collegeId,
      courseId,
      yearId,
      semesterId,
      subjectId,
      materialId,
      searchQuery,
      ipAddress,
      deviceInfo,
      metadata,
    });
  } catch (err) {
    // Non-blocking: log error without breaking the user request
    console.error('Activity logging error:', err.message);
  }
};

module.exports = {
  logActivity,
};
