const Semester = require('../models/Semester');
const { sendResponse, sendError } = require('../utils/response');

/**
 * @desc   Get semesters for a course and year (Screen 8 - Semester Selection)
 * @route  GET /api/v1/semesters
 * @access Public
 */
const getSemesters = async (req, res, next) => {
  try {
    const { courseId, yearId } = req.query;

    const filter = { isActive: true };
    if (courseId) filter.courseId = courseId;
    if (yearId) filter.yearId = yearId;

    const semesters = await Semester.find(filter)
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .sort({ semesterNumber: 1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Semesters fetched successfully',
      data: semesters,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create Semester (Admin)
 * @route  POST /api/v1/semesters
 * @access Private (Admin)
 */
const createSemester = async (req, res, next) => {
  try {
    const { courseId, yearId, name, semesterNumber } = req.body;
    const semester = await Semester.create({
      courseId,
      yearId,
      name,
      semesterNumber,
    });

    return sendResponse(res, 201, {
      success: true,
      message: 'Semester created successfully',
      data: semester,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete Semester (Admin)
 * @route  DELETE /api/v1/semesters/:id
 * @access Private (Admin)
 */
const deleteSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findByIdAndDelete(req.params.id);
    if (!semester) {
      return sendError(res, 404, { message: 'Semester not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Semester deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSemesters,
  createSemester,
  deleteSemester,
};
