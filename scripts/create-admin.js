import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import bcrypt from 'bcrypt';
import UserRepository from '../services/user-service/src/repository/User.repo.js';
import sequelize from '../services/user-service/src/config/database.js';

const currentFile = fileURLToPath(import.meta.url); //provides url of the current file
const currentDir = path.dirname(currentFile); //finds the directory name of the current file

dotenv.config({
  path: path.resolve(currentDir, './.env'),
});

const createAdmin = async () => {
  try {
    const { ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    // Validate environment variables
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin email and password are required');
    }

    // Connect to database
    await sequelize.authenticate();

    // Check whether this email already exists
    const existingUser = await UserRepository.findByEmail(ADMIN_EMAIL);

    if (existingUser) {
      if (existingUser.role === 'ADMIN') {
        console.log('Admin account already exists');
        return;
      }

      throw new Error('This email is already registered to a non-admin user');
    }

    // Hash admin password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Create admin account
    const admin = await UserRepository.create({
      first_name: ADMIN_FIRST_NAME || 'System',
      last_name: ADMIN_LAST_NAME || 'Administrator',
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: 'ADMIN',
    });

    console.log('Admin account created successfully');
    console.log('Admin ID:', admin.id);
    console.log('Admin Email:', admin.email);
  } catch (error) {
    console.error('Admin creation failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

await createAdmin();
