import Notification from '../models/notification.model.js';
class NotificationRepository {
  async create(notificationData, options = {}) {
    return await Notification.create(notificationData, options);
  }
  async findById(notificationId, userId, options = {}) {
    return await Notification.findOne({
      where: {
        id: notificationId,
        user_id: userId,
      },
      ...options,
    });
  }

  async findByUserId(data) {
    return await Notification.findAndCountAll({
      where: {
        user_id: data.user_id,
      },
      limit: data.limit,
      offset: data.offset,
      order: [['createdAt', 'DESC']],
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
}
export default new NotificationRepository();
