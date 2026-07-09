// blog controller — generic CRUD controller wired to blog.service.ts.
import { createCrudController } from '../../utils/crud.controller';
import { blogService } from './blog.service';
import type { IBlogPost } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateBlogPostInput, UpdateBlogPostInput } from './blog.validation';

export const blogController = createCrudController<
  IBlogPost,
  PaginationQuery,
  CreateBlogPostInput,
  UpdateBlogPostInput
>(blogService, 'Blog post');
