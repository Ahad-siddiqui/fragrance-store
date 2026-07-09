// brands controller — generic CRUD controller wired to brands.service.ts.
import { createCrudController } from '../../utils/crud.controller';
import { brandsService } from './brands.service';
import type { IBrand } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateBrandInput, UpdateBrandInput } from './brands.validation';

export const brandsController = createCrudController<IBrand, PaginationQuery, CreateBrandInput, UpdateBrandInput>(
  brandsService,
  'Brand',
);
