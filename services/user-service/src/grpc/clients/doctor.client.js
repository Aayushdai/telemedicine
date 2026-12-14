import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';
import { AppError } from '../../../../../shared/utils/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/doctor.proto');

const doctorProto = loadProto(PROTO_PATH).Doctor;

const doctorClient = new doctorProto.DoctorService(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

const callDoctorService = (method, request) =>
  new Promise((resolve, reject) => {
    doctorClient[method](request, (error, response) => {
      if (error) {
        if (typeof error.code === 'number') {
          return reject(new AppError(error.code, error.details || error.message));
        }
        return reject(error);
      }
      return resolve(response);
    });
  });

export const createPackageReviewInDoctorService = (payload) =>
  callDoctorService('createPackageReview', payload);

export const updatePackageReviewInDoctorService = (payload) =>
  callDoctorService('updatePackageReview', payload);

export const deletePackageReviewInDoctorService = (payload) =>
  callDoctorService('deletePackageReview', payload);
