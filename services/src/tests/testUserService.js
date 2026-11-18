import sequelize from "../config/database.js";
import userService from "../services/user.service.js";
import bcrypt from "bcrypt";
import userRepository from "../../user-service/src/repositories/user.repository.js";

const testUserService = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected.");

        const userData = {
            first_name: "Test",
            last_name: "Patient",
            email: `test${Date.now()}@example.com`,
            phone_number: "9800000000",
            password: "TestPassword123"
        };

        // Register user
        const newUser = await userService.registerUser(userData);

        console.log("User registered:", newUser);

        // Retrieve user from database
        const savedUser = await userRepository.findUserByEmail(
            userData.email
        );

        // Verify password hash
        const passwordMatches = await bcrypt.compare(
            userData.password,
            savedUser.password
        );

        console.log("Password hashed:", savedUser.password !== userData.password);
        console.log("Password verification:", passwordMatches);

    } catch (error) {
        console.error("Registration test failed:", error);
    } finally {
        await sequelize.close();
    }
};

testUserService();