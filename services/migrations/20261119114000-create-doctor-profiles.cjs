"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("doctor_profiles", {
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

            specialization_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: "specializations",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },

            license_number: {
                type: Sequelize.STRING(100),
                allowNull: true,
                unique: true
            },

            qualification: {
                type: Sequelize.STRING(255),
                allowNull: true
            },

            experience_years: {
                type: Sequelize.INTEGER,
                allowNull: true
            },

            bio: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            consultation_fee: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true
            },

            kyc_status: {
                type: Sequelize.ENUM(
                    "NOT_SUBMITTED",
                    "PENDING",
                    "APPROVED",
                    "REJECTED"
                ),
                allowNull: false,
                defaultValue: "NOT_SUBMITTED"
            },

            approved_by: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: "users",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL"
            },

            approved_at: {
                type: Sequelize.DATE,
                allowNull: true
            },

            rejection_reason: {
                type: Sequelize.TEXT,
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
        await queryInterface.dropTable("doctor_profiles");
    }
};