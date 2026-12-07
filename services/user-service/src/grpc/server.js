import path from 'node:path';
import { fileURLToPath } from 'node:url';
import grpc from '@grpc/grpc-js';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';
import {
  getAllUserHandler,
  updateUserHandler,
  getUserByIdHandler,
  updateStatusHandler,
} from './handlers/admin.handler.js';

import {
  createPatientProfileHandler,
  getPatientProfileHandler,
  updatePatientProfileHandler,
  deletePatientProfileHandler,
  getAllPatientsHandler,
  getUserInfoBatchHandler,
} from './handlers/patient.handler.js';

import {
  createAppointmentHandlerGRPC,
  getAppointmentInfoHandlerGRPC,
  getAllAppointmentsHandlerGRPC,
} from './handlers/appointment.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Admin proto
const ADMIN_PROTO_PATH = path.resolve(__dirname, '../../../../shared/proto/admin.proto');
const adminProto = loadProto(ADMIN_PROTO_PATH).Admin;

// Load Patient proto
const PATIENT_PROTO_PATH = path.resolve(__dirname, '../../../../shared/proto/patient.proto');
const patientProto = loadProto(PATIENT_PROTO_PATH).Patient;

const APPOINTMENT_PROTO_PATH = path.resolve(
  __dirname,
  '../../../../shared/proto/appointment.proto',
);
const appointmentProto = loadProto(APPOINTMENT_PROTO_PATH).Appointment;

// Create ONE gRPC server
const grpcServer = new grpc.Server();

// Register AdminService
// grpcServer.addService(adminProto.AdminService.service, {
//   getAllUser: getAllUserHandler,
//   updateUser: updateUserHandler,
//   updateStatus: updateStatusHandler,
// });
grpcServer.addService(adminProto.AdminService.service, {
  getAllUser: getAllUserHandler,
  getUserById: getUserByIdHandler,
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
  getUserInfoBatch: getUserInfoBatchHandler,
});

// Register AppointmentService
grpcServer.addService(appointmentProto.AppointmentService.service, {
  createAppointment: createAppointmentHandlerGRPC,
  getAppointmentInfo: getAppointmentInfoHandlerGRPC,
  getAllAppointments: getAllAppointmentsHandlerGRPC,
});

// Start gRPC server
const ADMIN_GRPC_URL = process.env.GRPC_USER_SERVICE_URL;

export const startAdminGrpcServer = () => {
  grpcServer.bindAsync(ADMIN_GRPC_URL, grpc.ServerCredentials.createInsecure(), (error, port) => {
    if (error) {
      console.error('Failed to start gRPC server:', error);
      process.exit(1);
    }

    console.log(`Admin gRPC server running on port ${port}`);
  });
};
