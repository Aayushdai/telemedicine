import {
  createNotification,
  getNotificationById,
  getNotificationsByUserId,
  markNotificationAsRead,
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
    const { id: notificationId, user_id: userId } = call.request;
    const notification = await getNotificationById(notificationId, userId);
    return callback(null, notification);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getNotificationsByUserIdHandler = async (call, callback) => {
  try {
    const notifications = await getNotificationsByUserId(call.request);
    return callback(null, notifications);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const markNotificationAsReadHandler = async (call, callback) => {
  try {
    const { id: notificationId, user_id: userId } = call.request;
    const result = await markNotificationAsRead(notificationId, userId);
    return callback(null, result);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
