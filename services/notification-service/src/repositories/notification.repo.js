import Notification from '../models/notification.model.js';
class NotificationRepository {
  async create(notificationData, options = {}) {
    return await Notification.create(notificationData, options);
  }
  async findById(notificationId, options = {}) {
    return await Notification.findByPk(notificationId, options);
  }
  async findByUserId(notificationId, userId, options = {}) {
    return await Notification.findAll({
      where: {
        id: notificationId,
        user_id: userId,
      },
      ...options,
    });
  }

  async markAsRead(notificationId, userId, options = {}) {
    const [updatedRowsCount] = await Notification.update(
      {
        read_at: new Date(),
      },
      {
        where: {
          id: notificationId,
          user_id: userId,
          read_at: null,
        },
        ...options,
      },
    );
    return updatedRowsCount;
  }

  async getallNotifications(options = {}) {
    return await Notification.findAndCountAll({
      order: [['created_at', 'DESC']],
      ...options,
    });
  }
}
export default new NotificationRepository();
