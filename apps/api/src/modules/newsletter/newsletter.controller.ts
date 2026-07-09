// newsletter controller — parses req/res, delegates to newsletter.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { newsletterService } from './newsletter.service';

export const subscribe = asyncHandler(async (req: Request, res: Response) => {
  await newsletterService.subscribe(req.body.email);
  sendSuccess(res, null, "You're subscribed.", 201);
});
