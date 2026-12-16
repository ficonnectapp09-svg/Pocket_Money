import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  let error = err;

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message);
    error = ApiError.badRequest('Validation failed', details);
  } else if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    error = ApiError.conflict(`Duplicate value for: ${fields.join(', ') || 'unique field'}`);
  } else if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  } else if (!(err instanceof ApiError)) {
    error = new ApiError(err.statusCode || 500, err.message || 'Internal server error', [], false);
  }

  if (error.statusCode >= 500) {
    logger.error(error.message, {
      path: req.originalUrl,
      method: req.method,
      stack: err.stack,
    });
  }

  return res.status(error.statusCode).json({
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors?.length ? error.errors : undefined,
  });
}
