// notifications service — in-app notification dispatch + read-state management.
import { AppError } from '../../utils/appError';
import { createCrudService } from '../../utils/crud.service';
import { Notification, User, type INotification } from '../../models';
import { notificationsRepository, notificationsCustomRepository } from './notifications.repository';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { SendNotificationInput } from './notifications.validation';

const baseCrudService = createCrudService<INotification>(notificationsRepository, {
  resourceName: 'Notification',
});

// Admin listing needs the recipient's name/email for display — the generic
// crud.repository.ts factory doesn't support populate, so the already
// resolved documents are populated in-place here after the fact.
export const notificationsCrudService = {
  ...baseCrudService,
  async list(query: PaginationQuery) {
    const result = await baseCrudService.list(query);
    await Notification.populate(result.items, { path: 'user', select: 'name email' });
    return result;
  },
};

export const notificationsService = {
  async send(input: SendNotificationInput) {
    const { type, message, target } = input;

    if (target === 'all') {
      const users = await User.find({ status: 'active' }).select('_id');
      if (!users.length) {
        throw new AppError('No active users to notify', 404, 'NOT_FOUND');
      }
      const userIds = users.map((user) => user._id.toString());
      return notificationsCustomRepository.insertForUsers(userIds, type, message);
    }

    let userId = input.userId;
    if (!userId && input.email) {
      const user = await User.findOne({ email: input.email });
      if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
      userId = user._id.toString();
    }
    if (!userId) {
      throw new AppError('userId or email is required', 422, 'VALIDATION_ERROR');
    }

    return notificationsCustomRepository.insertForUsers([userId], type, message);
  },

  async myNotifications(userId: string, query: { page: number; limit: number }) {
    const { items, total } = await notificationsCustomRepository.listForUser(userId, query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  unreadCount(userId: string) {
    return notificationsCustomRepository.countUnread(userId);
  },

  async markRead(id: string, userId: string) {
    const item = await notificationsCustomRepository.markRead(id, userId);
    if (!item) throw new AppError('Notification not found', 404, 'NOT_FOUND');
    return item;
  },

  markAllRead(userId: string) {
    return notificationsCustomRepository.markAllRead(userId);
  },
};
