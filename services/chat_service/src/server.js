import './config/env.js';
import http from 'node:http';

import app from './app.js';
import sequelize from '../../../shared/config/database.js';
import startGrpcServer from './grpc/server.js';
import initSocketServer from './sockets/index.js';

const httpServer = http.createServer(app);
initSocketServer(httpServer);

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('Chat Service database connected successfully');

    httpServer.listen(process.env.CHAT_SERVICE_PORT, () => {
      console.log(`Chat Service is running on port ${process.env.CHAT_SERVICE_PORT}`);
    });

    await startGrpcServer();
  } catch (error) {
    console.error('Chat Service startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
