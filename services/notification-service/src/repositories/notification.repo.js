import Notification from '../models/notification.model.js';
class NotificationRepository {
  async create(notificationData, options = {}) {
    return await Notification.create(notificationData, options);
  }
  async findById(notificationId, options = {}) {
    return await Notification.findByPk(notificationId, options);
  }
  async findByUserId(userId, options = {}) {
    return await Notification.findAll({
      ...options,
      where: {
        user_id: userId,
      },
      order: [['created_at', 'DESC']],
    });
  }

  async markAsRead(notificationId, options = {}) {
    const [updatedRowsCount] = await Notification.update(
      {
        read_at: new Date(),
      },
      {
        where: {
          id: notificationId,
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
