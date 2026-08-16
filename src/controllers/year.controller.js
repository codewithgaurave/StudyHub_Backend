const AcademicYear = require('../models/AcademicYear');
const Semester = require('../models/Semester');
const { sendResponse, sendError } = require('../utils/response');

/**
 * @desc   Get academic years for a course (Screen 7 - Year Selection)
 * @route  GET /api/v1/years
 * @access Public
 */
const getYears = async (req, res, next) => {
  try {
    const { courseId } = req.query;

    const filter = { isActive: true };
    if (courseId) filter.courseId = courseId;

    const years = await AcademicYear.find(filter)
      .populate('courseId', 'name shortName')
      .sort({ yearNumber: 1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Academic years fetched successfully',
      data: years,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create Year (Admin)
 * @route  POST /api/v1/years
 * @access Private (Admin)
 */
const createYear = async (req, res, next) => {
  try {
    const { courseId, name, yearNumber } = req.body;
    const year = await AcademicYear.create({ courseId, name, yearNumber });

    return sendResponse(res, 201, {
      success: true,
      message: 'Academic year created successfully',
      data: year,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete Year (Admin)
 * @route  DELETE /api/v1/years/:id
 * @access Private (Admin)
 */
const deleteYear = async (req, res, next) => {
  try {
    const year = await AcademicYear.findByIdAndDelete(req.params.id);
    if (!year) {
      return sendError(res, 404, { message: 'Academic year not found' });
    }
    await Semester.deleteMany({ yearId: year._id });

    return sendResponse(res, 200, {
      success: true,
      message: 'Year and related semesters deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getYears,
  createYear,
  deleteYear,
};
