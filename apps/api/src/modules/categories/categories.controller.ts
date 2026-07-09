// categories controller — generic CRUD controller plus a /tree endpoint.
import type { Request, Response } from 'express';
import { createCrudController } from '../../utils/crud.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { categoriesService } from './categories.service';
import type { ICategory } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.validation';

export const categoriesController = createCrudController<
  ICategory,
  PaginationQuery,
  CreateCategoryInput,
  UpdateCategoryInput
>(categoriesService, 'Category');

export const getCategoryTree = asyncHandler(async (_req: Request, res: Response) => {
  const tree = await categoriesService.tree();
  sendSuccess(res, tree, 'Category tree retrieved.');
});
