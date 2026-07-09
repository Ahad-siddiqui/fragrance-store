// cms repository — Mongoose queries for the CMS module.
import { CmsPage, type ICmsPage } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const cmsRepository = createCrudRepository<ICmsPage>(CmsPage, ['title', 'content']);
