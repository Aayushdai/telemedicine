import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../../shared/utils/AppError.js';

export const getRefreshTokenExpiresAt = (token) => {
  const decoded = jwt.decode(token);
  if (!Number.isSafeInteger(decoded?.exp)) {
    throw new AppError(13, 'Refresh token expiration is missing');
  }

  return new Date(decoded.exp * 1000);
};

export const verifyRefreshToken = (token, { ignoreExpiration = false } = {}) => {
  if (!token) {
    throw new AppError(16, 'Refresh token is required');
  }

  if (!process.env.REFRESH_TOKEN_SECRET) {
    throw new AppError(13, 'Authentication service failed');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, { ignoreExpiration });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(16, 'Session expired');
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      throw new AppError(16, 'Invalid token');
    }

    throw error;
  }

  const userId = Number(decoded?.userId);
  if (
    !Number.isInteger(userId) ||
    userId < 1 ||
    typeof decoded?.role !== 'string' ||
    !Number.isSafeInteger(decoded?.exp)
  ) {
    throw new AppError(16, 'Invalid token');
  }

  return { ...decoded, userId };
};

export const hashRefreshToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const assertActiveRefreshToken = (storedToken, tokenHash, userId, now = Date.now()) => {
  const expiresAt = new Date(storedToken?.expires_at).getTime();

  if (
    !storedToken ||
    storedToken.token_hash !== tokenHash ||
    storedToken.revoked_at ||
    Number(storedToken.user_id) !== userId ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= now
  ) {
    throw new AppError(16, 'Invalid token');
  }
};
