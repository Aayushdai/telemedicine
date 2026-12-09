import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/doctor.proto');

// doctor.proto declares `package Doctor;`, so the loaded object is keyed by "Doctor".
// Inside it, `service DoctorAvailability` is the client constructor.
const doctorProto = loadProto(PROTO_PATH).Doctor;

const doctorAvailabilityClient = new doctorProto.DoctorAvailability(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

// Calls DoctorAvailability.getPackageAvailability on doctor-service.
// Availability is stored per doctor package, so you pass the package id (not the doctor id).
// Returns { days, pagination, doctorProfileId }: `days` is parsed from the JSON string doctor-service sends.
export const getPackageAvailability = ({ doctorPackageId, offset = 0, limit = 1 }) =>
  new Promise((resolve, reject) => {
    doctorAvailabilityClient.getPackageAvailability(
      { doctor_package_id: Number(doctorPackageId), offset, limit },
      (error, response) => {
        if (error) return reject(error);
        resolve({
          days: JSON.parse(response.data || '[]'),
          pagination: response.pagination,
          doctorProfileId: response.doctor_profile_id,
        });
      },
    );
  });
