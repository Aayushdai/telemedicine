import 'dotenv/config';

import app from './app.js';
import sequelize from './config/database.js';

import { startGrpcServer } from './grpc/grpc.server.js';

const HTTP_PORT = process.env.SERVICES_PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('Services database connected successfully');

    app.listen(HTTP_PORT, () => {
      console.log(`Services HTTP server running on port ${HTTP_PORT}`);
    });

    startGrpcServer();
  } catch (error) {
    console.error('Failed to start Services:', error);
    process.exit(1);
  }
};

startServer();
