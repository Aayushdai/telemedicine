import paymentClient from '../grpc/clients/payment.client.js';

const callPaymentService = (method, request) =>
  new Promise((resolve, reject) => {
    paymentClient[method](request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

export const verifyPaymentService = async (pidx) => {
  const response = await callPaymentService('verifyPayment', pidx);
  return JSON.parse(response.data);
};

export const getPaymentHistory = async (userId, role, filters) => {
  const response = await callPaymentService('getPaymentHistory', {
    user_id: userId,
    role,
    status: filters.status || '',
    from_date: filters.from_date || '',
    to_date: filters.to_date || '',
    limit: filters.limit,
    offset: filters.offset,
  });

  return {
    payments: JSON.parse(response.data),
    pagination: JSON.parse(response.pagination),
  };
};
