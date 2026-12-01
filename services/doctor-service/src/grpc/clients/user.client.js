import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../proto/patient.proto');

// Load Proto
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const patientProto = grpc.loadPackageDefinition(packageDefinition).Patient;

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
