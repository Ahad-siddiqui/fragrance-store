// subcategories controller — generic CRUD controller plus a
// by-category listing endpoint for storefront filter sidebars.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { createCrudController } from '../../utils/crud.controller';
import { subcategoriesService } from './subcategories.service';
import type { ISubcategory } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateSubcategoryInput, UpdateSubcategoryInput } from './subcategories.validation';

export const subcategoriesController = createCrudController<
  ISubcategory,
  PaginationQuery,
  CreateSubcategoryInput,
  UpdateSubcategoryInput
>(subcategoriesService, 'Subcategory');

export const listByCategory = asyncHandler(async (req: Request, res: Response) => {
  const items = await subcategoriesService.listForCategory(req.params.categoryId);
  sendSuccess(res, items, 'Subcategories retrieved.');
});
