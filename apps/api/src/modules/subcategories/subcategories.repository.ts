// subcategories repository — Mongoose queries for the Subcategories module.
import { Subcategory, type ISubcategory } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const subcategoriesRepository = createCrudRepository<ISubcategory>(Subcategory, ['name']);

export function findByCategory(categoryId: string) {
  return Subcategory.find({ category: categoryId, status: 'active' }).sort('name').lean();
}

export function findOneByFilter(filter: Record<string, unknown>) {
  return Subcategory.findOne(filter);
}
