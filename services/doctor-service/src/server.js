import './config/env.js';
import sequelize from '../../../shared/config/database.js';
import app from './app.js';
import { startGrpcServer } from './grpc/server.js';
import http from 'node:http';
import './models/index.js';
import redisClient from './config/redis.js';

await redisClient.connect();

const PORT = process.env.DOCTOR_SERVICE_PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection Sucess: Doctor Service');

    startGrpcServer();

    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`Doctor Server listening on PORT: ${PORT}`);
    });
  } catch (error) {
    console.log(`Failed to start Doctor Server, Error: ${error}`);
    process.exit(1);
  }
  await redisClient.set('test', 'Redis Connected');
  const result = await redisClient.get('test');

  console.log(result);
};

startServer();
