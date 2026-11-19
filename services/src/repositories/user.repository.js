import db from "../models/index.js";

const { User, Role, UserRole, PatientProfile, DoctorProfile } = db;

class UserRepository {

    // Create user
    async createUser(userData, transaction) {
        return await User.create(userData, { transaction });
    }

    // Find user by ID
    async findUserById(id, transaction) {
        return await User.findByPk(id, {
            attributes: { exclude: ["password"] },
            transaction
        });
    }

    // Find user by email
    async findUserByEmail(email, transaction) {
        return await User.findOne({
            where: { email },
            transaction
        });
    }

    // Find all users
    async findAllUsers() {
        return await User.findAll({
            attributes: { exclude: ["password"] }
        });
    }

    // Update user
    async updateUser(id, updatedData, transaction) {
        const user = await User.findByPk(id, { transaction });

        if (!user) {
            return null;
        }

        return await user.update(updatedData, { transaction });
    }

    // Delete user
    async deleteUser(id) {
        const user = await User.findByPk(id);

        if (!user) {
            return null;
        }

        await user.destroy();

        return true;
    }

    // Find role by name
    async findRoleByName(roleName, transaction) {
        return await Role.findOne({
            where: { name: roleName },
            transaction
        });
    }

    // Assign role to user
    async assignRoleToUser(userId, roleId, transaction) {
        return await UserRole.create({
            user_id: userId,
            role_id: roleId
        }, { transaction });
    }

    // Find patient profile
    async findPatientProfileByUserId(userId, transaction) {
        return await PatientProfile.findOne({
            where: { user_id: userId },
            transaction
        });
    }

    // Create patient profile
    async createPatientProfile(profileData, transaction) {
        return await PatientProfile.create(profileData, {
            transaction
        });
    }

    // Update patient profile
    async updatePatientProfile(userId, updatedData, transaction) {
        const profile = await PatientProfile.findOne({
            where: { user_id: userId },
            transaction
        });

        if (!profile) {
            return null;
        }

        return await profile.update(updatedData, { transaction });
    }

    // Find doctor profile
    async findDoctorProfileByUserId(userId, transaction) {
        return await DoctorProfile.findOne({
            where: { user_id: userId },
            transaction
        });
    }

    // Create doctor profile
    async createDoctorProfile(profileData, transaction) {
        return await DoctorProfile.create(profileData, {
            transaction
        });
    }

    // Update doctor profile
    async updateDoctorProfile(userId, updatedData, transaction) {
        const profile = await DoctorProfile.findOne({
            where: { user_id: userId },
            transaction
        });

        if (!profile) {
            return null;
        }

        return await profile.update(updatedData, { transaction });
    }
}

export default new UserRepository();
