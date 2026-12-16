import { getUserSocketIds } from './onlineUsers.js';

let ioInstance = null;

export const setNotificationIo = (io) => {
  ioInstance = io;
};

export const sendNotificationToUser = async (userId, notification) => {
  if (!ioInstance) {
    return false;
  }

  const socketIds = getUserSocketIds(Number(userId));
  if (socketIds.length === 0) {
    return false;
  }

  for (const socketId of socketIds) {
    ioInstance.to(socketId).emit('notification:new', notification);
  }

  return true;
};
