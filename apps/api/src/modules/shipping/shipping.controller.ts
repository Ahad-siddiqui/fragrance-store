// shipping controller — parses req/res, delegates to shipping.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { createCrudController } from '../../utils/crud.controller';
import { zonesService, methodsService, quoteShippingCost } from './shipping.service';
import { findMethodsByZone } from './shipping.repository';
import type { IShippingZone, IShippingMethod } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type {
  CreateZoneInput,
  UpdateZoneInput,
  CreateMethodInput,
  UpdateMethodInput,
  ShippingQuoteQuery,
} from './shipping.validation';

export const zonesController = createCrudController<IShippingZone, PaginationQuery, CreateZoneInput, UpdateZoneInput>(
  zonesService,
  'Shipping zone',
);

export const methodsController = createCrudController<
  IShippingMethod,
  PaginationQuery,
  CreateMethodInput,
  UpdateMethodInput
>(methodsService, 'Shipping method');

export const listMethodsForZone = asyncHandler(async (req: Request, res: Response) => {
  const items = await findMethodsByZone(req.params.zoneId);
  sendSuccess(res, items, 'Shipping methods retrieved.');
});

export const quote = asyncHandler(async (req: Request, res: Response) => {
  const { region, subtotal } = req.query as unknown as ShippingQuoteQuery;
  const result = await quoteShippingCost(region, subtotal);
  sendSuccess(res, result, 'Shipping quote calculated.');
});
