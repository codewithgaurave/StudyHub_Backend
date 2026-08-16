const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Null for guest users
    },
    action: {
      type: String,
      required: true,
      enum: [
        'SELECT_COLLEGE',
        'SELECT_COURSE',
        'VIEW_MATERIAL',
        'DOWNLOAD_MATERIAL',
        'BOOKMARK_MATERIAL',
        'SEARCH_QUERY',
        'LOGIN',
        'REGISTER',
      ],
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      default: null,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    yearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AcademicYear',
      default: null,
    },
    semesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      default: null,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      default: null,
    },
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
      default: null,
    },
    searchQuery: {
      type: String,
      default: '',
      trim: true,
    },
    ipAddress: {
      type: String,
      default: '',
    },
    deviceInfo: {
      type: String,
      default: 'Mobile App',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

userActivitySchema.index({ action: 1, createdAt: -1 });
userActivitySchema.index({ userId: 1, createdAt: -1 });
userActivitySchema.index({ collegeId: 1, courseId: 1 });
userActivitySchema.index({ materialId: 1 });
userActivitySchema.index({ searchQuery: 'text' });

module.exports = mongoose.model('UserActivity', userActivitySchema);
