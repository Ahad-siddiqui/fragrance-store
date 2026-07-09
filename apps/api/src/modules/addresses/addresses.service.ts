// addresses service — business logic for the Addresses module. Every
// operation is scoped to the requesting user; there is no cross-user access.
import { addressesRepository } from './addresses.repository';
import { AppError } from '../../utils/appError';
import type { CreateAddressInput, UpdateAddressInput } from './addresses.validation';

export const addressesService = {
  list(userId: string) {
    return addressesRepository.listByUser(userId);
  },

  async getById(id: string, userId: string) {
    const address = await addressesRepository.findByIdForUser(id, userId);
    if (!address) throw new AppError('Address not found', 404, 'NOT_FOUND');
    return address;
  },

  async create(userId: string, input: CreateAddressInput) {
    if (input.isDefault) {
      await addressesRepository.clearDefault(userId);
    }
    return addressesRepository.create({ ...input, user: userId } as never);
  },

  async update(id: string, userId: string, input: UpdateAddressInput) {
    const existing = await addressesRepository.findByIdForUser(id, userId);
    if (!existing) throw new AppError('Address not found', 404, 'NOT_FOUND');

    if (input.isDefault) {
      await addressesRepository.clearDefault(userId, id);
    }
    const updated = await addressesRepository.updateById(id, input);
    if (!updated) throw new AppError('Address not found', 404, 'NOT_FOUND');
    return updated;
  },

  async remove(id: string, userId: string) {
    const deleted = await addressesRepository.softDelete(id, userId);
    if (!deleted) throw new AppError('Address not found', 404, 'NOT_FOUND');
  },
};
