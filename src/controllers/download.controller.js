const Download = require('../models/Download');
const Material = require('../models/Material');
const { sendResponse } = require('../utils/response');
const { formatBytes } = require('../utils/fileHelper');

/**
 * @desc   Get user's downloaded materials history & storage used (Screen 14 - Downloads Tab)
 * @route  GET /api/v1/downloads
 * @access Private
 */
const getUserDownloads = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { search } = req.query;

    const downloads = await Download.find({ userId })
      .populate({
        path: 'materialId',
        populate: [
          { path: 'subjectId', select: 'name code department' },
          { path: 'collegeId', select: 'name shortName logo' },
          { path: 'courseId', select: 'name shortName' },
        ],
      })
      .sort({ downloadedAt: -1 });

    let items = downloads
      .filter((d) => d.materialId !== null)
      .map((d) => ({
        downloadId: d._id,
        downloadedAt: d.downloadedAt,
        material: d.materialId,
        fileName: d.fileName || d.materialId.fileName,
        fileSize: d.fileSize || d.materialId.fileSize,
        fileUrl: d.fileUrl || d.materialId.fileUrl,
        fileSizeBytes: d.fileSizeBytes || d.materialId.fileSizeBytes || 0,
        isCompleted: true,
      }));

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (item) =>
          item.material.title.toLowerCase().includes(q) ||
          item.fileName.toLowerCase().includes(q)
      );
    }

    const totalStorageBytes = items.reduce((acc, curr) => acc + (curr.fileSizeBytes || 0), 0);

    return sendResponse(res, 200, {
      success: true,
      message: 'Downloaded materials fetched successfully',
      data: items,
      meta: {
        totalDownloads: items.length,
        storageUsed: formatBytes(totalStorageBytes),
        storageUsedBytes: totalStorageBytes,
        storageQuota: '10 GB',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Remove an item from download history
 * @route  DELETE /api/v1/downloads/:id
 * @access Private
 */
const deleteDownload = async (req, res, next) => {
  try {
    await Download.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    return sendResponse(res, 200, {
      success: true,
      message: 'Download history item removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserDownloads,
  deleteDownload,
};
