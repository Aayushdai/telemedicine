import User from "../models/User.js";
import Role from "../models/Role.js";
import UserRole from "../models/UserRole.js";
import PatientProfile from "../models/PatientProfile.js";

class UserRepository {
    async createUser(userData) {
            return await User.create(userData);
        }
    
        async findUserById(id) {
            return await User.findByPk(id, {
                attributes: { exclude: ["password"]}
            });
    }

    async findUserByEmail(email) {
        return await User.findOne({
            where: { email}
        });
    }

    async findAllUsers() {
        return await User.findAll({
            attributes: { exclude: ["password"]}
        });
    }

    async updateUser(id, updatedData) {
        const user = await User.findByPk(id);
        if(!user) {
            return null;
        }
        return await user.update(updatedData);
    }

    async deleteUser(id) {
        const user = await User.findByPk(id);

        if(!user){
            return null;
        }
        await user.destroy();

        return true;
    }

    //find role using its name
    async findRoleByName(roleName, transaction){
        return await Role.findOne({
            where: {name: roleName},
            transaction
        });
    }

    async findPatientProfileByUserId(userid) {
        return await PatientProfile.findOne({
            where: {
                user_id: userid
            }
        });
    }

    //assign role to user
    async assignRoleToUser(userId, roleId, transaction) {
        return await UserRole.create({
            user_id: userId,
            role_id: roleId
        }, { transaction });
    }

    //create patient profile
    async createPatientProfile(profileData, transaction) {
        return await PatientProfile.create(profileData, {
            transaction
        });
    }
        
    
}
export default new UserRepository();