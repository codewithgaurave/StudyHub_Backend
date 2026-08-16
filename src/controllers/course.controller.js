const Course = require('../models/Course');
const AcademicYear = require('../models/AcademicYear');
const Semester = require('../models/Semester');
const { sendResponse, sendError } = require('../utils/response');

/**
 * @desc   Get all courses (optionally filtered by collegeId) - Screen 6
 * @route  GET /api/v1/courses
 * @access Public
 */
const getCourses = async (req, res, next) => {
  try {
    const { collegeId, category, search } = req.query;

    const filter = { isActive: true };

    if (collegeId) {
      filter.$or = [{ collegeId }, { collegeId: null }];
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { shortName: new RegExp(search, 'i') },
      ];
    }

    const courses = await Course.find(filter)
      .populate('collegeId', 'name shortName logo')
      .sort({ shortName: 1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Courses fetched successfully',
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single course by ID
 * @route  GET /api/v1/courses/:id
 * @access Public
 */
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('collegeId', 'name shortName logo');

    if (!course) {
      return sendError(res, 404, { message: 'Course not found' });
    }

    const years = await AcademicYear.find({ courseId: course._id, isActive: true }).sort({
      yearNumber: 1,
    });

    return sendResponse(res, 200, {
      success: true,
      message: 'Course details fetched successfully',
      data: {
        course,
        years,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create course with automatic Years & Semesters generation (Admin)
 * @route  POST /api/v1/courses
 * @access Private (Admin)
 */
const createCourse = async (req, res, next) => {
  try {
    const { name, shortName, category, collegeId, duration, totalYears = 4, totalSemesters = 8 } = req.body;

    const course = await Course.create({
      name,
      shortName,
      category: category || 'Engineering',
      collegeId: collegeId || null,
      duration: duration || `${totalYears} Years`,
      totalYears: Number(totalYears),
      totalSemesters: Number(totalSemesters),
    });

    // Auto-create Academic Years & Semesters for easy setup!
    const yearsToCreate = [];
    const semestersToCreate = [];

    for (let y = 1; y <= Number(totalYears); y++) {
      const yearDoc = await AcademicYear.create({
        courseId: course._id,
        name: `${y}${y === 1 ? 'st' : y === 2 ? 'nd' : y === 3 ? 'rd' : 'th'} Year`,
        yearNumber: y,
      });
      yearsToCreate.push(yearDoc);

      // Create 2 semesters per year (e.g. Year 1 -> Sem 1 & Sem 2)
      const sem1Num = (y - 1) * 2 + 1;
      const sem2Num = (y - 1) * 2 + 2;

      if (sem1Num <= Number(totalSemesters)) {
        semestersToCreate.push(
          await Semester.create({
            courseId: course._id,
            yearId: yearDoc._id,
            name: `Semester ${sem1Num}`,
            semesterNumber: sem1Num,
          })
        );
      }

      if (sem2Num <= Number(totalSemesters)) {
        semestersToCreate.push(
          await Semester.create({
            courseId: course._id,
            yearId: yearDoc._id,
            name: `Semester ${sem2Num}`,
            semesterNumber: sem2Num,
          })
        );
      }
    }

    return sendResponse(res, 201, {
      success: true,
      message: 'Course, Academic Years and Semesters created successfully',
      data: {
        course,
        yearsCount: yearsToCreate.length,
        semestersCount: semestersToCreate.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update course
 * @route  PUT /api/v1/courses/:id
 * @access Private (Admin)
 */
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!course) {
      return sendError(res, 404, { message: 'Course not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete course
 * @route  DELETE /api/v1/courses/:id
 * @access Private (Admin)
 */
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return sendError(res, 404, { message: 'Course not found' });
    }

    // Cascade delete years and semesters
    await AcademicYear.deleteMany({ courseId: course._id });
    await Semester.deleteMany({ courseId: course._id });

    return sendResponse(res, 200, {
      success: true,
      message: 'Course and related years/semesters deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
