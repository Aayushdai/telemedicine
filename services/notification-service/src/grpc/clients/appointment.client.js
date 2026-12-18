import grpc from '@grpc/grpc-js';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/doctor.proto');

const doctorAppointmentProto = loadProto(PROTO_PATH).Doctor;

const doctorAppointmentClient = new doctorAppointmentProto.DoctorAvailability(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const getUpcomingAppointments = (request) => {
  return new Promise((resolve, reject) => {
    doctorAppointmentClient.getUpcomingAppointments(
      request,
      {
        deadline: Date.now() + 10000,
      },
      (error, response) => {
        if (error) {
          return reject(error);
        }

        resolve(response);
      },
    );
  });
};
