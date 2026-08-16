const User = require('../models/User');
const Bookmark = require('../models/Bookmark');
const Download = require('../models/Download');
const Material = require('../models/Material');
const generateToken = require('../utils/generateToken');
const { sendResponse, sendError } = require('../utils/response');
const { getFileUrl, formatBytes } = require('../utils/fileHelper');
const { ROLES } = require('../utils/constants');

/**
 * @desc   Register a new student
 * @route  POST /api/v1/auth/register
 * @access Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, collegeId, courseId, yearId, semesterId } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return sendError(res, 400, {
        message: 'An account with this email address already exists.',
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      collegeId: collegeId || null,
      courseId: courseId || null,
      yearId: yearId || null,
      semesterId: semesterId || null,
      role: ROLES.STUDENT,
    });

    const token = generateToken(user._id, user.role);

    // Remove password from response
    user.password = undefined;

    return sendResponse(res, 201, {
      success: true,
      message: 'Account registered successfully',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Login user
 * @route  POST /api/v1/auth/login
 * @access Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for user (must select password explicitly)
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('collegeId', 'name shortName logo')
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    if (!user) {
      return sendError(res, 401, {
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return sendError(res, 403, {
        message: 'Your account is deactivated. Please contact support.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, 401, {
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id, user.role);
    user.password = undefined;

    return sendResponse(res, 200, {
      success: true,
      message: 'Logged in successfully',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Continue as Guest
 * @route  POST /api/v1/auth/guest
 * @access Public
 */
const guestLogin = async (req, res, next) => {
  try {
    const guestId = `guest_${Date.now()}_${Math.round(Math.random() * 1e4)}`;
    const user = await User.create({
      name: 'Guest Student',
      email: `${guestId}@guest.studyhub.internal`,
      password: `guest_${Date.now()}`,
      role: ROLES.STUDENT,
      isGuest: true,
    });

    const token = generateToken(user._id, user.role);
    user.password = undefined;

    return sendResponse(res, 200, {
      success: true,
      message: 'Guest session initialized',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get current logged in user details
 * @route  GET /api/v1/auth/me
 * @access Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('collegeId', 'name shortName logo university location state')
      .populate('courseId', 'name shortName duration')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    return sendResponse(res, 200, {
      success: true,
      message: 'User profile retrieved successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update user profile info
 * @route  PUT /api/v1/auth/profile
 * @access Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, collegeId, courseId, yearId, semesterId } = req.body;

    const fieldsToUpdate = {};
    if (name) fieldsToUpdate.name = name;
    if (phone !== undefined) fieldsToUpdate.phone = phone;
    if (collegeId) fieldsToUpdate.collegeId = collegeId;
    if (courseId) fieldsToUpdate.courseId = courseId;
    if (yearId) fieldsToUpdate.yearId = yearId;
    if (semesterId) fieldsToUpdate.semesterId = semesterId;

    if (req.file) {
      fieldsToUpdate.profileImage = `/uploads/profiles/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    )
      .populate('collegeId', 'name shortName logo')
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber');

    return sendResponse(res, 200, {
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Change password
 * @route  PUT /api/v1/auth/change-password
 * @access Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 400, {
        message: 'Incorrect current password.',
      });
    }

    user.password = newPassword;
    await user.save();

    return sendResponse(res, 200, {
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get user profile stats (downloads, favorites, uploads, storage used) for Screen 15
 * @route  GET /api/v1/auth/stats
 * @access Private
 */
const getUserStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [downloadsCount, favoritesCount, uploadsCount, downloads] = await Promise.all([
      Download.countDocuments({ userId }),
      Bookmark.countDocuments({ userId }),
      Material.countDocuments({ uploadedBy: userId }),
      Download.find({ userId }).select('fileSizeBytes'),
    ]);

    const totalStorageBytes = downloads.reduce((acc, curr) => acc + (curr.fileSizeBytes || 0), 0);
    const storageFormatted = formatBytes(totalStorageBytes);

    return sendResponse(res, 200, {
      success: true,
      message: 'User statistics retrieved successfully',
      data: {
        downloadsCount,
        favoritesCount,
        uploadsCount,
        storageUsed: storageFormatted,
        storageUsedBytes: totalStorageBytes,
        storageLimit: '10 GB',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  guestLogin,
  getMe,
  updateProfile,
  changePassword,
  getUserStats,
};
