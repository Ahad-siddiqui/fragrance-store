// subcategories service — generic CRUD plus slug generation/uniqueness and
// parent-category existence validation.
import { Category } from '../../models';
import { subcategoriesRepository, findByCategory } from './subcategories.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import type { ISubcategory } from '../../models';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await subcategoriesRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export const subcategoriesService = {
  ...createCrudService<ISubcategory>(subcategoriesRepository, {
    resourceName: 'Subcategory',
    beforeCreate: async (data) => {
      if (!data.name) throw new AppError('Subcategory name is required', 422, 'VALIDATION_ERROR');
      if (!data.category) throw new AppError('Parent category is required', 422, 'VALIDATION_ERROR');
      const parent = await Category.findById(data.category as unknown as string);
      if (!parent) throw new AppError('Parent category not found', 404, 'PARENT_NOT_FOUND');
      return { ...data, slug: await uniqueSlug(data.name) };
    },
    beforeUpdate: async (id, data) => {
      if (data.category) {
        const parent = await Category.findById(data.category as unknown as string);
        if (!parent) throw new AppError('Parent category not found', 404, 'PARENT_NOT_FOUND');
      }
      if (!data.name) return data;
      return { ...data, slug: await uniqueSlug(data.name, id) };
    },
  }),

  listForCategory(categoryId: string) {
    return findByCategory(categoryId);
  },
};
