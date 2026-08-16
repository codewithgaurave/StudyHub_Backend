const Subject = require('../models/Subject');
const Material = require('../models/Material');
const { sendResponse, sendError } = require('../utils/response');
const { MATERIAL_TYPES } = require('../utils/constants');

/**
 * @desc   Get list of subjects with filters (Screen 9 - Subject List)
 * @route  GET /api/v1/subjects
 * @access Public
 */
const getSubjects = async (req, res, next) => {
  try {
    const { collegeId, courseId, yearId, semesterId, search } = req.query;

    const filter = { isActive: true };

    if (collegeId) filter.$or = [{ collegeId }, { collegeId: null }];
    if (courseId) filter.courseId = courseId;
    if (yearId) filter.yearId = yearId;
    if (semesterId) filter.semesterId = semesterId;

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { code: new RegExp(search, 'i') },
        { department: new RegExp(search, 'i') },
      ];
    }

    const subjects = await Subject.find(filter)
      .populate('courseId', 'name shortName')
      .populate('semesterId', 'name semesterNumber')
      .sort({ name: 1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Subjects retrieved successfully',
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get detailed subject profile with materials grouped by type (Screen 10 - Subject Details)
 * @route  GET /api/v1/subjects/:id/details
 * @access Public
 */
const getSubjectDetails = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('collegeId', 'name shortName logo')
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    if (!subject) {
      return sendError(res, 404, { message: 'Subject not found' });
    }

    // Fetch all approved materials for this subject in parallel
    const [questionPapers, notes, books, guides, syllabus, solutions, totalMaterialsCount] =
      await Promise.all([
        Material.find({
          subjectId: subject._id,
          materialType: MATERIAL_TYPES.QUESTION_PAPER,
          isActive: true,
          isApproved: true,
        }).sort({ examYear: -1, examType: 1 }),

        Material.find({
          subjectId: subject._id,
          materialType: MATERIAL_TYPES.NOTES,
          isActive: true,
          isApproved: true,
        }).sort({ rating: -1, createdAt: -1 }),

        Material.find({
          subjectId: subject._id,
          materialType: MATERIAL_TYPES.BOOK,
          isActive: true,
          isApproved: true,
        }).sort({ rating: -1 }),

        Material.find({
          subjectId: subject._id,
          materialType: MATERIAL_TYPES.GUIDE,
          isActive: true,
          isApproved: true,
        }).sort({ createdAt: -1 }),

        Material.find({
          subjectId: subject._id,
          materialType: MATERIAL_TYPES.SYLLABUS,
          isActive: true,
          isApproved: true,
        }).sort({ createdAt: -1 }),

        Material.find({
          subjectId: subject._id,
          materialType: { $in: [MATERIAL_TYPES.SOLUTION, MATERIAL_TYPES.ASSIGNMENT] },
          isActive: true,
          isApproved: true,
        }).sort({ createdAt: -1 }),

        Material.countDocuments({ subjectId: subject._id, isActive: true, isApproved: true }),
      ]);

    // Update subject's materialsCount if different
    if (subject.materialsCount !== totalMaterialsCount) {
      subject.materialsCount = totalMaterialsCount;
      await subject.save();
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Subject details and categorized materials fetched successfully',
      data: {
        subject,
        counts: {
          total: totalMaterialsCount,
          questionPapers: questionPapers.length,
          notes: notes.length,
          books: books.length,
          guides: guides.length,
          syllabus: syllabus.length,
          solutions: solutions.length,
        },
        questionPapers,
        notes,
        books,
        guides,
        syllabus,
        solutions,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single subject by ID
 * @route  GET /api/v1/subjects/:id
 * @access Public
 */
const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('collegeId', 'name shortName logo')
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    if (!subject) {
      return sendError(res, 404, { message: 'Subject not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Subject retrieved successfully',
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create new Subject (Admin)
 * @route  POST /api/v1/subjects
 * @access Private (Admin / Content Manager)
 */
const createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create(req.body);

    return sendResponse(res, 201, {
      success: true,
      message: 'Subject created successfully',
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update Subject
 * @route  PUT /api/v1/subjects/:id
 * @access Private (Admin / Content Manager)
 */
const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!subject) {
      return sendError(res, 404, { message: 'Subject not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Subject updated successfully',
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete Subject
 * @route  DELETE /api/v1/subjects/:id
 * @access Private (Admin)
 */
const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) {
      return sendError(res, 404, { message: 'Subject not found' });
    }

    // Also delete associated materials
    await Material.deleteMany({ subjectId: subject._id });

    return sendResponse(res, 200, {
      success: true,
      message: 'Subject and related materials deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubjects,
  getSubjectDetails,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};
