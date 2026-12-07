'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('user_deletion_requests', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    user_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    status: {
      type: Sequelize.ENUM('PENDING', 'REJECTED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    rejection_reason: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    reviewed_by: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    reviewed_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  });
  await queryInterface.addIndex('user_deletion_requests', ['user_id', 'status']);
}

export async function down(queryInterface) {
  await queryInterface.dropTable('user_deletion_requests');
}
