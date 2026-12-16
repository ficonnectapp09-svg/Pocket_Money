import { ApiError } from '../utils/ApiError.js';

export function validateRequest(schema, property = 'body') {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message.replace(/"/g, ''));
      return next(ApiError.badRequest('Validation error', details));
    }

    req[property] = value;
    return next();
  };
}
