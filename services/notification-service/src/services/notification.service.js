import NotificationRepository from '../repositories/notification.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import { sendNotification } from '../grpc/clients/notification.socket.client.js';

const toNotificationDTO = (notification) => {
  return {
    id: notification.id,
    user_id: notification.user_id,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    data: notification.data ? JSON.stringify(notification.data) : '',
    read_at: notification.read_at ? notification.read_at.toISOString() : '',
    created_at: notification.created_at.toISOString(),
    updated_at: notification.updated_at.toISOString(),
  };
};

export const createNotification = async (notificationData) => {
  const notification = await NotificationRepository.create({
    ...notificationData,
    data: notificationData.data ? JSON.parse(notificationData.data) : null,
    created_at: new Date(),
    updated_at: new Date(),
  });
  //send notifcation to the user via socket
  if (notification) {
    await sendNotification(notification.user_id, notification.title, notification.type);
  }

  return;
};

export const getNotificationById = async (notificationId, userId) => {
  const notification = await NotificationRepository.findById(notificationId, userId);
  if (!notification) {
    throw new AppError(404, 'Notification not found');
  }
  return toNotificationDTO(notification);
};

export const getNotificationsByUserId = async (userId) => {
  const notifications = await NotificationRepository.findByUserId(userId);
  return notifications.map(toNotificationDTO);
};
export const markNotificationAsRead = async (notificationId, userId) => {
  const updatedRowsCount = await NotificationRepository.markAsRead(notificationId, userId);
  if (updatedRowsCount === 0) {
    throw new AppError(404, 'Notification not found or already read');
  }
  return { success: true, message: 'Notification marked as read' };
};
export const getAllNotifications = async (request) => {
  const { count, rows } = await NotificationRepository.getallNotifications({
    limit: request.limit,
    offset: request.offset,
  });
  return {
    data: rows.map(toNotificationDTO),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};
