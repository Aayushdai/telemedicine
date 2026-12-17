import './config/env.js';
import app from './app.js';
import logger from './utils/logger.js';

import http from 'node:http';

const PORT = process.env.GATEWAY_PORT;

const startServer = async () => {
  try {
    const server = http.createServer(app);
    server.listen(PORT, () => {
      logger.info(`GateWay Server Listing on PORT:${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
};
startServer();
