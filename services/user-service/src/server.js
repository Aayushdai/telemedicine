import './config/env.js';
import { startUserGrpcServer } from './grpc/server.js';
import sequelize from '../../../shared/config/database.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('User Service database connected');

    startUserGrpcServer();
  } catch (error) {
    console.error('Failed to start User Service:', error);
    process.exit(1);
  }
};

startServer();
