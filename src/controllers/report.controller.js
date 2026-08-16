const Report = require('../models/Report');
const Material = require('../models/Material');
const { sendResponse, sendError } = require('../utils/response');
const { REPORT_STATUS } = require('../utils/constants');

/**
 * @desc   Submit a report for inaccurate or copyright content in a material
 * @route  POST /api/v1/reports
 * @access Private
 */
const createReport = async (req, res, next) => {
  try {
    const { materialId, reason, description } = req.body;
    const userId = req.user._id;

    const material = await Material.findById(materialId);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    const report = await Report.create({
      userId,
      materialId,
      reason,
      description: description || '',
      status: REPORT_STATUS.PENDING,
    });

    return sendResponse(res, 201, {
      success: true,
      message: 'Report submitted successfully. Our team will review the content.',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get all reports (Admin)
 * @route  GET /api/v1/reports
 * @access Private (Admin / Content Manager)
 */
const getReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const reports = await Report.find(filter)
      .populate('userId', 'name email')
      .populate({
        path: 'materialId',
        populate: { path: 'subjectId', select: 'name code' },
      })
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, {
      success: true,
      message: 'Reports retrieved successfully',
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update report status / resolve (Admin)
 * @route  PUT /api/v1/reports/:id
 * @access Private (Admin / Content Manager)
 */
const updateReport = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;

    const updateData = { status, adminNote };
    if (status === REPORT_STATUS.RESOLVED || status === REPORT_STATUS.REJECTED) {
      updateData.resolvedAt = Date.now();
    }

    const report = await Report.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!report) {
      return sendError(res, 404, { message: 'Report not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Report status updated successfully',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getReports,
  updateReport,
};
