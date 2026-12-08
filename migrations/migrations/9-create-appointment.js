'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('appointments', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    patient_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'patient_profiles',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    doctor_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'doctor_profiles',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    package_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'doctor_packages',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    appointment_date: {
      type: Sequelize.DATEONLY,
      allowNull: false,
    },

    start_time: {
      type: Sequelize.TIME,
      allowNull: false,
    },

    end_time: {
      type: Sequelize.TIME,
      allowNull: false,
    },

    reason: {
      type: Sequelize.TEXT,
      allowNull: false,
    },

    consultation_fee: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },

    status: {
      type: Sequelize.ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED', 'NO_SHOW'),
      allowNull: false,
      defaultValue: 'PENDING',
    },

    cancellation_reason: {
      type: Sequelize.TEXT,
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

export async function down(queryInterface) {
  await queryInterface.dropTable('appointments');
}
