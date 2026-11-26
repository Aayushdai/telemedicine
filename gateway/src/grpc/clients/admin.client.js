import grpc from '@grpc/grpc-js';
import adminProto from '../proto/admin.proto.js';

const GRPC_ADMIN_SERVICE_URL = process.env.GRPC_ADMIN_SERVICE_URL;

const adminClient = new adminProto.AdminService(
  GRPC_ADMIN_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default adminClient;
