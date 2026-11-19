"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {

        // 1. Add account_status to the users table
        await queryInterface.addColumn("users", "account_status", {
            type: Sequelize.ENUM(
                "ACTIVE",
                "INACTIVE",
                "SUSPENDED"
            ),
            allowNull: false,
            defaultValue: "ACTIVE"
        });

        // 2. Preserve existing account-status values
        await queryInterface.bulkUpdate(
            "users",
            { account_status: "ACTIVE" },
            { is_email_verified: "ACTIVE" }
        );

        await queryInterface.bulkUpdate(
            "users",
            { account_status: "INACTIVE" },
            { is_email_verified: "INACTIVE" }
        );

        await queryInterface.bulkUpdate(
            "users",
            { account_status: "SUSPENDED" },
            { is_email_verified: "SUSPENDED" }
        );

        // 3. Remove the old ENUM column
        await queryInterface.removeColumn(
            "users",
            "is_email_verified"
        );

        // 4. Create the correct email verification column
        await queryInterface.addColumn(
            "users",
            "is_email_verified",
            {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            }
        );
    },

    async down(queryInterface, Sequelize) {

        // Remove the new BOOLEAN column
        await queryInterface.removeColumn(
            "users",
            "is_email_verified"
        );

        // Restore the previous ENUM column
        await queryInterface.addColumn(
            "users",
            "is_email_verified",
            {
                type: Sequelize.ENUM(
                    "ACTIVE",
                    "INACTIVE",
                    "SUSPENDED"
                ),
                allowNull: false,
                defaultValue: "ACTIVE"
            }
        );

        // Restore the old account-status values
        await queryInterface.bulkUpdate(
            "users",
            { is_email_verified: "ACTIVE" },
            { account_status: "ACTIVE" }
        );

        await queryInterface.bulkUpdate(
            "users",
            { is_email_verified: "INACTIVE" },
            { account_status: "INACTIVE" }
        );

        await queryInterface.bulkUpdate(
            "users",
            { is_email_verified: "SUSPENDED" },
            { account_status: "SUSPENDED" }
        );

        // Remove the new account_status column
        await queryInterface.removeColumn(
            "users",
            "account_status"
        );
    }
};