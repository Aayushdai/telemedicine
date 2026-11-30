import { errorResponse } from '../utils/apiResponse.js';

const validationMiddleware = (schema, source) => {
  return function (req, res, next) {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return errorResponse(
        res,
        400,
        result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      );
    }

    if (source === 'body') {
      req.body = result.data;
    } else if (source === 'query') {
      Object.defineProperty(req, 'query', {
        value: result.data,
        writable: true,
        configurable: true,
      });
    } else if (source === 'params') {
      req.params = result.data;
    }

    next();
  };
};

export default validationMiddleware;
