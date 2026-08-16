const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      default: null, // Null means global course available across multiple colleges
    },
    name: {
      type: String,
      required: [true, 'Please provide course name (e.g. Bachelor of Technology)'],
      trim: true,
    },
    shortName: {
      type: String,
      required: [true, 'Please provide short course name (e.g. B.Tech)'],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'Engineering',
    },
    icon: {
      type: String,
      default: '',
    },
    duration: {
      type: String,
      default: '4 Years',
    },
    totalYears: {
      type: Number,
      default: 4,
    },
    totalSemesters: {
      type: Number,
      default: 8,
    },
    subjectsCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

courseSchema.index({ collegeId: 1, shortName: 1 });
courseSchema.index({ name: 'text', shortName: 'text' });

module.exports = mongoose.model('Course', courseSchema);
