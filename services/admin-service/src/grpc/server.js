import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { updateApplicaionHandler } from './handlers/admin.handlers.js';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const protoPath = path.join(__dirname, '../../../../shared/proto/admin.proto');
const adminProto = loadProto(protoPath).Admin;
const grpcServer = new grpc.Server();

grpcServer.addService(adminProto.AdminService.service, {
  updateDoctorApplication: updateApplicaionHandler,
});

const ADMIN_GRPC_URL = process.env.GRPC_ADMIN_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(
    `${ADMIN_GRPC_URL}`,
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
