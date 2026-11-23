import UserRepository from '../repositories/User.repo.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';
import refreshTokenRepository from '../repositories/Refresh_token.repo.js';
import sequelize from '../config/database.js';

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

  await refreshTokenRepository.create({
    user_id: user.id,
    token_hash: hashedRefreshToken,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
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
  if (!refreshToken) {
    throw new Error('Refresh token is required');
  }

  //verify jwt sign and expiration
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired refresh token', {
      cause: error,
    });
  }

  //hash the received refresh token: convert the refresh token into hash so we can search it in the db
  const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

  //db transaction to ensure atomicity of the operations: find, revoke, create
  return await sequelize.transaction(async (t) => {
    //look in db
    const storedToken = await refreshTokenRepository.findByTokenHash(hashedRefreshToken, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    //does token exist in db?
    if (!storedToken) {
      throw new Error('Refresh token not found');
    }
    //check whether the token has been revoked
    if (storedToken.revoked_at !== null) {
      throw new Error('Refresh token has been revoked');
    }
    if (new Date(storedToken.expires_at) <= new Date()) {
      throw new Error('Refresh token has expired');
    }
    //check token ownership
    if (decoded.userId !== storedToken.user_id) {
      throw new Error('Refresh token does not match the user');
    }

    //chekc user account status
    const user = await UserRepository.findById(decoded.userId);

    if (!user || user.account_status !== 'ACTIVE') {
      throw new Error('User account is not active');
    }
    //revoke the old refresh token
    const isRevoked = await refreshTokenRepository.revokeById(storedToken.id, { transaction: t });
    if (!isRevoked) {
      throw new Error('Unable to revoke refresh token');
    }
    //generate new access
    const accessToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      },
    );
    //new refresh tokens
    const newRefreshToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
      },
    );
    const newHashedRefreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    // store new refresh token
    await refreshTokenRepository.create(
      {
        user_id: user.id,
        token_hash: newHashedRefreshToken,
        expires_at: newExpiresAt,
      },
      { transaction: t },
    );

    return { accessToken: accessToken, refreshToken: newRefreshToken };
  });
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error('Refresh token is required');
  }

  const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

  const storedToken = await refreshTokenRepository.findByTokenHash(hashedRefreshToken);
  if (!storedToken) {
    throw new Error('Refresh token not found');
  }

  if (storedToken.revoked_at !== null) {
    throw new Error('Refresh token has already been revoked');
  }

  const isRevoked = await refreshTokenRepository.revokeById(storedToken.id);
  if (!isRevoked) {
    throw new Error('Unable to revoke refresh token');
  }

  return { message: 'User logged out successfully' };
};

export const getUserProfile = async (userId) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  //object destructuring to remove password from the user object before returning it
  const { password: _, ...userWithoutPassword } = user.toJSON();
  return userWithoutPassword;
};

export const updateUserProfile = async (userId, updateData) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const allowedFields = ['first_name', 'last_name', 'phone_number'];
  const filteredData = {};

  for (const key of allowedFields) {
    if (updateData[key] !== undefined) {
      filteredData[key] = updateData[key];
    }
  }

  if (Object.keys(filteredData).length === 0) {
    throw new Error('No valid fields provided for update');
  }

  Object.assign(user, filteredData);

  await user.save();

  const { password: _, ...userWithoutPassword } = user.toJSON();
  return userWithoutPassword;
};

export const deleteUserAccount = async (userId) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  await user.destroy();
  return { message: 'User account deleted successfully' };
};

export const getAllUsers = async () => {
  const users = await UserRepository.findAll();
  return users.map((user) => {
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  });
};
