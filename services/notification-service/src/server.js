import './config/env.js';
import { startGrpcServer } from './grpc/server.js';

const PORT = process.env.PORT || 5000;

startGrpcServer(PORT);
