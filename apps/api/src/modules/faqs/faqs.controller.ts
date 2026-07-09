// faqs controller — generic CRUD controller wired to faqs.service.ts.
import { createCrudController } from '../../utils/crud.controller';
import { faqsService } from './faqs.service';
import type { IFaq } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateFaqInput, UpdateFaqInput } from './faqs.validation';

export const faqsController = createCrudController<IFaq, PaginationQuery, CreateFaqInput, UpdateFaqInput>(
  faqsService,
  'FAQ',
);
