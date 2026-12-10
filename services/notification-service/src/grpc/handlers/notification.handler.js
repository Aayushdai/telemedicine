import {
  createNotification,
  getNotificationById,
  getNotificationsByUserId,
  markNotificationAsRead,
  getAllNotifications,
} from '../../services/notification.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const createNotificationHandler = async (call, callback) => {
  try {
    const notificationData = call.request;
    const notification = await createNotification(notificationData);
    return callback(null, notification);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getNotificationByIdHandler = async (call, callback) => {
  try {
    const notificationId = call.request.id;
    const notification = await getNotificationById(notificationId);
    return callback(null, notification);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getNotificationsByUserIdHandler = async (call, callback) => {
  try {
    const userId = call.request.user_id;
    const notifications = await getNotificationsByUserId(userId);
    console.log('Notification service result:', notifications);

    return callback(null, { notification: notifications });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const markNotificationAsReadHandler = async (call, callback) => {
  try {
    const notificationId = call.request.id;
    const result = await markNotificationAsRead(notificationId);
    return callback(null, result);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAllNotificationsHandler = async (call, callback) => {
  try {
    const { limit, offset } = call.request;
    const result = await getAllNotifications({ limit, offset });
    return callback(null, result);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
