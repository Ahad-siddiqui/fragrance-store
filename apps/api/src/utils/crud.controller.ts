// Generic Express controller factory matching crud.service.ts's shape.
// Every admin resource route file wires this up in ~3 lines instead of
// hand-writing five near-identical handlers.
import type { Request, Response } from 'express';
import { asyncHandler } from './asyncHandler';
import { sendSuccess } from './apiResponse';

interface PaginatedResult<T> {
  items: T[];
  meta: { page: number; limit: number; total: number };
}

interface CrudServiceShape<T, TQuery, TCreate, TUpdate> {
  list: (query: TQuery) => Promise<PaginatedResult<T>>;
  getById: (id: string) => Promise<T>;
  create: (data: TCreate, actorId?: string) => Promise<T>;
  update: (id: string, data: TUpdate, actorId?: string) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

export function createCrudController<T, TQuery = Record<string, unknown>, TCreate = Partial<T>, TUpdate = Partial<T>>(
  service: CrudServiceShape<T, TQuery, TCreate, TUpdate>,
  resourceName: string,
) {
  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const { items, meta } = await service.list(req.query as TQuery);
      sendSuccess(res, items, `${resourceName} list retrieved.`, 200, meta);
    }),

    getById: asyncHandler(async (req: Request, res: Response) => {
      const item = await service.getById(req.params.id);
      sendSuccess(res, item, `${resourceName} retrieved.`);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const item = await service.create(req.body as TCreate, req.user?.id);
      sendSuccess(res, item, `${resourceName} created.`, 201);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const item = await service.update(req.params.id, req.body as TUpdate, req.user?.id);
      sendSuccess(res, item, `${resourceName} updated.`);
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      await service.remove(req.params.id);
      sendSuccess(res, null, `${resourceName} deleted.`);
    }),
  };
}
