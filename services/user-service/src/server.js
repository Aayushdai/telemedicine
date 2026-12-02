import './config/env.js';
import { startAdminGrpcServer } from './grpc/server.js';
import sequelize from '../../../shared/config/database.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('Admin Service database connected');

    startAdminGrpcServer();
  } catch (error) {
    console.error('Failed to start Admin Service:', error);
    process.exit(1);
  }
};

startServer();
