// Standard success response envelope builder, mirrored by AppError for failures.
import type { Response } from 'express';

interface Meta {
  page: number;
  limit: number;
  total: number;
}

export function sendSuccess(res: Response, data: unknown, message = 'Success', status = 200, meta?: Meta) {
  return res.status(status).json({ success: true, message, data, ...(meta ? { meta } : {}) });
}
