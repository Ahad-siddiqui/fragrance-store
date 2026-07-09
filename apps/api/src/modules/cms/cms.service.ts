// cms service — static page content management, generic CRUD plus slug
// generation/uniqueness from the page title.
import { cmsRepository } from './cms.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import type { ICmsPage } from '../../models';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await cmsRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export const cmsService = createCrudService<ICmsPage>(cmsRepository, {
  resourceName: 'Page',
  beforeCreate: async (data) => {
    if (!data.title) throw new AppError('Page title is required', 422, 'VALIDATION_ERROR');
    return { ...data, slug: await uniqueSlug(data.title) };
  },
  beforeUpdate: async (id, data) => {
    if (!data.title) return data;
    return { ...data, slug: await uniqueSlug(data.title, id) };
  },
});
