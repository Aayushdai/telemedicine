import grpc from '@grpc/grpc-js';
import paymentProto from '../proto/payment.proto.js';

const paymentClient = new paymentProto.PaymentService(
  process.env.GRPC_PAYMENT_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default paymentClient;
