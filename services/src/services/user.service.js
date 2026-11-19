import bcrypt from "bcrypt";
import userRepository from "../repositories/user.repository.js";    
import jwt from "jsonwebtoken";
import sequelize from "../config/database.js";
import dotenv from "dotenv";
dotenv.config();

class UserService {

    async registerUser(userData) {
        const { first_name, last_name, email, phone_number, password} = userData;

        const existingUser = await userRepository.findUserByEmail(email);

        if(existingUser) {
            throw new Error("User with this email already exists.");
    
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await userRepository.createUser({
            first_name,
            last_name,
            email,
            phone_number,
            password: hashedPassword
        });

        const user = newUser.toJSON();
        delete user.password;

        return user;
    }

    async loginUser(email, password) {

        const user = await userRepository.findUserByEmail(email);

        if(!user) {
            throw new Error("Invalid email or password.");
        }
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );
        if(!isPasswordValid) {
            throw new Error("Invalid email or password.");
        }

        const accessToken = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        return {
            message: "Login successful",
            accessToken,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email
            }
        };
    
    }

    async getProfile(userId) {
        const user = await userRepository.findUserById(userId);

        if(!user) {
            throw new Error("User not found");
        }
    const [patientProfile, doctorProfile] = await Promise.all([
        userRepository.findPatientProfileByUserId(userId),
        userRepository.findDoctorProfileByUserId(userId)

    ]);

        return {
            user,
            patient_profile: patientProfile,
            doctor_profile: doctorProfile
        };
    }

    async updateProfile(userId, updatedData) {
        const transaction = await sequelize.transaction();

        try{



            //wait for now

            await transaction.commit();
        }catch(error){
            await transaction.rollback();
            throw error;
        }
    }

     
}


export default new UserService();