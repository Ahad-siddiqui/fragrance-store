// addresses repository — Mongoose queries for the Addresses module, always
// scoped to a single owning user (never a global list).
import { Address, type IAddress } from '../../models';

export const addressesRepository = {
  listByUser(userId: string) {
    return Address.find({ user: userId, status: 'active' }).sort('-isDefault -createdAt');
  },

  findByIdForUser(id: string, userId: string) {
    return Address.findOne({ _id: id, user: userId, status: 'active' });
  },

  create(data: Partial<IAddress>) {
    return Address.create(data);
  },

  updateById(id: string, data: Partial<IAddress>) {
    return Address.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  clearDefault(userId: string, excludeId?: string) {
    return Address.updateMany(
      { user: userId, ...(excludeId ? { _id: { $ne: excludeId } } : {}) },
      { isDefault: false },
    );
  },

  softDelete(id: string, userId: string) {
    return Address.findOneAndUpdate({ _id: id, user: userId }, { status: 'archived' }, { new: true });
  },
};
