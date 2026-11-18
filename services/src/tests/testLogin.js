import sequelize from "../config/database.js";
import userService from "../services/user.service.js";

const testLogin = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected.");

        const email = `login-test-${Date.now()}@example.com`;
        const password = "TestPassword123";

        await userService.registerUser({
            first_name: "Login",
            last_name: "Test",
            email,
            password
        });

        const result = await userService.loginUser(email, password);

        if (!result.accessToken) {
            throw new Error("Login succeeded without returning an access token.");
        }

        console.log("Login successful:", result.user.email);
        console.log("JWT generated:", Boolean(result.accessToken));
    } catch (error) {
        console.error("Login test failed:", error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
};

testLogin();
