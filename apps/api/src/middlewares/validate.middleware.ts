// Validates a request segment (body/query/params) against a Zod schema
// before the controller runs. Frontend validation is never trusted alone.
// On success, req[source] is replaced with the parsed (and coerced/trimmed)
// data so controllers always work with clean input.
import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/appError';

type Source = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      next(new AppError('Validation failed', 422, 'VALIDATION_ERROR', errors));
      return;
    }

    req[source] = result.data;
    next();
  };
}
