const Banner = require('../models/Banner');
const College = require('../models/College');
const Subject = require('../models/Subject');
const Material = require('../models/Material');
const Download = require('../models/Download');
const { sendResponse } = require('../utils/response');
const { MATERIAL_TYPES } = require('../utils/constants');

/**
 * @desc   Get aggregated Home dashboard data in a single request (Screen 4)
 * @route  GET /api/v1/home
 * @access Public / Optional Auth
 */
const getHomeDashboard = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : null;

    // Parallel fetch for lightning-fast performance
    const [
      banners,
      featuredColleges,
      popularSubjects,
      trendingMaterials,
      recentMaterials,
      questionPapersCount,
      notesCount,
      booksCount,
      guidesCount,
      syllabusCount,
      userDownloadsCount,
    ] = await Promise.all([
      // 1. Active Banners
      Banner.find({ isActive: true }).sort({ order: 1 }).limit(5),

      // 2. Featured Colleges (Screen 4 & 5)
      College.find({ isActive: true, isFeatured: true })
        .select('name shortName logo university location state subjectsCount materialsCount')
        .limit(6),

      // 3. Popular Subjects
      Subject.find({ isActive: true })
        .sort({ downloadsCount: -1, rating: -1 })
        .select('name code icon credits rating materialsCount downloadsCount teacherName')
        .limit(6),

      // 4. Trending Materials (Top downloads)
      Material.find({ isActive: true, isApproved: true })
        .sort({ downloadCount: -1, viewCount: -1 })
        .populate('subjectId', 'name code')
        .populate('collegeId', 'name shortName')
        .populate('courseId', 'shortName')
        .limit(6),

      // 5. Recent Materials
      Material.find({ isActive: true, isApproved: true })
        .sort({ createdAt: -1 })
        .populate('subjectId', 'name code')
        .populate('collegeId', 'name shortName')
        .populate('courseId', 'shortName')
        .limit(6),

      // 6-10. Quick Access Material Counts
      Material.countDocuments({ materialType: MATERIAL_TYPES.QUESTION_PAPER, isActive: true, isApproved: true }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.NOTES, isActive: true, isApproved: true }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.BOOK, isActive: true, isApproved: true }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.GUIDE, isActive: true, isApproved: true }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.SYLLABUS, isActive: true, isApproved: true }),

      // 11. User Downloads Count (if logged in)
      userId ? Download.countDocuments({ userId }) : Promise.resolve(0),
    ]);

    const quickAccess = [
      {
        id: 'question_paper',
        title: 'Previous Papers',
        icon: 'description',
        materialType: 'question_paper',
        count: questionPapersCount,
        color: '#4F46E5',
      },
      {
        id: 'notes',
        title: 'Notes',
        icon: 'menu_book',
        materialType: 'notes',
        count: notesCount,
        color: '#10B981',
      },
      {
        id: 'book',
        title: 'Books',
        icon: 'auto_stories',
        materialType: 'book',
        count: booksCount,
        color: '#F59E0B',
      },
      {
        id: 'guide',
        title: 'Guides',
        icon: 'school',
        materialType: 'guide',
        count: guidesCount,
        color: '#8B5CF6',
      },
      {
        id: 'syllabus',
        title: 'Syllabus',
        icon: 'assignment',
        materialType: 'syllabus',
        count: syllabusCount,
        color: '#EC4899',
      },
      {
        id: 'my_downloads',
        title: 'My Downloads',
        icon: 'download',
        materialType: 'downloads',
        count: userDownloadsCount,
        color: '#3B82F6',
      },
    ];

    return sendResponse(res, 200, {
      success: true,
      message: 'Home dashboard data fetched successfully',
      data: {
        banners: banners.length > 0 ? banners : [
          {
            title: 'Your Learning Our Priority',
            subtitle: 'Explore, Learn & Excel with verified materials',
            imageUrl: '/uploads/banners/home_banner.png',
            tag: 'Featured',
          },
        ],
        quickAccess,
        featuredColleges,
        popularSubjects,
        trendingMaterials,
        recentMaterials,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHomeDashboard,
};
