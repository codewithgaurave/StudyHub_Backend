const AppConfig = require('../models/AppConfig');
const { sendResponse } = require('../utils/response');

/**
 * @desc   Get application config, onboarding slides, and quick categories
 * @route  GET /api/v1/config
 * @access Public (Used by Splash Screen 1 & Onboarding Screen 2)
 */
const getAppConfig = async (req, res, next) => {
  try {
    let config = await AppConfig.findOne({ key: 'app_settings' });

    if (!config) {
      // Default fallback config
      config = {
        appName: 'StudyHub',
        appTagline: 'All Study Materials in One App',
        appVersion: '1.0.0',
        minRequiredVersion: '1.0.0',
        isMaintenanceMode: false,
        maintenanceMessage: 'StudyHub is undergoing maintenance. Please check back shortly!',
        contactEmail: 'support@studyhub.com',
        onboardingSlides: [
          {
            id: 1,
            title: 'All Study Materials',
            description: 'Notes, Books, Guides and Previous Papers - All in One Place',
            imageUrl: '/uploads/banners/onboarding1.png',
          },
          {
            id: 2,
            title: 'Previous Year Papers',
            description: 'Mid Sem, End Sem, and Backlog Papers for All Universities',
            imageUrl: '/uploads/banners/onboarding2.png',
          },
          {
            id: 3,
            title: 'Organized by College & Course',
            description: 'Find materials specific to your syllabus, year and semester seamlessly',
            imageUrl: '/uploads/banners/onboarding3.png',
          },
        ],
        quickCategories: [
          { id: 'question_paper', name: 'Previous Papers', icon: 'description', materialType: 'question_paper', color: '#4A6CF7' },
          { id: 'notes', name: 'Notes', icon: 'menu_book', materialType: 'notes', color: '#10B981' },
          { id: 'book', name: 'Books', icon: 'auto_stories', materialType: 'book', color: '#F59E0B' },
          { id: 'guide', name: 'Guides', icon: 'school', materialType: 'guide', color: '#8B5CF6' },
          { id: 'syllabus', name: 'Syllabus', icon: 'assignment', materialType: 'syllabus', color: '#EC4899' },
          { id: 'downloads', name: 'My Downloads', icon: 'download', materialType: 'downloads', color: '#3B82F6' },
        ],
      };
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'App configuration retrieved successfully',
      data: config,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAppConfig,
};
