import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/patient.proto');
const patientProto = loadProto(PROTO_PATH).Patient;

// Create User Client
const USER_GRPC_SERVICE_URL = process.env.GRPC_USER_SERVICE_URL;

const userClient = new patientProto.PatientService(
  USER_GRPC_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const getUserProfile = (user_id) => {
  return new Promise((resolve, reject) => {
    userClient.getPatientProfile({ id: user_id }, (error, response) => {
      if (error) return reject(error);

      resolve(response);
    });
  });
};

export const getUserInfoBatch = (user_ids) => {
  return new Promise((resolve, reject) => {
    userClient.getUserInfoBatch({ user_ids }, (error, response) => {
      if (error) return reject(error);

      resolve(response.users);
    });
  });
};
