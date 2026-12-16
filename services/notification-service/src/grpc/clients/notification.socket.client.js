import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/chat.proto');
const notifcationSocketProto = loadProto(PROTO_PATH).Chat;

const CHAT_GRPC_SERVICE_URL = process.env.GRPC_CHAT_SERVICE_URL;

const notifcationSocketClient = new notifcationSocketProto.SendNotificationService(
  CHAT_GRPC_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const sendNotification = async (user_id, title, type) => {
  return new Promise((resolve, reject) => {
    notifcationSocketClient.sendNotification({ user_id, title, type }, (error, response) => {
      if (error) return reject(error);

      resolve(response);
    });
  });
};
