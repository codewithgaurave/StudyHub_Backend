const College = require('../models/College');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const Material = require('../models/Material');
const { sendResponse } = require('../utils/response');
const { logActivity } = require('../utils/activityLogger');

/**
 * @desc   Global search across Colleges, Courses, Subjects, and Materials
 * @route  GET /api/v1/search
 * @access Public
 */
const searchAll = async (req, res, next) => {
  try {
    const { q, type } = req.query;

    if (!q || q.trim() === '') {
      return sendResponse(res, 200, {
        success: true,
        message: 'Search query is empty',
        data: {
          colleges: [],
          subjects: [],
          materials: [],
          courses: [],
        },
      });
    }

    const regex = new RegExp(q.trim(), 'i');

    const searchColleges = () =>
      College.find({
        isActive: true,
        $or: [{ name: regex }, { shortName: regex }, { university: regex }, { location: regex }, { state: regex }],
      })
        .select('name shortName logo university location state type subjectsCount')
        .limit(10);

    const searchCourses = () =>
      Course.find({
        isActive: true,
        $or: [{ name: regex }, { shortName: regex }],
      })
        .populate('collegeId', 'name shortName')
        .limit(10);

    const searchSubjects = () =>
      Subject.find({
        isActive: true,
        $or: [{ name: regex }, { code: regex }, { department: regex }, { teacherName: regex }],
      })
        .populate('courseId', 'name shortName')
        .populate('semesterId', 'name semesterNumber')
        .limit(10);

    const searchMaterials = () =>
      Material.find({
        isActive: true,
        isApproved: true,
        $or: [
          { title: regex },
          { description: regex },
          { tags: regex },
          { author: regex },
          { fileName: regex },
        ],
      })
        .populate('subjectId', 'name code')
        .populate('collegeId', 'name shortName')
        .populate('courseId', 'name shortName')
        .sort({ downloadCount: -1, createdAt: -1 })
        .limit(15);

    let colleges = [];
    let courses = [];
    let subjects = [];
    let materials = [];

    if (!type || type === 'all') {
      [colleges, courses, subjects, materials] = await Promise.all([
        searchColleges(),
        searchCourses(),
        searchSubjects(),
        searchMaterials(),
      ]);
    } else if (type === 'colleges') {
      colleges = await searchColleges();
    } else if (type === 'subjects') {
      subjects = await searchSubjects();
    } else if (type === 'materials') {
      materials = await searchMaterials();
    }

    const totalResults = colleges.length + courses.length + subjects.length + materials.length;

    // Log Search Query for Big Data Trends
    logActivity({
      userId: req.user ? req.user._id : null,
      action: 'SEARCH_QUERY',
      searchQuery: q.trim(),
      req,
      metadata: { resultsFound: totalResults, searchType: type || 'all' },
    });

    return sendResponse(res, 200, {
      success: true,
      message: `Found ${totalResults} results matching '${q}'`,
      data: {
        totalResults,
        colleges,
        courses,
        subjects,
        materials,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchAll,
};
