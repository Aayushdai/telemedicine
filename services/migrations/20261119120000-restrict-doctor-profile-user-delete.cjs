'use strict';

// Deleting a user must not silently delete the doctor's profile and KYC trail.
// Changes doctor_profiles.user_id from ON DELETE CASCADE to ON DELETE RESTRICT.

const CONSTRAINT = 'doctor_profiles_user_id_fk';

async function dropUserIdForeignKey(queryInterface) {
  const refs = await queryInterface.getForeignKeyReferencesForTable('doctor_profiles');
  for (const ref of refs) {
    if (ref.columnName === 'user_id') {
      await queryInterface.removeConstraint('doctor_profiles', ref.constraintName);
    }
  }
}

async function addUserIdForeignKey(queryInterface, onDelete) {
  await queryInterface.addConstraint('doctor_profiles', {
    fields: ['user_id'],
    type: 'foreign key',
    name: CONSTRAINT,
    references: { table: 'users', field: 'id' },
    onUpdate: 'CASCADE',
    onDelete,
  });
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await dropUserIdForeignKey(queryInterface);
    await addUserIdForeignKey(queryInterface, 'RESTRICT');
  },

  async down(queryInterface) {
    await dropUserIdForeignKey(queryInterface);
    await addUserIdForeignKey(queryInterface, 'CASCADE');
  },
};
