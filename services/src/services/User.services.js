import UserRepository from '../repositories/User.repo.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';
import refreshTokenRepository from '../repositories/Refresh_token.repo.js';

dotenv.config();

export const registerUser = async (userData) => {
  const { first_name, last_name, email, phone_number, password } = userData;

  const existingUser = await UserRepository.findByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }
  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await UserRepository.create({
    first_name,
    last_name,
    email,
    phone_number,
    password: hashedPassword,
    role: 'PATIENT',
  });
  //object destructuring to remove password from the user object before returning it
  const { password: _, ...userWithoutPassword } = user.toJSON();

  return userWithoutPassword;
};

export const loginUser = async (email, password) => {
  const user = await UserRepository.findByEmail(email);

  if (!user) {
    throw new Error('Invalid email or password');
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }
  if (user.account_status !== 'ACTIVE') {
    throw new Error('User account is not active');
  }

  const accessToken = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  const refreshToken = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN },
  );
  const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await refreshTokenRepository.create({
    user_id: user.id,
    token_hash: hashedRefreshToken,
    expires_at: expiresAt,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone_number: user.phone_number,
      role: user.role,
    },
  };
};
