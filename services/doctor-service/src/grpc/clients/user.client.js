import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/user.proto');
const userProto = loadProto(PROTO_PATH).User;

// Create User Client
const USER_GRPC_SERVICE_URL = process.env.GRPC_USER_SERVICE_URL;

const userClient = new userProto.UserService(
  USER_GRPC_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const getUserProfile = (user_id) => {
  return new Promise((resolve, reject) => {
    userClient.getUserProfile({ user_id }, (error, response) => {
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

export const getUsersByRole = (role) => {
  return new Promise((resolve, reject) => {
    userClient.getUsersByRole({ role }, (error, response) => {
      if (error) return reject(error);

      resolve(response.user_ids);
    });
  });
};
