
'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('users', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    first_name: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },

    last_name: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },

    email: {
      type: Sequelize.STRING(150),
      allowNull: false,
      unique: true,
    },

    phone_number: {
      type: Sequelize.STRING(20),
      allowNull: true,
    },

    password: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },

    role: {
      type: Sequelize.ENUM('PATIENT', 'DOCTOR', 'ADMIN'),
      allowNull: false,
      defaultValue: 'PATIENT',
    },

    is_email_verified: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    account_status: {
      type: Sequelize.ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },

    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
    },

    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('users');

  // PostgreSQL: remove the ENUM type created for this column.
  if (queryInterface.sequelize.getDialect() === 'postgres') {
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_users_role";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_users_account_status";'
    );
  }
}
