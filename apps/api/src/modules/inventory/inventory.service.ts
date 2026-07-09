// inventory service — stock ledger business logic. Inventory rows are
// created automatically when a variant is created (see variants.service.ts);
// this module only reads stock levels and lets admins correct quantities.
import { inventoryRepository } from './inventory.repository';
import { AppError } from '../../utils/appError';
import type { InventoryListQuery } from './inventory.validation';

export const inventoryService = {
  async list(query: InventoryListQuery) {
    const { items, total } = await inventoryRepository.list({
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      lowStock: query.lowStock,
      threshold: query.threshold,
    });
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async adjust(id: string, quantity: number) {
    const item = await inventoryRepository.updateQuantity(id, quantity);
    if (!item) throw new AppError('Inventory record not found', 404, 'NOT_FOUND');
    return item;
  },

  countLowStock(threshold = 10) {
    return inventoryRepository.countLowStock(threshold);
  },
};
