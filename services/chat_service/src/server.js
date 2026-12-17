import './config/env.js';
import http from 'node:http';

import app from './app.js';
import sequelize from '../../../shared/config/database.js';
import startGrpcServer from './grpc/server.js';
import initSocketServer from './sockets/index.js';
import logger from '../../../shared/utils/logger.js';

const httpServer = http.createServer(app);
initSocketServer(httpServer);

const startServer = async () => {
  try {
    await sequelize.authenticate();

    logger.info('Chat Service database connected successfully');

    httpServer.listen(process.env.CHAT_SERVICE_PORT, () => {
      logger.info(`Chat Service is running on port ${process.env.CHAT_SERVICE_PORT}`);
    });

    await startGrpcServer();
  } catch (error) {
    logger.error('Chat Service startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
