import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  getAllUserHandler,
  updateUserHandler,
  updateStatusHandler,
} from './handlers/admin.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load admin.proto
const PROTO_PATH = path.resolve(__dirname, '../../../../proto/admin.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Load Admin package
const adminProto = grpc.loadPackageDefinition(packageDefinition).Admin;

// Create gRPC server
const adminGrpcServer = new grpc.Server();

// Register AdminService methods
adminGrpcServer.addService(adminProto.AdminService.service, {
  getAllUser: getAllUserHandler,
  updateUser: updateUserHandler,
  updateStatus: updateStatusHandler,
});

// Start Admin gRPC server
const ADMIN_GRPC_URL = process.env.GRPC_ADMIN_SERVICE_URL || '127.0.0.1:50053';

export const startAdminGrpcServer = () => {
  adminGrpcServer.bindAsync(
    ADMIN_GRPC_URL,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Failed to start Admin gRPC server:', error);
        process.exit(1);
      }

      console.log(`Admin gRPC server running on port ${port}`);
    },
  );
};
