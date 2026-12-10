import grpc from '@grpc/grpc-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProto } from '../../../../../shared/grpc/proto-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, '../../../../../shared/proto/payment.proto');
const paymentProto = loadProto(PROTO_PATH).Payment;
const paymentClient = new paymentProto.PaymentService(
  process.env.GRPC_PAYMENT_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const initiatePayment = (appointmentId, userId) =>
  new Promise((resolve, reject) => {
    paymentClient.initializePayment(
      { appointment_id: appointmentId, user_id: userId },
      (error, response) => {
        if (error) return reject(error);
        resolve(response);
      },
    );
  });
