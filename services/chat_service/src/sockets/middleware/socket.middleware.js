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

const authenticateSocket = (io) => (socket, next) => {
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

    // Check if user already has an active socket connection
    const existingSockets = Array.from(io.sockets.sockets.values()).filter(
      (s) => s.data.user?.userId === userId && s.id !== socket.id,
    );

    if (existingSockets.length > 0) {
      // Disconnect all existing sockets for this user
      existingSockets.forEach((existingSocket) => {
        existingSocket.emit('connection:replaced', {
          ok: true,
          message: 'Your account has been connected from another device',
        });

        // Disconnect after a short delay to ensure message is sent
        setTimeout(() => {
          existingSocket.disconnect(true);
        }, 100);
      });
    }

    return next();
  } catch {
    return next(new Error('Unauthorized'));
  }
};

export default authenticateSocket;
