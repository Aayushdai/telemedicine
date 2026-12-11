import grpc from '@grpc/grpc-js';
import notificationProto from '../proto/notification.proto.js';

const GRPC_NOTIFICATION_SERVICE_URL = process.env.GRPC_NOTIFICATION_SERVICE_URL;

const notificationClient = new notificationProto.NotificationService(
  GRPC_NOTIFICATION_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default notificationClient;
