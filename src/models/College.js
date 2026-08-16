const mongoose = require('mongoose');
const slugify = require('slugify');
const { COLLEGE_TYPES } = require('../utils/constants');

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide college name'],
      unique: true,
      trim: true,
    },
    shortName: {
      type: String,
      trim: true,
      default: '',
    },
    slug: {
      type: String,
      unique: true,
    },
    logo: {
      type: String,
      default: '',
    },
    university: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Please provide college location (e.g. New Delhi, Delhi)'],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: Object.values(COLLEGE_TYPES),
      default: COLLEGE_TYPES.STATE_UNIV,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    subjectsCount: {
      type: Number,
      default: 0,
    },
    materialsCount: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

// Generate slug before saving
collegeSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// Indexes for fast searching and filtering
collegeSchema.index({ name: 'text', university: 'text', location: 'text', state: 'text' });
collegeSchema.index({ state: 1, type: 1, isFeatured: 1 });

module.exports = mongoose.model('College', collegeSchema);
