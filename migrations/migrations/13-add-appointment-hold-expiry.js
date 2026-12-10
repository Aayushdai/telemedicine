'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('appointments', 'hold_expires_at', {
    type: Sequelize.DATE,
    allowNull: true,
  });

  await queryInterface.addIndex('appointments', ['package_id', 'appointment_date', 'status'], {
    name: 'appointments_package_date_status_idx',
  });
}

export async function down(queryInterface) {
  await queryInterface.removeIndex('appointments', 'appointments_package_date_status_idx');
  await queryInterface.removeColumn('appointments', 'hold_expires_at');
}
