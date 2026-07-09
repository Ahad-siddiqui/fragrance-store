// tax controller — parses req/res, delegates to tax.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { createCrudController } from '../../utils/crud.controller';
import { taxRulesService, quoteTax } from './tax.service';
import type { ITaxRule } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateTaxRuleInput, UpdateTaxRuleInput, TaxQuoteQuery } from './tax.validation';

export const taxRulesController = createCrudController<ITaxRule, PaginationQuery, CreateTaxRuleInput, UpdateTaxRuleInput>(
  taxRulesService,
  'Tax rule',
);

export const quote = asyncHandler(async (req: Request, res: Response) => {
  const { region, subtotal, category } = req.query as unknown as TaxQuoteQuery;
  const result = await quoteTax(region, subtotal, category);
  sendSuccess(res, result, 'Tax quote calculated.');
});
