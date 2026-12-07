import grpc from '@grpc/grpc-js';
import adminProt from '../proto/admin.proto.js';

const DoctorAdminClient = new adminProt.AdminService(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default DoctorAdminClient;
