'use strict';

const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('Test@12345', 12);
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        first_name: 'Pujan',
        last_name: 'Shrestha',
        email: 'pujan.test@example.com',
        phone_number: '9800000001',
        password: hashedPassword,
        account_status: 'ACTIVE',
        is_email_verified: true,
        created_at: now,
        updated_at: now,
      },
      {
        first_name: 'Test',
        last_name: 'Doctor',
        email: 'doctor.test@example.com',
        phone_number: '9800000002',
        password: hashedPassword,
        account_status: 'ACTIVE',
        is_email_verified: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      'users',
      {
        email: {
          [Sequelize.Op.in]: ['pujan.test@example.com', 'doctor.test@example.com'],
        },
      },
      {},
    );
  },
};
