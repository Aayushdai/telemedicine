import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  applyDoctorRoleHandler,
  getDoctorRoleApplicationsHandler,
  cancelApplicationHandler,
  getDoctorProfileHandler,
} from './handlers/doctor.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load proto file
const protoPath = path.join(__dirname, '../../../../proto/doctor.proto');

const packageDefinition = protoLoader.loadSync(protoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Load Auth package
const doctorProto = grpc.loadPackageDefinition(packageDefinition).Doctor;

// Create gRPC server
const grpcServer = new grpc.Server();

grpcServer.addService(doctorProto.DoctorService.service, {
  createDoctorProfile: applyDoctorRoleHandler,
  getDoctorRoleApplicationHistory: getDoctorRoleApplicationsHandler,
  cancelApplicationRequest: cancelApplicationHandler,
  getDoctorProfile: getDoctorProfileHandler,
});

// Start gRPC server
const DOCTOR_GRPC_URL = process.env.GRPC_DOCTOR_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(
    `${DOCTOR_GRPC_URL}`,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Failed to start Auth gRPC server:', error);
        process.exit(1);
      }

      console.log(`Doctor gRPC server running on port ${port}`);
    },
  );
};
