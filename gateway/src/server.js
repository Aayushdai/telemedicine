import 'dotenv/config';
import sequelize from '../../services/src/config/database.js';
import app from './app.js';

import http from 'node:http';

const PORT = process.env.GATEWAY_PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database Connection sucess');

    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`GateWay Server Listing on PORT:${PORT}`);
    });
  } catch (err) {
    console.log('Failed to start server', err);
    process.exit(1);
  }
};
startServer();
