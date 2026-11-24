import grpc from '@grpc/grpc-js';
import authProto from '../proto/auth.proto.js';

const GRPC_AUTH_SERVICE_URL = process.env.GRPC_AUTH_SERVICE_URL;

const authClient = new authProto.AuthService(
  GRPC_AUTH_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default authClient;
