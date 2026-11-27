const Notification = require('../models/Notification');
const ApiResponse = require('../utils/apiResponse');

/**
 * Get notifications for current logged-in user
 */
const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({ userId, isRead: false });

    res.status(200).json(
      new ApiResponse(200, { notifications, unreadCount }, 'Notifications retrieved.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Mark notification as read
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    await Notification.findOneAndUpdate({ _id: id, userId }, { $set: { isRead: true } });

    res.status(200).json(new ApiResponse(200, null, 'Notification marked as read.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user._id;

    await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });

    res.status(200).json(new ApiResponse(200, null, 'All notifications marked as read.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
