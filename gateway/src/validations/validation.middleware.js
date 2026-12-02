import { errorResponse } from '../utils/apiResponse.js';

const validationMiddleware = (schemas) => {
  return function (req, res, next) {
    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source]);

      if (!result.success) {
        return errorResponse(
          res,
          400,
          result.error.issues.map((issue) => ({
            field: `${source}.${issue.path.join('.')}`,
            message: issue.message,
          })),
        );
      }

      if (source === 'query') {
        Object.defineProperty(req, 'query', {
          value: result.data,
          writable: true,
          configurable: true,
        });
      } else {
        req[source] = result.data;
      }
    }

    next();
  };
};

export default validationMiddleware;
