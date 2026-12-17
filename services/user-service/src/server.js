import './config/env.js';
import { startUserGrpcServer } from './grpc/server.js';
import sequelize from '../../../shared/config/database.js';
import logger from '../../../shared/utils/logger.js';
const startServer = async () => {
  try {
    await sequelize.authenticate();

    logger.info('User Service database connected');

    startUserGrpcServer();
  } catch (error) {
    logger.error('Failed to start User Service:', error);
    process.exit(1);
  }
};

startServer();
