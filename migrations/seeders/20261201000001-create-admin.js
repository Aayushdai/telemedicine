import bcrypt from 'bcrypt';
import { QueryTypes } from 'sequelize';

function getAdminEmail() {
  const { ADMIN_EMAIL } = process.env;
  if (!ADMIN_EMAIL) {
    throw new Error('ADMIN_EMAIL must be set in migrations/config/.env');
  }
  return ADMIN_EMAIL;
}

function getAdminConfig() {
  const { ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_PASSWORD } = process.env;
  const email = getAdminEmail();

  if (!ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD must be set in migrations/config/.env');
  }

  return {
    first_name: ADMIN_FIRST_NAME || 'System',
    last_name: ADMIN_LAST_NAME || 'Administrator',
    email,
    password: ADMIN_PASSWORD,
  };
}

export async function up(queryInterface) {
  const admin = getAdminConfig();
  const [existingUser] = await queryInterface.sequelize.query(
    'SELECT id, role FROM users WHERE email = :email LIMIT 1',
    {
      replacements: { email: admin.email },
      type: QueryTypes.SELECT,
    },
  );

  if (existingUser && existingUser.role !== 'ADMIN') {
    throw new Error('The configured admin email is already registered to a non-admin user');
  }

  const now = new Date();
  const adminData = {
    first_name: admin.first_name,
    last_name: admin.last_name,
    email: admin.email,
    password: await bcrypt.hash(admin.password, 12),
    role: 'ADMIN',
    is_email_verified: false,
    account_status: 'ACTIVE',
    updated_at: now,
  };

  if (existingUser) {
    await queryInterface.bulkUpdate('users', adminData, { id: existingUser.id });
    return;
  }

  await queryInterface.bulkInsert('users', [
    {
      ...adminData,
      created_at: now,
    },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete('users', {
    email: getAdminEmail(),
    role: 'ADMIN',
  });
}
