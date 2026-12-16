import notificationClient from '../grpc/clients/notification.client.js';

export const getNotificationById = (notificationId, userId) => {
  return new Promise((resolve, reject) => {
    notificationClient.getNotificationbyId(
      { id: notificationId, user_id: userId },
      (error, response) => {
        if (error) reject(error);
        else resolve(response);
      },
    );
  });
};

export const getNotificationsByUserId = (userId, limit, offset) => {
  return new Promise((resolve, reject) => {
    notificationClient.getUserNotification(
      { user_id: userId, limit: limit, offset: offset },
      (error, response) => {
        if (error) reject(error);
        else resolve(response);
      },
    );
  });
};

export const markNotificationAsRead = (notificationId, userId) => {
  return new Promise((resolve, reject) => {
    notificationClient.marknotification(
      { id: notificationId, user_id: userId },
      (error, response) => {
        if (error) reject(error);
        else resolve(response);
      },
    );
  });
};
