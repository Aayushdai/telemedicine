import grpc from '@grpc/grpc-js';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

// Doctor handlers
import {
  applyDoctorRoleHandler,
  getDoctorRoleApplicationsHandler,
  cancelApplicationHandler,
  getDoctorProfileHandler,
  getAllDoctorApplicationHandler,
  getDoctorApplicationByIDHandler,
  reviewDoctorApplicationHandler,
} from './handlers/doctor.handler.js';

// Admin handlers
import {
  getSpecializationsHandler,
  addSpecializationHandler,
  updateSpecializationHandler,
  deleteSpecializationHandler,
} from './handlers/admin.handler.js';

// Doctor package handlers
import {
  createDoctorPackageHandler,
  getMyDoctorPackageHandler,
  updateDoctorPackageHandler,
  deactivateDoctorPackageHandler,
  getDoctorPackagesHandler,
  reviewDoctorPackageHandler,
  getApprovedDoctorPackagesHandler,
} from './handlers/doctor-package.handler.js';

import {
  getDoctorAppointmentsHandler,
  updateAppointmentStatusHandler,
} from './handlers/appointment.handler.js';
import {
  createAvailabilityHandler,
  getMyAvailabilityHandler,
  updateAvailabilityHandler,
  deleteAvailabilityHandler,
} from './handlers/doctor.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Doctor Proto
const doctorProtoPath = path.join(__dirname, '../../../../shared/proto/doctor.proto');

const doctorProto = loadProto(doctorProtoPath).Doctor;

// Create gRPC server
const grpcServer = new grpc.Server();

// Register DoctorService
grpcServer.addService(doctorProto.DoctorService.service, {
  createDoctorProfile: applyDoctorRoleHandler,
  getDoctorRoleApplicationHistory: getDoctorRoleApplicationsHandler,
  cancelApplicationRequest: cancelApplicationHandler,
  getDoctorProfile: getDoctorProfileHandler,
  reviewDoctorApplication: reviewDoctorApplicationHandler,
  getDoctorApplicationByID: getDoctorApplicationByIDHandler,
  getAllDoctorApplication: getAllDoctorApplicationHandler,

  getSpecializations: getSpecializationsHandler,
  addSpecialization: addSpecializationHandler,
  updateSpecialization: updateSpecializationHandler,
  deleteSpecialization: deleteSpecializationHandler,

  createDoctorPackage: createDoctorPackageHandler,
  getMyDoctorPackage: getMyDoctorPackageHandler,
  updateDoctorPackage: updateDoctorPackageHandler,
  deactivateDoctorPackage: deactivateDoctorPackageHandler,
  getDoctorPackages: getDoctorPackagesHandler,
  reviewDoctorPackage: reviewDoctorPackageHandler,
  getApprovedDoctorPackages: getApprovedDoctorPackagesHandler,

  createAvailability: createAvailabilityHandler,
  getMyAvailability: getMyAvailabilityHandler,
  updateAvailability: updateAvailabilityHandler,
  deleteAvailability: deleteAvailabilityHandler,

  getDoctorAppointments: getDoctorAppointmentsHandler,
  updateAppointmentStatus: updateAppointmentStatusHandler,
});

grpcServer.addService(doctorProto.DoctorAvailability.service, {
  createDoctorAvailability: createDoctorAvailabilityHandler,
});

// Start gRPC server
const DOCTOR_GRPC_URL = process.env.GRPC_DOCTOR_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(DOCTOR_GRPC_URL, grpc.ServerCredentials.createInsecure(), (error, _port) => {
    if (error) {
      process.exit(1);
    }
  });
};
