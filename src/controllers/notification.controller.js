const Notification = require('../models/Notification');
const { sendResponse, sendError } = require('../utils/response');

/**
 * @desc   Get active notifications
 * @route  GET /api/v1/notifications
 * @access Public / Private
 */
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(30);

    return sendResponse(res, 200, {
      success: true,
      message: 'Notifications fetched successfully',
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create Notification (Admin Broadcast)
 * @route  POST /api/v1/notifications
 * @access Private (Admin)
 */
const createNotification = async (req, res, next) => {
  try {
    const { title, message, type, targetType, targetId, image } = req.body;

    const notification = await Notification.create({
      title,
      message,
      type: type || 'general',
      targetType: targetType || 'all',
      targetId: targetId || '',
      image: image || '',
    });

    return sendResponse(res, 201, {
      success: true,
      message: 'Notification broadcasted successfully',
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete Notification (Admin)
 * @route  DELETE /api/v1/notifications/:id
 * @access Private (Admin)
 */
const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) {
      return sendError(res, 404, { message: 'Notification not found' });
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  createNotification,
  deleteNotification,
};
