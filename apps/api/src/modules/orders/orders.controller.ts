// orders controller — parses req/res, delegates to orders.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { ordersService } from './orders.service';
import type { OrdersListQuery } from './orders.validation';

export const listMyOrders = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const { items, meta } = await ordersService.listMine(req.user.id, { page, limit });
  sendSuccess(res, items, 'Your orders retrieved.', 200, meta);
});

export const getMyOrderById = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const order = await ordersService.getMineById(req.params.id, req.user.id);
  sendSuccess(res, order, 'Order retrieved.');
});

export const listOrders = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await ordersService.list(req.query as unknown as OrdersListQuery);
  sendSuccess(res, items, 'Orders retrieved.', 200, meta);
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.getById(req.params.id);
  sendSuccess(res, order, 'Order retrieved.');
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.updateStatus(req.params.id, req.body.status);
  sendSuccess(res, order, 'Order status updated.');
});
