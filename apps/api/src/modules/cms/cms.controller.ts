// cms controller — generic CRUD controller wired to cms.service.ts.
import { createCrudController } from '../../utils/crud.controller';
import { cmsService } from './cms.service';
import type { ICmsPage } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateCmsPageInput, UpdateCmsPageInput } from './cms.validation';

export const cmsController = createCrudController<ICmsPage, PaginationQuery, CreateCmsPageInput, UpdateCmsPageInput>(
  cmsService,
  'Page',
);
