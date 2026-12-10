import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import {
  getPaymentHistory,
  initializePayment,
  verifyPayment,
} from '../../services/payment.service.js';

const respond = (callback, message, value) =>
  callback(null, {
    status: 200,
    message,
    data: JSON.stringify(value),
  });

export const initializePaymentHandler = async (call, callback) => {
  try {
    const payment = await initializePayment(call.request);
    return respond(callback, 'Payment initialized', payment);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const verifyPaymentHandler = async (call, callback) => {
  try {
    const payment = await verifyPayment(call.request.pidx);
    return respond(callback, 'Payment status verified', payment);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getPaymentHistoryHandler = async (call, callback) => {
  try {
    const result = await getPaymentHistory(call.request);
    return callback(null, {
      status: 200,
      message: 'Payment history retrieved',
      data: JSON.stringify(result.payments),
      pagination: JSON.stringify(result.pagination),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
