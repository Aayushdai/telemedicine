import UserRepository from '../repositories/User.repo.js';
import bcrypt from 'bcrypt';
import notificationClient from '../grpc/clients/notification.client.js';
import crypto from 'node:crypto';
import refreshTokenRepository from '../repositories/Refresh_token.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import sequelize from '../../../../shared/config/database.js';
import generateToken from '../utils/token.js';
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

  try {
    await sendNotification({
      user_id: user.id,
      type: 'ACCOUNT_CREATED',
      title: 'Welcome to Telemedicine',
      body: `Hello ${user.first_name}, your account has been successfully created.`,
      data: JSON.stringify({}),
    });
  } catch (error) {
    // console.error('Error sending notification:', error.message);
  }
  return user;
};

export const loginUser = async (email, password) => {
  const user = await UserRepository.findByEmail(email);
  if (!user) throw new AppError(16, 'Invalid email or password');

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) throw new AppError(16, 'Invalid email or password');

  if (user.account_status !== 'ACTIVE') {
    const message =
      user.account_status === 'SUSPENDED'
        ? 'This account is suspended'
        : 'This account is inactive';
    throw new AppError(7, message);
  }

  // A fresh login replaces any old session, so a lost cookie never locks the user out.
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
    // console.error('Error sending notification:', error.message);
  }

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
  const decoded = verifyRefreshToken(refreshToken, { ignoreExpiration: true });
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

    const tokenData = { userId: decoded.userId, role: decoded.role };
    return generateToken(tokenData, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  });

  if (!accessToken) {
    throw new AppError(16, 'Session expired');
  }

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
  });
};

export const revokeUserRefreshTokens = async (userId) => {
  const parsedUserId = Number(userId);
  if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
    throw new AppError(3, 'Invalid user ID');
  }

  await refreshTokenRepository.deleteByUserId(parsedUserId);
};

// export const refreshAccessToken = async (refreshToken) => {
// if (!refreshToken) {
// throw new Error('Refresh token is required');
// }
//
//verify jwt sign and expiration
// let decoded;
// try {
// decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
// } catch (error) {
// throw new Error('Invalid or expired refresh token', {
// cause: error,
// });
// }
//
//hash the received refresh token: convert the refresh token into hash so we can search it in the db
// const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
//
//db transaction to ensure atomicity of the operations: find, revoke, create
// return await sequelize.transaction(async (t) => {
//look in db
// const storedToken = await refreshTokenRepository.findByTokenHash(hashedRefreshToken, {
// transaction: t,
// lock: t.LOCK.UPDATE,
// });
//does token exist in db?
// if (!storedToken) {
// throw new Error('Refresh token not found');
// }
//check whether the token has been revoked
// if (storedToken.revoked_at !== null) {
// throw new Error('Refresh token has been revoked');
// }
// if (new Date(storedToken.expires_at) <= new Date()) {
// throw new Error('Refresh token has expired');
// }
//check token ownership
// if (decoded.userId !== storedToken.user_id) {
// throw new Error('Refresh token does not match the user');
// }
//
//chekc user account status
// const user = await UserRepository.findById(decoded.userId);
//
// if (!user || user.account_status !== 'ACTIVE') {
// throw new Error('User account is not active');
// }
//revoke the old refresh token
// const isRevoked = await refreshTokenRepository.revokeById(storedToken.id, { transaction: t });
// if (!isRevoked) {
// throw new Error('Unable to revoke refresh token');
// }
//generate new access
// const accessToken = jwt.sign(
// {
// userId: user.id,
// role: user.role,
// },
// process.env.JWT_SECRET,
// {
// expiresIn: process.env.JWT_EXPIRES_IN,
// },
// );
//new refresh tokens
// const newRefreshToken = jwt.sign(
// {
// userId: user.id,
// role: user.role,
// },
// process.env.REFRESH_TOKEN_SECRET,
// {
// expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
// },
// );
// const newHashedRefreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
//store new refresh token
// await refreshTokenRepository.create(
// {
// user_id: user.id,
// token_hash: newHashedRefreshToken,
// expires_at: newExpiresAt,
// },
// { transaction: t },
// );
//
// return { accessToken: accessToken, refreshToken: newRefreshToken };
// });
// };
//
// export const logoutUser = async (refreshToken) => {
// if (!refreshToken) {
// throw new Error('Refresh token is required');
// }
//
// const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
//
// const storedToken = await refreshTokenRepository.findByTokenHash(hashedRefreshToken);
// if (!storedToken) {
// throw new Error('Refresh token not found');
// }
//
// if (storedToken.revoked_at !== null) {
// throw new Error('Refresh token has already been revoked');
// }
//
// const isRevoked = await refreshTokenRepository.revokeById(storedToken.id);
// if (!isRevoked) {
// throw new Error('Unable to revoke refresh token');
// }
//
// return { message: 'User logged out successfully' };
// };
//
// export const getUserProfile = async (userId) => {
// const user = await UserRepository.findById(userId);
// if (!user) {
// throw new Error('User not found');
// }
//object destructuring to remove password from the user object before returning it
// const { password: _, ...userWithoutPassword } = user.toJSON();
// return userWithoutPassword;
// };
//
// export const updateUserProfile = async (userId, updateData) => {
// const user = await UserRepository.findById(userId);
// if (!user) {
// throw new Error('User not found');
// }
//
// const allowedFields = ['first_name', 'last_name', 'phone_number'];
// const filteredData = {};
//
// for (const key of allowedFields) {
// if (updateData[key] !== undefined) {
// filteredData[key] = updateData[key];
// }
// }
//
// if (Object.keys(filteredData).length === 0) {
// throw new Error('No valid fields provided for update');
// }
//
// Object.assign(user, filteredData);
//
// await user.save();
//
// const { password: _, ...userWithoutPassword } = user.toJSON();
// return userWithoutPassword;
// };
//
// export const deleteUserAccount = async (userId) => {
// const user = await UserRepository.findById(userId);
// if (!user) {
// throw new Error('User not found');
// }
//
// await user.destroy();
// return { message: 'User account deleted successfully' };
// };
//
// export const getAllUsers = async () => {
// const users = await UserRepository.findAll();
// return users.map((user) => {
// const { password: _, ...userWithoutPassword } = user.toJSON();
// return userWithoutPassword;
// });
// };
//
