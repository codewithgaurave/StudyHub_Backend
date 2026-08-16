const mongoose = require('mongoose');

const appConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'app_settings',
    },
    appName: {
      type: String,
      default: 'StudyHub',
    },
    appTagline: {
      type: String,
      default: 'All Study Materials in One App',
    },
    appVersion: {
      type: String,
      default: '1.0.0',
    },
    minRequiredVersion: {
      type: String,
      default: '1.0.0',
    },
    isMaintenanceMode: {
      type: Boolean,
      default: false,
    },
    maintenanceMessage: {
      type: String,
      default: 'StudyHub is undergoing scheduled maintenance. Please check back shortly!',
    },
    contactEmail: {
      type: String,
      default: 'support@studyhub.com',
    },
    privacyPolicyUrl: {
      type: String,
      default: 'https://studyhub.com/privacy',
    },
    termsUrl: {
      type: String,
      default: 'https://studyhub.com/terms',
    },
    onboardingSlides: [
      {
        id: Number,
        title: String,
        description: String,
        imageUrl: String,
      },
    ],
    quickCategories: [
      {
        id: String,
        name: String,
        icon: String,
        materialType: String,
        color: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AppConfig', appConfigSchema);
