import { Op } from 'sequelize';
import { User, UserProfile } from '../models/index.js';

class UserRepository {
  async create(userData) {
    return await User.create(userData);
  }

  async findById(userId, options = {}) {
    return await User.findByPk(userId, {
      ...options,
      include: [{ model: UserProfile, as: 'userProfile', required: false }],
    });
  }

  async findUserInfoByIds(userIds) {
    return await User.findAll({
      where: { id: { [Op.in]: userIds } },
      attributes: ['id', 'first_name', 'last_name'],
      include: [
        {
          model: UserProfile,
          as: 'userProfile',
          attributes: ['gender'],
          required: false,
        },
      ],
    });
  }

  async findAll() {
    return await User.findAll();
  }

  async findAndCountAll({ limit, offset }, options = {}) {
    return await User.findAndCountAll({
      ...options,
      include: [{ model: UserProfile, as: 'userProfile', required: false }],
      limit,
      offset,
      order: [['id', 'ASC']],
      distinct: true,
    });
  }

  async findByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  async update(userId, updateData, options = {}) {
    const user = await User.findByPk(userId, options);
    if (!user) {
      return null;
    }
    await user.update(updateData, options);
    return this.findById(userId, options);
  }

  async findUsersByRole(role) {
    return await User.findAll({
      where: { role },
      attributes: ['id'],
    });
  }

  async updateUserProfile(userId, accountData, profileData, transaction) {
    if (Object.keys(accountData).length) {
      await User.update(accountData, { where: { id: userId }, transaction });
    }

    if (Object.keys(profileData).length) {
      const [profile, created] = await UserProfile.findOrCreate({
        where: { user_id: userId },
        defaults: profileData,
        transaction,
      });
      if (!created) {
        await profile.update(profileData, { transaction });
      }
    }

    return this.findById(userId, { transaction });
  }

  async createUserProfile(userId, profileData, transaction) {
    return UserProfile.create({ user_id: userId, ...profileData }, { transaction });
  }
}
export default new UserRepository();
