import User from '../models/User.js';
class UserRepository {
  async create(userData) {
    return await User.create(userData);
  }

  async findById(userId, options = {}) {
    return await User.findByPk(userId, options);
  }

  async findAll() {
    return await User.findAll();
  }

  async findByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  async update(userId, updateData) {
    const [updatedRowsCount] = await User.update(updateData, {
      where: { id: userId },
    });
    return updatedRowsCount > 0;
  }

  async delete(userId) {
    const deletedRowsCount = await User.destroy({
      where: { id: userId },
    });
    return deletedRowsCount > 0;
  }
}
export default new UserRepository();
