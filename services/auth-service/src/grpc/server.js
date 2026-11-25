import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';

import { registerUserHandler, loginUserHandler } from './handlers/auth.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load proto file
const protoPath = path.join(__dirname, '../../../../proto/auth.proto');

const packageDefinition = protoLoader.loadSync(protoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Load Auth package
const authProto = grpc.loadPackageDefinition(packageDefinition).Auth;

// Create gRPC server
const grpcServer = new grpc.Server();

// Register AuthService methods
grpcServer.addService(authProto.AuthService.service, {
  registerUser: registerUserHandler,
  loginUser: loginUserHandler,
});

// Start gRPC server
const AUTH_GRPC_URL = process.env.GRPC_AUTH_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(
    `${AUTH_GRPC_URL}`,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Failed to start Auth gRPC server:', error);
        process.exit(1);
      }

      console.log(`Auth gRPC server running on port ${port}`);
    },
  );
};
