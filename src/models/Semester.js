const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
    },
    yearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AcademicYear',
      required: [true, 'Year ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Please provide semester name (e.g. Semester 1)'],
      trim: true,
    },
    semesterNumber: {
      type: Number,
      required: [true, 'Semester number is required (e.g. 1 to 8)'],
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

semesterSchema.index({ courseId: 1, yearId: 1, semesterNumber: 1 }, { unique: true });

module.exports = mongoose.model('Semester', semesterSchema);
