import jwt from 'jsonwebtoken';
import { parseCookie } from 'cookie';

const extractAccessToken = (socket) => {
  const authHeader = socket.handshake.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice('Bearer '.length).trim();
    if (bearerToken) return bearerToken;
  }

  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.startsWith('Bearer ')
      ? authToken.slice('Bearer '.length).trim()
      : authToken.trim();
  }

  const cookies = parseCookie(socket.handshake.headers?.cookie || '');
  return cookies.accessToken || '';
};

const authenticateSocket = (socket, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      return next(new Error('Unauthorized'));
    }

    const token = extractAccessToken(socket);

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = Number(decoded?.userId);

    if (!Number.isInteger(userId) || userId <= 0 || typeof decoded?.role !== 'string') {
      return next(new Error('Invalid user identity'));
    }

    socket.data.user = {
      userId,
      role: decoded.role,
    };

    return next();
  } catch {
    return next(new Error('Unauthorized'));
  }
};

export default authenticateSocket;
