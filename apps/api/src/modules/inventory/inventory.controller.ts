// inventory controller — parses req/res, delegates to inventory.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { inventoryService } from './inventory.service';
import type { InventoryListQuery } from './inventory.validation';

export const listInventory = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await inventoryService.list(req.query as unknown as InventoryListQuery);
  sendSuccess(res, items, 'Inventory retrieved.', 200, meta);
});

export const adjustInventory = asyncHandler(async (req: Request, res: Response) => {
  const item = await inventoryService.adjust(req.params.id, req.body.quantity);
  sendSuccess(res, item, 'Stock updated.');
});
