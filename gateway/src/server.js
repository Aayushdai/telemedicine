import './config/env.js';
import app from './app.js';

import http from 'node:http';

const PORT = process.env.GATEWAY_PORT;

const startServer = async () => {
  try {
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
