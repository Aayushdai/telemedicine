import sequelize from "../config/database.js";
import db from "../models/index.js";

const testDatabaseSchema = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected.\n");

        const queryInterface = sequelize.getQueryInterface();

        for (const [modelName, model] of Object.entries(db)) {
            const tableName = model.getTableName();
            const table = typeof tableName === "string"
                ? tableName
                : tableName.tableName;

            const columns = await queryInterface.describeTable(table);

            const expectedColumns = Object.entries(model.rawAttributes)
                .map(([attribute, definition]) => definition.field || attribute);

            const missingColumns = expectedColumns.filter(
                column => !Object.hasOwn(columns, column)
            );

            if (missingColumns.length > 0) {
                console.log(`❌ ${modelName}: Missing columns`);
                console.log(missingColumns);
            } else {
                console.log(`✓ ${modelName}: Schema matches model`);
            }
        }

    } catch (error) {
        console.error("Schema verification failed:", error);
    } finally {
        await sequelize.close();
    }
};

testDatabaseSchema();