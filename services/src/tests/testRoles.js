import sequelize from "../config/database.js";
import db from "../models/index.js";

const testRoles = async () => {
    try {
        await sequelize.authenticate();

        const roles = await db.Role.findAll({
            attributes: ["id", "name", "description"],
            order: [["id", "ASC"]]
        });

        console.table(
            roles.map(role => role.toJSON())
        );

    } catch (error) {
        console.error("Role verification failed:", error);
    } finally {
        await sequelize.close();
    }
};

testRoles();