// analytics controller — parses req/res, delegates to analytics.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { analyticsService } from './analytics.service';
import type { DateRangeQuery } from './analytics.validation';

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.dashboard();
  sendSuccess(res, data, 'Dashboard data retrieved.');
});

export const getSalesReport = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.salesReport(req.query as unknown as DateRangeQuery);
  sendSuccess(res, data, 'Sales report retrieved.');
});

export const getInventoryReport = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.inventoryReport();
  sendSuccess(res, data, 'Inventory report retrieved.');
});
