"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("patient_profiles", {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                unique: true,
                references: {
                    model: "users",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE"
            },

            date_of_birth: {
                type: Sequelize.DATEONLY,
                allowNull: true
            },

            gender: {
                type: Sequelize.ENUM(
                    "MALE",
                    "FEMALE",
                    "OTHER"
                ),
                allowNull: true
            },

            address: {
                type: Sequelize.STRING(255),
                allowNull: true
            },

            emergency_contact_name: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            emergency_contact_phone: {
                type: Sequelize.STRING(20),
                allowNull: true
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("patient_profiles");
    }
};