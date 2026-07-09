// variants service — business logic for the Product Variants module (SKU,
// price, stock per variant). Creating a variant seeds a zero-quantity
// Inventory row so it immediately shows up in the Inventory admin screen.
import { variantsRepository } from './variants.repository';
import { AppError } from '../../utils/appError';
import { Inventory } from '../../models';
import type { CreateVariantInput, UpdateVariantInput } from './variants.validation';

export const variantsService = {
  list(productId: string) {
    return variantsRepository.listByProduct(productId);
  },

  async create(productId: string, data: CreateVariantInput) {
    const variant = await variantsRepository.create({ ...data, product: productId } as never);
    await Inventory.create({ variant: variant.id, quantity: 0 });
    return variant;
  },

  async update(id: string, data: UpdateVariantInput) {
    const variant = await variantsRepository.updateById(id, data as never);
    if (!variant) throw new AppError('Variant not found', 404, 'NOT_FOUND');
    return variant;
  },

  async remove(id: string) {
    const variant = await variantsRepository.deleteById(id);
    if (!variant) throw new AppError('Variant not found', 404, 'NOT_FOUND');
    await Inventory.deleteMany({ variant: id });
  },
};
