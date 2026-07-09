// products service — generic CRUD plus slug generation, brand/category
// existence checks, and a populated detail view that includes variants.
import { productsRepository } from './products.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import { Brand, Category, ProductVariant } from '../../models';
import type { IProduct } from '../../models';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await productsRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export const productsService = {
  ...createCrudService<IProduct>(productsRepository, {
    resourceName: 'Product',
    beforeCreate: async (data) => {
      if (!data.name) throw new AppError('Product name is required', 422, 'VALIDATION_ERROR');
      const [brand, category] = await Promise.all([
        Brand.findById(data.brand),
        Category.findById(data.category),
      ]);
      if (!brand) throw new AppError('Brand not found', 404, 'BRAND_NOT_FOUND');
      if (!category) throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
      return { ...data, slug: await uniqueSlug(data.name) };
    },
    beforeUpdate: async (id, data) => {
      if (!data.name) return data;
      return { ...data, slug: await uniqueSlug(data.name, id) };
    },
  }),

  async getById(id: string) {
    const product = await productsRepository.findByIdPopulated(id);
    if (!product) throw new AppError('Product not found', 404, 'NOT_FOUND');
    const variants = await ProductVariant.find({ product: id });
    return { ...product.toObject(), variants };
  },
};
