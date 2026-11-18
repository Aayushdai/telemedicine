import sequelize from "../config/database.js";
import db from "../models/index.js";

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log("Connection to the test database has been established successfully.");
        
        const users = await db.User.findAll();
        console.log("Users:", users.length);
    }catch (error) {
        console.error("Unable to connect to the test database:", error);
    }finally {
        await sequelize.close();
    }
};
testConnection();