import './config/env.js';
import sequelize from '../../../shared/config/database.js';
import app from './app.js';
import { startGrpcServer } from './grpc/server.js';
import http from 'node:http';

const PORT = process.env.ADMIN_SERVICE_PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection Success: Admin Service');

    startGrpcServer();

    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`Admin Server listening on PORT: ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start Admin Server, Error: ${error}`);
    process.exit(1);
  }
};

startServer();
