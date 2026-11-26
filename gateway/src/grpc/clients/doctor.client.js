import grpc from '@grpc/grpc-js';
import doctorProto from '../proto/doctor.proto.js';

const GRPC_SERVICE_URL = process.env.GRPC_DOCTOR_SERVICE_URL;

const doctorClient = new doctorProto.DoctorService(
  GRPC_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default doctorClient;
