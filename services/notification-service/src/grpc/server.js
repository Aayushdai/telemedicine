import grpc from '@grpc/grpc-js';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

import {
  createNotificationHandler,
  getNotificationByIdHandler,
  getNotificationsByUserIdHandler,
  markNotificationAsReadHandler,
  getAllNotificationsHandler,
} from './handlers/notification.handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const protoPath = path.join(__dirname, '../../../../shared/proto/notification.proto');
const notificationProto = loadProto(protoPath).Notification;
const notificationService = notificationProto.NotificationService;

const grpcServer = new grpc.Server();

grpcServer.addService(notificationService.service, {
  createNotification: createNotificationHandler,
  getallNotification: getAllNotificationsHandler,
  getNotificationbyId: getNotificationByIdHandler,
  getUserNotification: getNotificationsByUserIdHandler,
  marknotification: markNotificationAsReadHandler,
});

const NOTIFICATION_GRPC_URL = process.env.GRPC_NOTIFICATION_SERVICE_URL;

export const startGrpcServer = () => {
  grpcServer.bindAsync(
    `${NOTIFICATION_GRPC_URL}`,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('Failed to start Notification gRPC server:', error);
        process.exit(1);
      }
      console.log(`Notification gRPC server started on ${NOTIFICATION_GRPC_URL}`);
    },
  );
};
