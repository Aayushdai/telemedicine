
'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('patient_profiles', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    user_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },

    date_of_birth: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },

    gender: {
      type: Sequelize.ENUM('MALE', 'FEMALE', 'OTHER'),
      allowNull: true,
    },

    address: {
      type: Sequelize.STRING(255),
      allowNull: true,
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
  await queryInterface.dropTable('patient_profiles');

  if (queryInterface.sequelize.getDialect() === 'postgres') {
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_patient_profiles_gender";'
    );
  }
}
