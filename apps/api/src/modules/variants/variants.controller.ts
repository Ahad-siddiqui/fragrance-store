// variants controller — parses req/res, delegates to variants.service.ts, no business logic here.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { variantsService } from './variants.service';

export const listVariants = asyncHandler(async (req: Request, res: Response) => {
  const variants = await variantsService.list(req.params.productId);
  sendSuccess(res, variants, 'Variants retrieved.');
});

export const createVariant = asyncHandler(async (req: Request, res: Response) => {
  const variant = await variantsService.create(req.params.productId, req.body);
  sendSuccess(res, variant, 'Variant created.', 201);
});

export const updateVariant = asyncHandler(async (req: Request, res: Response) => {
  const variant = await variantsService.update(req.params.id, req.body);
  sendSuccess(res, variant, 'Variant updated.');
});

export const removeVariant = asyncHandler(async (req: Request, res: Response) => {
  await variantsService.remove(req.params.id);
  sendSuccess(res, null, 'Variant deleted.');
});
