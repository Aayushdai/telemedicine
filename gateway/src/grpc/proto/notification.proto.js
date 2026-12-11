import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../../../shared/proto/notification.proto');

const notificationProto = loadProto(PROTO_PATH);
// console.log('Notification Proto:', Object.keys(notificationProto));
// console.log('Notification Namespace:', Object.keys(notificationProto.Notification));
// console.log('Service:', notificationProto.Notification.NotificationService);

export default notificationProto.Notification;
