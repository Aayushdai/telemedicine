import { Op } from 'sequelize';
import { PatientProfile, User } from '../models/index.js';

class UserRepository {
  async create(userData) {
    return await User.create(userData);
  }

  async findById(userId) {
    return await User.findByPk(userId);
  }

  async findUserInfoByIds(userIds) {
    return await User.findAll({
      where: { id: { [Op.in]: userIds } },
      attributes: ['id', 'first_name', 'last_name'],
      include: [
        {
          model: PatientProfile,
          as: 'patientProfile',
          attributes: ['gender'],
          required: false,
        },
      ],
    });
  }

  async findAll() {
    return await User.findAll();
  }

  async findAndCountAll({ limit, offset }) {
    return await User.findAndCountAll({
      limit,
      offset,
      order: [['id', 'ASC']],
    });
  }

  async findByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  async update(userId, updateData) {
    const [updatedRowsCount] = await User.update(updateData, {
      where: { id: userId },
    });
    return updatedRowsCount > 0 ? this.findById(userId) : null;
  }

  async updateStatus(userId, status) {
    return this.update(userId, { account_status: status });
  }

  async delete(userId) {
    const deletedRowsCount = await User.destroy({
      where: { id: userId },
    });
    return deletedRowsCount > 0;
  }
}
export default new UserRepository();
