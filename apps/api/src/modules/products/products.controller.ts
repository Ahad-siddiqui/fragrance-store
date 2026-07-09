// products controller — generic CRUD controller wired to products.service.ts.
import { createCrudController } from '../../utils/crud.controller';
import { productsService } from './products.service';
import type { IProduct } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateProductInput, UpdateProductInput } from './products.validation';

export const productsController = createCrudController<
  IProduct,
  PaginationQuery,
  CreateProductInput,
  UpdateProductInput
>(productsService, 'Product');
