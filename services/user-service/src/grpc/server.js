import path from 'node:path';
import { fileURLToPath } from 'node:url';
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import {
  getAllUserHandler,
  updateUserHandler,
  updateStatusHandler,
} from './handlers/admin.handler.js';

import {
  createPatientProfileHandler,
  getPatientProfileHandler,
  updatePatientProfileHandler,
  deletePatientProfileHandler,
  getAllPatientsHandler,
} from './handlers/patient.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Admin proto
const ADMIN_PROTO_PATH = path.resolve(__dirname, '../../../../proto/admin.proto');

const adminPackageDefinition = protoLoader.loadSync(ADMIN_PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Load Patient proto
const PATIENT_PROTO_PATH = path.resolve(__dirname, '../../../../proto/patient.proto');

const patientPackageDefinition = protoLoader.loadSync(PATIENT_PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

// Load packages
const adminProto = grpc.loadPackageDefinition(adminPackageDefinition).Admin;
const patientProto = grpc.loadPackageDefinition(patientPackageDefinition).Patient;

// Create ONE gRPC server
const grpcServer = new grpc.Server();

// Register AdminService
grpcServer.addService(adminProto.AdminService.service, {
  getAllUser: getAllUserHandler,
  updateUser: updateUserHandler,
  updateStatus: updateStatusHandler,
});

// Register PatientService
grpcServer.addService(patientProto.PatientService.service, {
  createPatientProfile: createPatientProfileHandler,
  getPatientProfile: getPatientProfileHandler,
  editPatientProfile: updatePatientProfileHandler,
  deletePatientProfile: deletePatientProfileHandler,
  getAllPatientProfile: getAllPatientsHandler,
});

// Start gRPC server
const ADMIN_GRPC_URL = process.env.GRPC_ADMIN_SERVICE_URL || '127.0.0.1:50053';

export const startAdminGrpcServer = () => {
  grpcServer.bindAsync(ADMIN_GRPC_URL, grpc.ServerCredentials.createInsecure(), (error, port) => {
    if (error) {
      console.error('Failed to start gRPC server:', error);
      process.exit(1);
    }

    console.log(`Admin gRPC server running on port ${port}`);
  });
};
