const Bookmark = require('../models/Bookmark');
const Material = require('../models/Material');
const { sendResponse, sendError } = require('../utils/response');

/**
 * @desc   Toggle bookmark for a material (Save / Remove favorite)
 * @route  POST /api/v1/bookmarks/:materialId
 * @access Private
 */
const toggleBookmark = async (req, res, next) => {
  try {
    const { materialId } = req.params;
    const userId = req.user._id;

    const material = await Material.findById(materialId);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    const existingBookmark = await Bookmark.findOne({ userId, materialId });

    if (existingBookmark) {
      await Bookmark.findByIdAndDelete(existingBookmark._id);
      return sendResponse(res, 200, {
        success: true,
        message: 'Material removed from favorites',
        data: { isBookmarked: false },
      });
    }

    await Bookmark.create({ userId, materialId });
    return sendResponse(res, 201, {
      success: true,
      message: 'Material saved to favorites',
      data: { isBookmarked: true },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get user's bookmarked / favorite materials (Screen 14 - Favorites Tab)
 * @route  GET /api/v1/bookmarks
 * @access Private
 */
const getUserBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id })
      .populate({
        path: 'materialId',
        populate: [
          { path: 'subjectId', select: 'name code department' },
          { path: 'collegeId', select: 'name shortName logo' },
          { path: 'courseId', select: 'name shortName' },
        ],
      })
      .sort({ createdAt: -1 });

    // Extract non-null materials
    const materials = bookmarks
      .map((b) => b.materialId)
      .filter((m) => m !== null && m.isActive);

    return sendResponse(res, 200, {
      success: true,
      message: 'User favorites fetched successfully',
      data: materials,
      meta: {
        totalFavorites: materials.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  toggleBookmark,
  getUserBookmarks,
};
