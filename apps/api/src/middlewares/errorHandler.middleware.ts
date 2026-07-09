// Centralized error handler — last middleware in the chain. Formats every
// error into the standard { success, message, code, errors } envelope and
// never leaks stack traces or internal details in production.
import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const requestId = (req as Request & { id?: string }).id;

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(err.message, { requestId, stack: err.stack });
    }
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
    return;
  }

  if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const field = Object.keys(keyValue)[0] ?? 'field';
    res.status(409).json({
      success: false,
      message: `${field} is already in use`,
      code: 'DUPLICATE_KEY',
      errors: [{ field, message: `${field} already exists` }],
    });
    return;
  }

  const error = err instanceof Error ? err : new Error('Unknown error');
  logger.error(error.message, { requestId, stack: error.stack });

  res.status(500).json({
    success: false,
    message: env.isProduction ? 'Internal server error' : error.message,
    code: 'INTERNAL_ERROR',
    errors: [],
  });
}
