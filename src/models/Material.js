const mongoose = require('mongoose');
const { MATERIAL_TYPES, EXAM_TYPES } = require('../utils/constants');

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide material title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    materialType: {
      type: String,
      enum: Object.values(MATERIAL_TYPES),
      required: [true, 'Material type is required'],
      default: MATERIAL_TYPES.QUESTION_PAPER,
    },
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
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject ID is required'],
    },
    // File Storage Information (Local Storage URL)
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
    },
    fileSize: {
      type: String,
      default: '1.5 MB', // Human readable: "2.4 MB"
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    fileType: {
      type: String,
      default: 'PDF',
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    // Academic & Metainfo
    author: {
      type: String,
      trim: true,
      default: 'StudyHub Contributor',
    },
    publisher: {
      type: String,
      trim: true,
      default: '',
    },
    examYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    examType: {
      type: String,
      enum: Object.values(EXAM_TYPES),
      default: EXAM_TYPES.END_SEM,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    pageCount: {
      type: Number,
      default: 1,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Optimize query indexes
materialSchema.index({ subjectId: 1, materialType: 1 });
materialSchema.index({ subjectId: 1, examType: 1, examYear: -1 });
materialSchema.index({ collegeId: 1, courseId: 1, semesterId: 1 });
materialSchema.index({ title: 'text', description: 'text', tags: 'text', author: 'text' });
materialSchema.index({ isFeatured: 1, createdAt: -1 });
materialSchema.index({ downloadCount: -1 });

module.exports = mongoose.model('Material', materialSchema);
