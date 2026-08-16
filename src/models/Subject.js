const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      default: null,
    },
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
    semesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Semester ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Please provide subject name (e.g. Operating System)'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Please provide subject code (e.g. CS-301)'],
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'Computer Science',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    credits: {
      type: Number,
      default: 4,
    },
    icon: {
      type: String,
      default: '',
    },
    teacherName: {
      type: String,
      trim: true,
      default: 'Dr. Rajesh Kumar',
    },
    teacherTitle: {
      type: String,
      trim: true,
      default: 'Associate Professor',
    },
    teacherImage: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    materialsCount: {
      type: Number,
      default: 0,
    },
    downloadsCount: {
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

subjectSchema.index({ courseId: 1, semesterId: 1 });
subjectSchema.index({ name: 'text', code: 'text', department: 'text' });

module.exports = mongoose.model('Subject', subjectSchema);
