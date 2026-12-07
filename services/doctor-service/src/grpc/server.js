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
} from './handlers/doctor.handler.js';

// Admin handlers
import {
  reviewDoctorApplicationHandler,
  getSpecializationsHandler,
  addSpecializationHandler,
  updateSpecializationHandler,
  deleteSpecializationHandler,
  getAllDoctorApplicationHandler,
  getDoctorApplicationByIDHandler,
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Doctor Proto
const doctorProtoPath = path.join(__dirname, '../../../../shared/proto/doctor.proto');

const doctorProto = loadProto(doctorProtoPath).Doctor;

// Load Admin Proto
const adminProtoPath = path.join(__dirname, '../../../../shared/proto/admin.proto');

const adminProto = loadProto(adminProtoPath).Admin;

// Create gRPC server
const grpcServer = new grpc.Server();

// Register DoctorService
grpcServer.addService(doctorProto.DoctorService.service, {
  createDoctorProfile: applyDoctorRoleHandler,
  getDoctorRoleApplicationHistory: getDoctorRoleApplicationsHandler,
  cancelApplicationRequest: cancelApplicationHandler,
  getDoctorProfile: getDoctorProfileHandler,
  reviewDoctorApplication: reviewDoctorApplicationHandler,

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
});

// Register AdminService on Doctor Service server
grpcServer.addService(adminProto.AdminService.service, {
  getAllDoctorApplication: getAllDoctorApplicationHandler,
  getDoctorApplicationByID: getDoctorApplicationByIDHandler,
});

// Start gRPC server
const DOCTOR_GRPC_URL = process.env.GRPC_DOCTOR_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(DOCTOR_GRPC_URL, grpc.ServerCredentials.createInsecure(), (error, port) => {
    if (error) {
      console.error('Failed to start Doctor gRPC server:', error);
      process.exit(1);
    }

    console.log(`Doctor gRPC server running on port ${port}`);
  });
};
