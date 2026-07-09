// users repository — Mongoose queries for the Users module. Services never
// import models directly.
import { User, type IUser } from '../../models';
import type { ListUsersQuery } from './users.validation';

export const usersRepository = {
  async list(query: ListUsersQuery) {
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.status) filter.status = query.status;
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
      User.countDocuments(filter),
    ]);

    return { items, total };
  },

  findById(id: string) {
    return User.findById(id);
  },

  findByEmail(email: string) {
    return User.findOne({ email });
  },

  create(data: Partial<IUser>) {
    return User.create(data);
  },

  updateById(id: string, data: Partial<IUser>) {
    return User.findByIdAndUpdate(id, data, { new: true });
  },

  updateRole(id: string, role: string, updatedBy: string) {
    return User.findByIdAndUpdate(id, { role, updatedBy }, { new: true });
  },
};
