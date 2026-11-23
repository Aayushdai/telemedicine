import db from "../models/index.js";
class UserRepository {
    async create(userData) {
        return await db.User.create(userData);
    }

    async findById(userId) {
        return await db.User.findByPk(userId);
    }

    async findAll(){
        return await db.User.findAll();
    }

    async  findByEmail(email) {
        return await db.User.findOne({ where: { email } });
    }

    async update(userId, updateData) {
        const [updatedRowsCount] = await db.User.update(updateData, {
            where: { id: userId },
        });
        return updatedRowsCount > 0;
    }

    async delete(userId) {
        const deletedRowsCount = await db.User.destroy({
            where: { id: userId },
        });
        return deletedRowsCount > 0;
    }
}
export default new UserRepository();