const User = require('../models/User');
const Bookmark = require('../models/Bookmark');
const Download = require('../models/Download');
const Material = require('../models/Material');
const { sendResponse, sendError } = require('../utils/response');
const { getPagination, formatPagination } = require('../utils/pagination');
const { formatBytes, deleteLocalFile } = require('../utils/fileHelper');
const { ROLES } = require('../utils/constants');

/**
 * @desc   Get all users with search, role filters, and pagination (Admin Only)
 * @route  GET /api/v1/users
 * @access Private (Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, isActive, collegeId, courseId } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    if (role && Object.values(ROLES).includes(role)) {
      filter.role = role;
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    if (collegeId) filter.collegeId = collegeId;
    if (courseId) filter.courseId = courseId;

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .populate('collegeId', 'name shortName logo')
        .populate('courseId', 'name shortName')
        .populate('yearId', 'name yearNumber')
        .populate('semesterId', 'name semesterNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Users list retrieved successfully',
      data: users,
      pagination: formatPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single user by ID with complete activity stats (Admin Only)
 * @route  GET /api/v1/users/:id
 * @access Private (Admin)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('collegeId', 'name shortName logo university location state')
      .populate('courseId', 'name shortName duration')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    if (!user) {
      return sendError(res, 404, { message: 'User not found' });
    }

    const [downloadsCount, bookmarksCount, uploadsCount, userDownloads] = await Promise.all([
      Download.countDocuments({ userId: user._id }),
      Bookmark.countDocuments({ userId: user._id }),
      Material.countDocuments({ uploadedBy: user._id }),
      Download.find({ userId: user._id }).select('fileSizeBytes'),
    ]);

    const totalStorageBytes = userDownloads.reduce((acc, curr) => acc + (curr.fileSizeBytes || 0), 0);

    return sendResponse(res, 200, {
      success: true,
      message: 'User details fetched successfully',
      data: {
        user,
        stats: {
          downloadsCount,
          bookmarksCount,
          uploadsCount,
          storageUsed: formatBytes(totalStorageBytes),
          storageUsedBytes: totalStorageBytes,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update user details or role (Admin Only)
 * @route  PUT /api/v1/users/:id
 * @access Private (Admin)
 */
const updateUser = async (req, res, next) => {
  try {
    const { name, email, phone, role, isActive, collegeId, courseId, yearId, semesterId } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, { message: 'User not found' });
    }

    // Check if email already in use by another user
    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return sendError(res, 400, { message: 'This email is already in use by another account.' });
      }
      user.email = email.toLowerCase();
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role && Object.values(ROLES).includes(role)) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (collegeId !== undefined) user.collegeId = collegeId || null;
    if (courseId !== undefined) user.courseId = courseId || null;
    if (yearId !== undefined) user.yearId = yearId || null;
    if (semesterId !== undefined) user.semesterId = semesterId || null;

    if (req.file) {
      deleteLocalFile(user.profileImage);
      user.profileImage = `/uploads/profiles/${req.file.filename}`;
    }

    await user.save();

    return sendResponse(res, 200, {
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Toggle Block / Deactivate / Activate user (Admin Only)
 * @route  PATCH /api/v1/users/:id/block
 * @access Private (Admin)
 */
const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, { message: 'User not found' });
    }

    // Prevent admin from accidentally blocking themselves
    if (req.user._id.toString() === user._id.toString()) {
      return sendError(res, 400, { message: 'You cannot block your own admin account.' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return sendResponse(res, 200, {
      success: true,
      message: user.isActive
        ? `User '${user.name}' has been unblocked / activated.`
        : `User '${user.name}' has been blocked / deactivated.`,
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete user permanently (Admin Only)
 * @route  DELETE /api/v1/users/:id
 * @access Private (Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, { message: 'User not found' });
    }

    // Prevent admin from deleting themselves
    if (req.user._id.toString() === user._id.toString()) {
      return sendError(res, 400, { message: 'You cannot delete your own admin account.' });
    }

    // Clean up local profile picture if any
    deleteLocalFile(user.profileImage);

    // Cascade clean bookmarks and downloads
    await Promise.all([
      Bookmark.deleteMany({ userId: user._id }),
      Download.deleteMany({ userId: user._id }),
      User.findByIdAndDelete(user._id),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: `User '${user.name}' and associated data deleted successfully`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get user's activity log (downloads and bookmarks) (Admin Only)
 * @route  GET /api/v1/users/:id/activity
 * @access Private (Admin)
 */
const getUserActivity = async (req, res, next) => {
  try {
    const userId = req.params.id;

    const [downloads, bookmarks] = await Promise.all([
      Download.find({ userId })
        .populate('materialId', 'title materialType fileName fileSize')
        .sort({ downloadedAt: -1 })
        .limit(50),
      Bookmark.find({ userId })
        .populate('materialId', 'title materialType fileName rating')
        .sort({ createdAt: -1 })
        .limit(50),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'User activity log fetched successfully',
      data: {
        recentDownloads: downloads,
        bookmarks: bookmarks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  toggleBlockUser,
  deleteUser,
  getUserActivity,
};
