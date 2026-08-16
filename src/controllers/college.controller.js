const College = require('../models/College');
const Course = require('../models/Course');
const { sendResponse, sendError } = require('../utils/response');
const { getPagination, formatPagination } = require('../utils/pagination');

/**
 * @desc   Get all colleges with search and category filters (Screen 5)
 * @route  GET /api/v1/colleges
 * @access Public
 */
const getColleges = async (req, res, next) => {
  try {
    const { search, type, state, isFeatured } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = { isActive: true };

    if (type && type !== 'All') {
      filter.type = type;
    }

    if (state) {
      filter.state = new RegExp(state, 'i');
    }

    if (isFeatured !== undefined) {
      filter.isFeatured = isFeatured === 'true';
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { shortName: new RegExp(search, 'i') },
        { university: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') },
      ];
    }

    const [colleges, total] = await Promise.all([
      College.find(filter)
        .sort({ isFeatured: -1, name: 1 })
        .skip(skip)
        .limit(limit),
      College.countDocuments(filter),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Colleges fetched successfully',
      data: colleges,
      pagination: formatPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single college by ID with associated courses
 * @route  GET /api/v1/colleges/:id
 * @access Public
 */
const getCollegeById = async (req, res, next) => {
  try {
    const college = await College.findById(req.params.id);

    if (!college) {
      return sendError(res, 404, { message: 'College not found' });
    }

    const courses = await Course.find({
      $or: [{ collegeId: college._id }, { collegeId: null }],
      isActive: true,
    }).sort({ name: 1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'College retrieved successfully',
      data: {
        college,
        courses,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create new college (Admin)
 * @route  POST /api/v1/colleges
 * @access Private (Admin)
 */
const createCollege = async (req, res, next) => {
  try {
    const { name, shortName, university, location, state, type, description, isFeatured } = req.body;

    const collegeData = {
      name,
      shortName,
      university: university || name,
      location,
      state: state || '',
      type: type || 'State Univ.',
      description: description || '',
      isFeatured: isFeatured === 'true' || isFeatured === true,
    };

    if (req.file) {
      collegeData.logo = `/uploads/colleges/${req.file.filename}`;
    }

    const college = await College.create(collegeData);

    return sendResponse(res, 201, {
      success: true,
      message: 'College created successfully',
      data: college,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update college (Admin)
 * @route  PUT /api/v1/colleges/:id
 * @access Private (Admin)
 */
const updateCollege = async (req, res, next) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) {
      return sendError(res, 404, { message: 'College not found' });
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.logo = `/uploads/colleges/${req.file.filename}`;
    }

    const updated = await College.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    return sendResponse(res, 200, {
      success: true,
      message: 'College updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete / Deactivate college (Admin)
 * @route  DELETE /api/v1/colleges/:id
 * @access Private (Admin)
 */
const deleteCollege = async (req, res, next) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) {
      return sendError(res, 404, { message: 'College not found' });
    }

    await College.findByIdAndDelete(req.params.id);

    return sendResponse(res, 200, {
      success: true,
      message: 'College deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  deleteCollege,
};
