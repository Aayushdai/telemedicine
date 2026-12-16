import {
  getNotificationById,
  getNotificationsByUserId,
  markNotificationAsRead,
} from '../services/notification.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const getNotificationByIdController = async (req, res, next) => {
  try {
    const notificationId = req.params.id;
    const notification = await getNotificationById(notificationId, req.user.userId);
    return sucessResponse(res, 200, 'Notification fetched successfully', notification);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getNotificationsByUserIdController = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId);
    const { limit, offset } = req.query;

    const notifications = await getNotificationsByUserId(userId, limit, offset);
    return sucessResponse(
      res,
      200,
      'Notifications fetched successfully',
      notifications.data,
      notifications.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const markNotificationAsReadController = async (req, res, next) => {
  try {
    const notificationId = req.params.id;
    const userId = req.user.userId;
    const notification = await markNotificationAsRead(notificationId, userId);
    return sucessResponse(res, 200, notification.message);
  } catch (error) {
    return forwardError(error, next);
  }
};
