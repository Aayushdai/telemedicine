import paymentClient from '../grpc/clients/payment.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const verifyPaymentService = async (pidx) => {
  const response = await callGrpc(paymentClient, 'verifyPayment', pidx);
  return response.data;
};

export const getPaymentHistory = async (userId, role, filters) => {
  const response = await callGrpc(paymentClient, 'getPaymentHistory', {
    user_id: userId,
    role,
    status: filters.status || '',
    from_date: filters.from_date || '',
    to_date: filters.to_date || '',
    limit: filters.limit,
    offset: filters.offset,
  });

  return {
    payments: response.data ?? [],
    pagination: response.pagination,
  };
};
