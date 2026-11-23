'use strict';

export async function up(queryInterface, Sequelize) {
    await queryInterface.createTable("refresh_tokens", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },

        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: "users",
                key: "id"
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE"
        },

        token_hash: {
            type: Sequelize.STRING(255),
            allowNull: false,
            unique: true
        },

        expires_at: {
            type: Sequelize.DATE,
            allowNull: false
        },

        revoked_at: {
            type: Sequelize.DATE,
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
}

export async function down(queryInterface, Sequelize) {
    await queryInterface.dropTable("refresh_tokens");
}
