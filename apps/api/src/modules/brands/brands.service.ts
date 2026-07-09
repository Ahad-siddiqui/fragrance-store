// brands service — business logic for the Brands module: generic CRUD from
// crud.service.ts plus slug generation/uniqueness on create and rename.
import { brandsRepository } from './brands.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import type { IBrand } from '../../models';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await brandsRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export const brandsService = createCrudService<IBrand>(brandsRepository, {
  resourceName: 'Brand',
  beforeCreate: async (data) => {
    if (!data.name) throw new AppError('Brand name is required', 422, 'VALIDATION_ERROR');
    return { ...data, slug: await uniqueSlug(data.name) };
  },
  beforeUpdate: async (id, data) => {
    if (!data.name) return data;
    return { ...data, slug: await uniqueSlug(data.name, id) };
  },
});
