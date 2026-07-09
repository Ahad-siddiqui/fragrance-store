// Generic service factory built on top of crud.repository.ts. Handles the
// list/get/create/update/remove pattern and 404s; module-specific services
// pass `beforeCreate`/`beforeUpdate`/`extraFilter` hooks for the bits that
// actually differ (slug generation, uniqueness checks, scoping by role, etc.).
import { AppError } from './appError';
import type { CrudRepository } from './crud.repository';
import type { PaginationQuery } from './commonValidation';

interface CrudServiceOptions<T> {
  resourceName: string;
  extraFilter?: (query: PaginationQuery) => Record<string, unknown>;
  beforeCreate?: (data: Partial<T>, actorId?: string) => Promise<Partial<T>> | Partial<T>;
  beforeUpdate?: (id: string, data: Partial<T>, actorId?: string) => Promise<Partial<T>> | Partial<T>;
  afterCreate?: (item: T) => Promise<void> | void;
}

export function createCrudService<T>(repository: CrudRepository<T>, options: CrudServiceOptions<T>) {
  return {
    async list(query: PaginationQuery) {
      const filter = options.extraFilter?.(query) ?? {};
      const { items, total } = await repository.list(
        { page: query.page, limit: query.limit, search: query.search, sort: query.sort },
        filter,
      );
      return { items, meta: { page: query.page, limit: query.limit, total } };
    },

    async getById(id: string) {
      const item = await repository.findById(id);
      if (!item) throw new AppError(`${options.resourceName} not found`, 404, 'NOT_FOUND');
      return item;
    },

    async create(data: Partial<T>, actorId?: string) {
      const prepared = (await options.beforeCreate?.(data, actorId)) ?? data;
      const item = await repository.create(prepared);
      await options.afterCreate?.(item);
      return item;
    },

    async update(id: string, data: Partial<T>, actorId?: string) {
      const prepared = (await options.beforeUpdate?.(id, data, actorId)) ?? data;
      const item = await repository.updateById(id, prepared);
      if (!item) throw new AppError(`${options.resourceName} not found`, 404, 'NOT_FOUND');
      return item;
    },

    async remove(id: string) {
      const item = await repository.deleteById(id);
      if (!item) throw new AppError(`${options.resourceName} not found`, 404, 'NOT_FOUND');
    },
  };
}
