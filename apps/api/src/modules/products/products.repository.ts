// products repository — Mongoose queries for the Products module. Overrides
// the generic list() to populate brand/category for the admin table.
import { Product, type IProduct } from '../../models';
import { createCrudRepository, type ListParams } from '../../utils/crud.repository';
import type { FilterQuery } from 'mongoose';

const base = createCrudRepository<IProduct>(Product, ['name', 'description']);

export const productsRepository = {
  ...base,
  async list(params: ListParams, extraFilter: FilterQuery<IProduct> = {}) {
    const { page, limit, search, sort = '-createdAt' } = params;
    const filter: FilterQuery<IProduct> = { ...extraFilter };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('brand', 'name slug')
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);
    return { items, total };
  },
  findByIdPopulated(id: string) {
    return Product.findById(id).populate('brand', 'name slug').populate('category', 'name slug');
  },
};
