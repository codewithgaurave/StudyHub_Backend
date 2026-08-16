const User = require('../models/User');
const College = require('../models/College');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const Material = require('../models/Material');
const Download = require('../models/Download');
const Report = require('../models/Report');
const Banner = require('../models/Banner');
const UserActivity = require('../models/UserActivity');
const { sendResponse, sendError } = require('../utils/response');
const { getPagination, formatPagination } = require('../utils/pagination');
const { formatBytes } = require('../utils/fileHelper');
const { MATERIAL_TYPES, REPORT_STATUS } = require('../utils/constants');

/**
 * @desc   Get comprehensive admin dashboard analytics (Section 31)
 * @route  GET /api/v1/admin/dashboard
 * @access Private (Admin / Content Manager)
 */
const getAdminDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalColleges,
      totalCourses,
      totalSubjects,
      totalMaterials,
      pendingApprovalsCount,
      totalDownloads,
      pendingReportsCount,
      questionPapersCount,
      notesCount,
      booksCount,
      recentUploads,
      allMaterials,
    ] = await Promise.all([
      User.countDocuments(),
      College.countDocuments(),
      Course.countDocuments(),
      Subject.countDocuments(),
      Material.countDocuments(),
      Material.countDocuments({ isApproved: false }),
      Download.countDocuments(),
      Report.countDocuments({ status: REPORT_STATUS.PENDING }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.QUESTION_PAPER }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.NOTES }),
      Material.countDocuments({ materialType: MATERIAL_TYPES.BOOK }),
      Material.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('subjectId', 'name code')
        .populate('uploadedBy', 'name email role'),
      Material.find().select('fileSizeBytes downloadCount'),
    ]);

    const totalStorageBytes = allMaterials.reduce((sum, m) => sum + (m.fileSizeBytes || 0), 0);
    const totalViews = allMaterials.reduce((sum, m) => sum + (m.viewCount || 0), 0);

    return sendResponse(res, 200, {
      success: true,
      message: 'Admin statistics retrieved successfully',
      data: {
        summary: {
          totalUsers,
          totalColleges,
          totalCourses,
          totalSubjects,
          totalMaterials,
          pendingApprovalsCount,
          totalDownloads,
          pendingReportsCount,
          totalStorage: formatBytes(totalStorageBytes),
          totalStorageBytes,
          totalViews,
        },
        materialBreakdown: {
          questionPapers: questionPapersCount,
          notes: notesCount,
          books: booksCount,
          others: totalMaterials - (questionPapersCount + notesCount + booksCount),
        },
        recentUploads,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get pending approval materials
 * @route  GET /api/v1/admin/pending-materials
 * @access Private (Admin / Content Manager)
 */
const getPendingMaterials = async (req, res, next) => {
  try {
    const materials = await Material.find({ isApproved: false })
      .populate('subjectId', 'name code')
      .populate('collegeId', 'name shortName')
      .populate('courseId', 'name shortName')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Pending approval materials retrieved successfully',
      data: materials,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get and create Banners
 * @route  GET /api/v1/admin/banners
 * @access Private (Admin)
 */
const getBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ order: 1 });
    return sendResponse(res, 200, {
      success: true,
      data: banners,
    });
  } catch (error) {
    next(error);
  }
};

const createBanner = async (req, res, next) => {
  try {
    const { title, subtitle, tag, actionType, actionTarget, order } = req.body;
    let imageUrl = '/uploads/banners/default_banner.png';

    if (req.file) {
      imageUrl = `/uploads/banners/${req.file.filename}`;
    }

    const banner = await Banner.create({
      title,
      subtitle: subtitle || '',
      imageUrl,
      tag: tag || 'Featured',
      actionType: actionType || 'screen',
      actionTarget: actionTarget || '',
      order: order ? Number(order) : 0,
    });

    return sendResponse(res, 201, {
      success: true,
      message: 'Banner created successfully',
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get real-time Live Activity Feed (Who is downloading, viewing, selecting what)
 * @route  GET /api/v1/admin/analytics/live-activity
 * @access Private (Admin)
 */
const getLiveActivityFeed = async (req, res, next) => {
  try {
    const { action, userId, collegeId, limit = 50 } = req.query;
    const filter = {};

    if (action) filter.action = action;
    if (userId) filter.userId = userId;
    if (collegeId) filter.collegeId = collegeId;

    const activities = await UserActivity.find(filter)
      .populate('userId', 'name email role profileImage')
      .populate('collegeId', 'name shortName logo')
      .populate('courseId', 'name shortName')
      .populate('subjectId', 'name code')
      .populate('materialId', 'title materialType fileName fileSize')
      .sort({ createdAt: -1 })
      .limit(Math.min(100, Number(limit)));

    return sendResponse(res, 200, {
      success: true,
      message: 'Live user activity feed fetched successfully',
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get Master Downloads Log with student demographics & timestamps
 * @route  GET /api/v1/admin/analytics/downloads-log
 * @access Private (Admin)
 */
const getMasterDownloadsLog = async (req, res, next) => {
  try {
    const { search, collegeId, courseId, materialId } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};
    if (materialId) filter.materialId = materialId;

    const [downloads, total] = await Promise.all([
      Download.find(filter)
        .populate('userId', 'name email phone collegeId courseId')
        .populate({
          path: 'materialId',
          populate: [
            { path: 'subjectId', select: 'name code department' },
            { path: 'collegeId', select: 'name shortName logo' },
            { path: 'courseId', select: 'name shortName' },
          ],
        })
        .sort({ downloadedAt: -1 })
        .skip(skip)
        .limit(limit),
      Download.countDocuments(filter),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Master download logs fetched successfully',
      data: downloads,
      pagination: formatPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get College & Course student demographics breakdown
 * @route  GET /api/v1/admin/analytics/colleges-breakdown
 * @access Private (Admin)
 */
const getCollegeDemographics = async (req, res, next) => {
  try {
    const [collegeStudents, courseStudents, topDownloadedMaterials, topSubjects] =
      await Promise.all([
        // Students count grouped by College
        User.aggregate([
          { $match: { collegeId: { $ne: null } } },
          { $group: { _id: '$collegeId', studentCount: { $sum: 1 } } },
          { $lookup: { from: 'colleges', localField: '_id', foreignField: '_id', as: 'college' } },
          { $unwind: '$college' },
          {
            $project: {
              _id: 1,
              studentCount: 1,
              collegeName: '$college.name',
              shortName: '$college.shortName',
              logo: '$college.logo',
              location: '$college.location',
            },
          },
          { $sort: { studentCount: -1 } },
        ]),

        // Students count grouped by Course
        User.aggregate([
          { $match: { courseId: { $ne: null } } },
          { $group: { _id: '$courseId', studentCount: { $sum: 1 } } },
          { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          {
            $project: {
              _id: 1,
              studentCount: 1,
              courseName: '$course.name',
              shortName: '$course.shortName',
            },
          },
          { $sort: { studentCount: -1 } },
        ]),

        // Top 10 Most Downloaded Materials
        Material.find({ isActive: true })
          .sort({ downloadCount: -1 })
          .limit(10)
          .select('title materialType downloadCount viewCount rating fileName fileSize')
          .populate('subjectId', 'name code')
          .populate('collegeId', 'shortName'),

        // Top 10 Most Popular Subjects
        Subject.find({ isActive: true })
          .sort({ downloadsCount: -1 })
          .limit(10)
          .select('name code rating downloadsCount materialsCount teacherName')
          .populate('courseId', 'shortName'),
      ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Demographics and trends analysis fetched successfully',
      data: {
        collegeDistribution: collegeStudents,
        courseDistribution: courseStudents,
        topDownloadedMaterials,
        topPopularSubjects: topSubjects,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get most searched keywords by students (Demand Trends)
 * @route  GET /api/v1/admin/analytics/searches
 * @access Private (Admin)
 */
const getPopularSearchKeywords = async (req, res, next) => {
  try {
    const popularSearches = await UserActivity.aggregate([
      { $match: { action: 'SEARCH_QUERY', searchQuery: { $ne: '' } } },
      {
        $group: {
          _id: { $toLower: '$searchQuery' },
          count: { $sum: 1 },
          lastSearchedAt: { $max: '$createdAt' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 25 },
      {
        $project: {
          query: '$_id',
          count: 1,
          lastSearchedAt: 1,
          _id: 0,
        },
      },
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Popular search query trends retrieved successfully',
      data: popularSearches,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboardStats,
  getPendingMaterials,
  getBanners,
  createBanner,
  getLiveActivityFeed,
  getMasterDownloadsLog,
  getCollegeDemographics,
  getPopularSearchKeywords,
};
