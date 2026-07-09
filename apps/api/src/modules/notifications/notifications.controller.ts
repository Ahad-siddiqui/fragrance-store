// notifications controller — parses req/res, delegates to notifications.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { createCrudController } from '../../utils/crud.controller';
import { notificationsCrudService, notificationsService } from './notifications.service';
import type { INotification } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { SendNotificationInput } from './notifications.validation';

const adminController = createCrudController<INotification, PaginationQuery>(notificationsCrudService, 'Notification');

// Admin — generic list/getById/remove come straight from the crud factory.
// "Create" is intentionally not exposed generically: sending a notification
// is a domain action (broadcast or targeted) handled by `send` below.
export const list = adminController.list;
export const getById = adminController.getById;
export const remove = adminController.remove;

export const send = asyncHandler(async (req: Request, res: Response) => {
  const items = await notificationsService.send(req.body as SendNotificationInput);
  sendSuccess(res, items, 'Notification sent.', 201);
});

// Customer-facing "my notifications".
export const getMine = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  const { items, meta } = await notificationsService.myNotifications(req.user.id, { page, limit });
  sendSuccess(res, items, 'Your notifications retrieved.', 200, meta);
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const count = await notificationsService.unreadCount(req.user.id);
  sendSuccess(res, { count }, 'Unread count retrieved.');
});

export const patchRead = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const item = await notificationsService.markRead(req.params.id, req.user.id);
  sendSuccess(res, item, 'Notification marked as read.');
});

export const patchReadAll = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  await notificationsService.markAllRead(req.user.id);
  sendSuccess(res, null, 'All notifications marked as read.');
});
