import {
  createNotification,
  getNotificationById,
  getNotificationsByUserId,
  markNotificationAsRead,
  getAllNotifications,
} from '../services/notification.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const createNotificationController = async (req, res, next) => {
  try {
    const notificationData = req.body;
    const notification = await createNotification(notificationData);
    return sucessResponse(res, 201, 'Notification created successfully', notification);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getNotificationByIdController = async (req, res, next) => {
  try {
    const notificationId = req.params.id;
    const notification = await getNotificationById(notificationId);
    return sucessResponse(res, 200, 'Notification fetched successfully', notification);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getNotificationsByUserIdController = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    console.log('Route params:', req.params);
    console.log('User ID:', userId);
    const notifications = await getNotificationsByUserId(userId);
    return sucessResponse(res, 200, 'Notifications fetched successfully', notifications);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const markNotificationAsReadController = async (req, res, next) => {
  try {
    const notificationId = req.params.id;

    const notification = await markNotificationAsRead(notificationId);
    return sucessResponse(res, 200, 'Notification marked as read successfully', notification);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getAllNotificationsController = async (req, res, next) => {
  try {
    const { limit, offset } = req.query;

    const notifications = await getAllNotifications({
      limit: Number(limit) || 10,
      offset: Number(offset) || 0,
    });
    return sucessResponse(res, 200, 'Notifications fetched successfully', notifications);
  } catch (error) {
    return forwardError(error, next);
  }
};
