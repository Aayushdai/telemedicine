import grpc from '@grpc/grpc-js';
import patientProto from '../proto/patient.proto.js';

const GRPC_SERVICE_URL = process.env.GRPC_PATIENT_SERVICE_URL;

const patientClient = new patientProto.PatientService(
  GRPC_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default patientClient;
