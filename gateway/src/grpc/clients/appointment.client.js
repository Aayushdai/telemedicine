import grpc from '@grpc/grpc-js';
import appointmentProto from '../proto/appointment.proto.js';

const GRPC_APPOINTMENT_SERVICE_URL = process.env.GRPC_USER_SERVICE_URL;
const appointmentClient = new appointmentProto.AppointmentService(
  GRPC_APPOINTMENT_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default appointmentClient;
