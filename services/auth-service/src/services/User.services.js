import UserRepository from '../repositories/User.repo.js';
import bcrypt from 'bcrypt';
import notificationClient from '../grpc/clients/notification.client.js';
import crypto from 'node:crypto';
import refreshTokenRepository from '../repositories/Refresh_token.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import sequelize from '../../../../shared/config/database.js';
import { publishUserRegistered } from '../events/user.publisher.js';
import generateToken from '../utils/token.js';
import logger from '../../../../shared/utils/logger.js';

import {
  assertActiveRefreshToken,
  getRefreshTokenExpiresAt,
  hashRefreshToken,
  verifyRefreshToken,
} from '../utils/refreshToken.js';

const sendNotification = (request) =>
  new Promise((resolve, reject) => {
    notificationClient.createNotification(request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

export const registerUser = async (userData) => {
  const { first_name, last_name, email, phone_number, password } = userData;

  const existingUser = await UserRepository.findByEmail(email);

  if (existingUser) {
    throw new AppError(6, 'An account with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await UserRepository.create({
    first_name,
    last_name,
    email,
    phone_number: phone_number || null,
    password: hashedPassword,
    role: 'PATIENT',
  });

  if (user) {
    await publishUserRegistered({
      userId: user.id,
      firstName: user.first_name,
      email: user.email,
    });

    logger.info('User registered successfully', {
      userId: user.id,
    });
  }

  return user;
};

export const loginUser = async (email, password) => {
  const user = await UserRepository.findByEmail(email);

  if (!user) {
    throw new AppError(16, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(16, 'Invalid email or password');
  }

  if (user.account_status !== 'ACTIVE') {
    const message =
      user.account_status === 'SUSPENDED'
        ? 'This account is suspended'
        : 'This account is inactive';

    throw new AppError(7, message);
  }

  // A fresh login replaces any old session.
  await refreshTokenRepository.deleteByUserId(user.id);

  const tokenData = { userId: user.id, role: user.role };

  const accessToken = generateToken(tokenData, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  const refreshToken = generateToken(tokenData, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
    jwtid: crypto.randomUUID(),
  });

  const hashedRefreshToken = hashRefreshToken(refreshToken);

  await refreshTokenRepository.create({
    user_id: user.id,
    token_hash: hashedRefreshToken,
    expires_at: getRefreshTokenExpiresAt(refreshToken),
  });

  try {
    await sendNotification({
      user_id: user.id,
      type: 'ACCOUNT_LOGGED_IN',
      title: 'Welcome to Telemedicine',
      body: `Hello ${user.first_name}, you have successfully logged in.`,
      data: JSON.stringify({}),
    });
  } catch (error) {
    logger.error('Failed to send login notification', {
      userId: user.id,
      error: error.message,
    });
  }

  logger.info('User logged in successfully', {
    userId: user.id,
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

export const refreshAccessToken = async (refreshToken) => {
  const decoded = verifyRefreshToken(refreshToken, {
    ignoreExpiration: true,
  });

  const tokenHash = hashRefreshToken(refreshToken);

  const accessToken = await sequelize.transaction(async (transaction) => {
    const storedToken = await refreshTokenRepository.findByTokenHash(tokenHash, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const matchesStoredToken =
      storedToken &&
      storedToken.token_hash === tokenHash &&
      Number(storedToken.user_id) === decoded.userId;

    const storedExpiresAt = new Date(storedToken?.expires_at).getTime();
    const now = Date.now();

    if (decoded.exp * 1000 <= now || storedExpiresAt <= now) {
      if (matchesStoredToken) {
        const deleted = await refreshTokenRepository.deleteById(storedToken.id, { transaction });

        if (!deleted) {
          throw new AppError(16, 'Invalid token');
        }
      }

      return null;
    }

    assertActiveRefreshToken(storedToken, tokenHash, decoded.userId, now);

    const user = await UserRepository.findById(decoded.userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError(16, 'Invalid token');
    }

    if (user.account_status !== 'ACTIVE') {
      const message =
        user.account_status === 'SUSPENDED'
          ? 'This account is suspended'
          : 'This account is inactive';

      throw new AppError(7, message);
    }

    const tokenData = {
      userId: decoded.userId,
      role: decoded.role,
    };

    return generateToken(tokenData, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  });

  if (!accessToken) {
    throw new AppError(16, 'Session expired');
  }

  logger.info('Access token refreshed successfully', {
    userId: decoded.userId,
  });

  return { accessToken };
};

export const logoutUser = async (userId) => {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
    throw new AppError(3, 'Invalid user ID');
  }

  return sequelize.transaction(async (transaction) => {
    const storedToken = await refreshTokenRepository.findByUserId(parsedUserId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!storedToken) {
      throw new AppError(5, 'Refresh token not found for user');
    }

    const deleted = await refreshTokenRepository.deleteById(storedToken.id, { transaction });

    if (!deleted) {
      throw new AppError(5, 'Refresh token not found for user');
    }

    logger.info('User logged out successfully', {
      userId: parsedUserId,
    });
  });
};

export const revokeUserRefreshTokens = async (userId) => {
  const parsedUserId = Number(userId);

  if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
    throw new AppError(3, 'Invalid user ID');
  }

  await refreshTokenRepository.deleteByUserId(parsedUserId);

  logger.info('User refresh tokens revoked', {
    userId: parsedUserId,
  });
};
