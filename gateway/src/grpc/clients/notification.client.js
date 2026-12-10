import grpc from '@grpc/grpc-js';
import notificationProto from '../proto/notification.proto.js';

const notificationClient = new notificationProto.NotificationService(
  process.env.GRPC_NOTIFICATION_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default notificationClient;
