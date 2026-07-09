// inventory repository — Mongoose queries for the Inventory module.
import { Inventory, type IInventory } from '../../models';
import type { FilterQuery } from 'mongoose';

interface ListParams {
  page: number;
  limit: number;
  sort?: string;
  lowStock?: boolean;
  threshold?: number;
}

export const inventoryRepository = {
  async list(params: ListParams, extraFilter: FilterQuery<IInventory> = {}) {
    const { page, limit, sort = '-updatedAt', lowStock, threshold = 10 } = params;
    const filter: FilterQuery<IInventory> = { ...extraFilter };
    if (lowStock) filter.quantity = { $lte: threshold };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Inventory.find(filter)
        .populate({ path: 'variant', populate: { path: 'product', select: 'name slug' } })
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Inventory.countDocuments(filter),
    ]);
    return { items, total };
  },

  findById(id: string) {
    return Inventory.findById(id);
  },

  updateQuantity(id: string, quantity: number) {
    return Inventory.findByIdAndUpdate(id, { quantity }, { new: true });
  },

  countLowStock(threshold = 10) {
    return Inventory.countDocuments({ quantity: { $lte: threshold } });
  },
};
