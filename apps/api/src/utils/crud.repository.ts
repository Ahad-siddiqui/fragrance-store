// Generic Mongoose CRUD repository factory. Every admin resource module
// (brands, categories, coupons, blog, cms, banners, roles, ...) wraps this
// for the common list/get/create/update/delete pattern instead of
// reimplementing pagination + search from scratch each time.
import type { Model, FilterQuery } from 'mongoose';

export interface ListParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
}

export interface ListResult<T> {
  items: T[];
  total: number;
}

export function createCrudRepository<T>(model: Model<T>, searchableFields: string[] = []) {
  return {
    async list(params: ListParams, extraFilter: FilterQuery<T> = {}): Promise<ListResult<T>> {
      const { page, limit, search, sort = '-createdAt' } = params;
      const filter: FilterQuery<T> = { ...extraFilter };

      if (search && searchableFields.length) {
        (filter as Record<string, unknown>).$or = searchableFields.map((field) => ({
          [field]: { $regex: search, $options: 'i' },
        }));
      }

      const skip = (page - 1) * limit;
      const [items, total] = await Promise.all([
        model.find(filter).sort(sort).skip(skip).limit(limit),
        model.countDocuments(filter),
      ]);

      return { items, total };
    },

    findById(id: string) {
      return model.findById(id);
    },

    findOne(filter: FilterQuery<T>) {
      return model.findOne(filter);
    },

    create(data: Partial<T>) {
      return model.create(data);
    },

    updateById(id: string, data: Partial<T>) {
      return model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    },

    deleteById(id: string) {
      return model.findByIdAndDelete(id);
    },

    countDocuments(filter: FilterQuery<T> = {}) {
      return model.countDocuments(filter);
    },
  };
}

export type CrudRepository<T> = ReturnType<typeof createCrudRepository<T>>;
