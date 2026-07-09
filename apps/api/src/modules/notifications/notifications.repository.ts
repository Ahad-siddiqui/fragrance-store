// notifications repository — Mongoose queries for the Notifications module.
import { Notification, type INotification } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const notificationsRepository = createCrudRepository<INotification>(Notification, ['type', 'message']);

export const notificationsCustomRepository = {
  async listForUser(userId: string, { page, limit }: { page: number; limit: number }) {
    const filter = { user: userId };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Notification.find(filter).sort('-createdAt').skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ]);
    return { items, total };
  },

  countUnread(userId: string) {
    return Notification.countDocuments({ user: userId, isRead: false });
  },

  markRead(id: string, userId: string) {
    return Notification.findOneAndUpdate({ _id: id, user: userId }, { isRead: true }, { new: true });
  },

  markAllRead(userId: string) {
    return Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
  },

  insertForUsers(userIds: string[], type: string, message: string) {
    const docs = userIds.map((userId) => ({ user: userId, type, message }));
    return Notification.insertMany(docs);
  },
};
