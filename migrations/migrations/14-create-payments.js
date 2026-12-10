'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('payments', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    appointment_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      unique: true,
      references: { model: 'appointments', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    patient_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'patient_profiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    doctor_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'doctor_profiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    package_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'doctor_packages', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    provider: {
      type: Sequelize.ENUM('KHALTI'),
      allowNull: false,
      defaultValue: 'KHALTI',
    },
    purchase_order_id: {
      type: Sequelize.STRING(100),
      allowNull: false,
      unique: true,
    },
    pidx: {
      type: Sequelize.STRING(100),
      allowNull: true,
      unique: true,
    },
    transaction_id: {
      type: Sequelize.STRING(100),
      allowNull: true,
    },
    amount: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    currency: {
      type: Sequelize.STRING(3),
      allowNull: false,
      defaultValue: 'NPR',
    },
    status: {
      type: Sequelize.ENUM(
        'INITIATED',
        'PENDING',
        'COMPLETED',
        'FAILED',
        'CANCELLED',
        'EXPIRED',
        'REFUNDED',
      ),
      allowNull: false,
      defaultValue: 'INITIATED',
    },
    payment_url: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    expires_at: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    paid_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    gateway_response: {
      type: Sequelize.JSON,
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

  await queryInterface.addIndex('payments', ['patient_id', 'created_at'], {
    name: 'payments_patient_created_idx',
  });
  await queryInterface.addIndex('payments', ['doctor_id', 'created_at'], {
    name: 'payments_doctor_created_idx',
  });
  await queryInterface.addIndex('payments', ['status', 'created_at'], {
    name: 'payments_status_created_idx',
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('payments');
}
