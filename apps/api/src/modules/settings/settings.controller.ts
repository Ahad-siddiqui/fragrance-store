// settings controller — parses req/res, delegates to settings.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { settingsService } from './settings.service';

export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await settingsService.get();
  sendSuccess(res, settings, 'Settings retrieved.');
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await settingsService.update(req.body);
  sendSuccess(res, settings, 'Settings updated.');
});
