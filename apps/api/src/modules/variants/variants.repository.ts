// variants repository — Mongoose queries for the Product Variants module.
import { ProductVariant, type IProductVariant } from '../../models';

export const variantsRepository = {
  listByProduct(productId: string) {
    return ProductVariant.find({ product: productId }).sort('-createdAt');
  },
  findById(id: string) {
    return ProductVariant.findById(id);
  },
  create(data: Partial<IProductVariant>) {
    return ProductVariant.create(data);
  },
  updateById(id: string, data: Partial<IProductVariant>) {
    return ProductVariant.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },
  deleteById(id: string) {
    return ProductVariant.findByIdAndDelete(id);
  },
};
