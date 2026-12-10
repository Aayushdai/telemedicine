import './config/env.js';
import sequelize from '../../../shared/config/database.js';
import { expireStalePayments } from './services/payment.service.js';
import { startPaymentGrpcServer } from './grpc/server.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Payment Service database connected');
    startPaymentGrpcServer();

    await expireStalePayments();
    const expiryTimer = setInterval(() => {
      expireStalePayments().catch((error) => {
        console.error('Failed to expire payment holds:', error);
      });
    }, 10_000);

    expiryTimer.unref();
  } catch (error) {
    console.error('Failed to start Payment Service:', error);
    process.exit(1);
  }
};

startServer();
