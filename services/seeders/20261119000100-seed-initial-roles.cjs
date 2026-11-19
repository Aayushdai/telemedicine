"use strict";

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        await queryInterface.bulkInsert("roles", [
            {
                name: "PATIENT",
                description: "Regular patient account",
                created_at: now,
                updated_at: now
            },
            {
                name: "DOCTOR",
                description: "Approved healthcare professional",
                created_at: now,
                updated_at: now
            },
            {
                name: "ADMIN",
                description: "Platform administrator",
                created_at: now,
                updated_at: now
            }
        ]);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete(
            "roles",
            {
                name: ["PATIENT", "DOCTOR", "ADMIN"]
            }
        );
    }
};