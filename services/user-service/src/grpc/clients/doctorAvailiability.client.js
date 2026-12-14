import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/doctor.proto');

const doctorProto = loadProto(PROTO_PATH).Doctor;

const doctorAvailabilityClient = new doctorProto.DoctorAvailability(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const getPackageAvailability = ({ doctorPackageId, offset = 0, limit = 1 }) =>
  new Promise((resolve, reject) => {
    doctorAvailabilityClient.getPackageAvailability(
      { doctor_package_id: Number(doctorPackageId), offset, limit },
      (error, response) => {
        if (error) return reject(error);
        resolve({
          days: response.data ?? [],
          pagination: response.pagination,
          doctorProfileId: response.doctor_profile_id,
        });
      },
    );
  });
