import sequelize from "../config/database.js";
import userRepository from "../../user-service/src/repositories/user.repository.js";

const testRepository = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected.");

        const users = await userRepository.findAllUsers();
        console.log("All users:", users);

        const user = await userRepository.findUserById(1);
        console.log("User by ID:", user);

        const emailUser = await userRepository.findUserByEmail("test@example.com");
        console.log("User by email:", emailUser);

    } catch (error) {
        console.error("Repository test failed:", error);
    } finally {
        await sequelize.close();
    }
};

testRepository();