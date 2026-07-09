// categories service — generic CRUD plus slug generation and a nested-tree
// view the admin UI uses to render the parent/child hierarchy.
import { categoriesRepository } from './categories.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import type { ICategory } from '../../models';

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  status: string;
  children: CategoryNode[];
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await categoriesRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

function buildTree(categories: ICategory[], parentId: string | null = null): CategoryNode[] {
  return categories
    .filter((c) => String(c.parent ?? null) === String(parentId))
    .map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      status: c.status,
      children: buildTree(categories, String(c._id)),
    }));
}

export const categoriesService = {
  ...createCrudService<ICategory>(categoriesRepository, {
    resourceName: 'Category',
    beforeCreate: async (data) => {
      if (!data.name) throw new AppError('Category name is required', 422, 'VALIDATION_ERROR');
      if (data.parent) {
        const parent = await categoriesRepository.findById(data.parent as unknown as string);
        if (!parent) throw new AppError('Parent category not found', 404, 'PARENT_NOT_FOUND');
      }
      return { ...data, slug: await uniqueSlug(data.name) };
    },
    beforeUpdate: async (id, data) => {
      if (data.parent === id) {
        throw new AppError('A category cannot be its own parent', 400, 'INVALID_PARENT');
      }
      if (!data.name) return data;
      return { ...data, slug: await uniqueSlug(data.name, id) };
    },
  }),

  async tree() {
    const categories = await categoriesRepository.findAllActive();
    return buildTree(categories as unknown as ICategory[]);
  },
};
