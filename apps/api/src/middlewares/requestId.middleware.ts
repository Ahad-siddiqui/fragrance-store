// Attaches a unique request ID for log correlation across the request lifecycle.
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

export function requestId(req: Request, res: Response, next: NextFunction) {
  (req as Request & { id: string }).id = randomUUID();
  next();
}
