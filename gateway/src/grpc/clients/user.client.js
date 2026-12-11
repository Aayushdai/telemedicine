import grpc from '@grpc/grpc-js';
import userProto from '../proto/user.proto.js';

// const GRPC_NOTIFICATION_SERVICE_URL = process.env.GRPC_NOTIFICATION_SERVICE_URL;

const userClient = new userProto.UserService(
  process.env.GRPC_USER_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default userClient;
