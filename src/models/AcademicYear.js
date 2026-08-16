const mongoose = require('mongoose');

const academicYearSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Please provide year name (e.g. 1st Year)'],
      trim: true,
    },
    yearNumber: {
      type: Number,
      required: [true, 'Year number is required (e.g. 1, 2, 3, 4)'],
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

academicYearSchema.index({ courseId: 1, yearNumber: 1 }, { unique: true });

module.exports = mongoose.model('AcademicYear', academicYearSchema);
