import { forwardError } from '../utils/forwardError.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { getPaymentHistory, verifyPaymentService } from '../services/payment.service.js';
import { AppError } from '../../../shared/utils/AppError.js';

export const getPaymentHistoryController = async (req, res, next) => {
  try {
    const result = await getPaymentHistory(Number(req.user.userId), req.user.role, req.query);
    return sucessResponse(
      res,
      200,
      'Payment history retrieved successfully',
      result.payments,
      result.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const khaltiCallbackController = async (req, res, next) => {
  try {
    const { pidx } = req.query;

    if (!pidx) {
      throw new AppError(400, 'Khalti payment reference is missing');
    }

    await verifyPaymentService({ pidx });

    return res.status(200).redirect('/api/v1/payments/ok');
  } catch (error) {
    return forwardError(error, next);
  }
};
