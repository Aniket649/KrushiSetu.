const Notification = require('../models/Notification');

let ioInstance = null;

const setSocketIOInstance = (io) => {
  ioInstance = io;
};

const sendNotification = async ({
  userId,
  type = 'SYSTEM',
  title,
  message,
  link = '',
  metadata = {},
}) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      link,
      metadata,
      isRead: false,
    });

    if (ioInstance) {
      // Emit to targeted user room
      ioInstance.to(`user_${userId}`).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};

const broadcastToRole = async (role, { type, title, message, link, metadata }) => {
  if (ioInstance) {
    ioInstance.to(`role_${role}`).emit('roleNotification', {
      type,
      title,
      message,
      link,
      metadata,
      createdAt: new Date(),
    });
  }
};

module.exports = {
  setSocketIOInstance,
  sendNotification,
  broadcastToRole,
};
