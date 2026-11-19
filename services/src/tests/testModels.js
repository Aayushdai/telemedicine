import db from "../models/index.js";

const testModels = () => {
    try {
        console.log("\n--- Registered Models ---");

        Object.keys(db).forEach((modelName) => {
            console.log(`✓ ${modelName}`);
        });

        console.log("\n--- User Associations ---");

        Object.keys(db.User.associations).forEach((association) => {
            console.log(`✓ ${association}`);
        });

        console.log("\n--- Role Associations ---");

        Object.keys(db.Role.associations).forEach((association) => {
            console.log(`✓ ${association}`);
        });

        console.log("\n--- DoctorProfile Associations ---");

        Object.keys(db.DoctorProfile.associations).forEach((association) => {
            console.log(`✓ ${association}`);
        });

        console.log("\nAll models registered successfully.");

    } catch (error) {
        console.error("Model registration failed:", error);
    }
};

testModels();