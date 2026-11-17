import sequelize from "./database.js";

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log("Connection to the test database has been established successfully.");
    }catch (error) {
        console.error("Unable to connect to the test database:", error);
    }finally {
        await sequelize.close();
    }
};
testConnection();