import { errorResponse } from '../utils/apiResponse.js';

const validationMiddleware = (schema) => {
  return function (req, res, next) {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return errorResponse(
        res,
        400,
        'Validation Failed',
        result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      );
    }

    req.body = result.data;
    next();
  };
};

export default validationMiddleware;
