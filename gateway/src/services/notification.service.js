import notificationClient from '../grpc/clients/notification.client.js';

export const createNotification = (notificationData) => {
  return new Promise((resolve, reject) => {
    notificationClient.createNotification(notificationData, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
};

export const getNotificationById = (notificationId) => {
  return new Promise((resolve, reject) => {
    notificationClient.getNotificationbyId({ id: notificationId }, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
};

export const getNotificationsByUserId = (userId) => {
  return new Promise((resolve, reject) => {
    notificationClient.getUserNotification({ user_id: userId }, (error, response) => {
      console.log('gRPC error:', error);
      console.log('gRPC response:', response);

      if (error) reject(error);
      else resolve(response.notification);
    });
  });
};

export const markNotificationAsRead = (notificationId) => {
  return new Promise((resolve, reject) => {
    notificationClient.marknotification({ id: notificationId }, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
};

export const getAllNotifications = (request) => {
  return new Promise((resolve, reject) => {
    notificationClient.getallNotification(request, (error, response) => {
      if (error) reject(error);
      else resolve(response);
    });
  });
};
