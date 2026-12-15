import { Server } from 'socket.io';

import authenticateSocket from './middleware/socket.middleware.js';
import registerChatHandlers from './chat.Socket.js';
import { setNotificationIo } from './notificationEmitter.js';

const getAllowedOrigins = () => {
  const origins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : ['http://localhost:5173'];
};

const initializeSockets = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  io.use(authenticateSocket(io));
  setNotificationIo(io);
  registerChatHandlers(io);

  return io;
};

export default initializeSockets;
