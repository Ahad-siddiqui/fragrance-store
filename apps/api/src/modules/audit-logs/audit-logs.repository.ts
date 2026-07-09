// audit-logs repository — hand-written (not the generic crud.repository.ts
// factory) since listing needs actor/action/targetType filtering plus a
// populate of the actor's name/email, which the generic factory doesn't
// support.
import type { FilterQuery } from 'mongoose';
import { AuditLog, type IAuditLog } from '../../models';
import type { AuditLogQuery } from './audit-logs.validation';

export const auditLogsRepository = {
  async list(query: AuditLogQuery) {
    const filter: FilterQuery<IAuditLog> = {};
    if (query.actor) filter.actor = query.actor;
    if (query.action) filter.action = query.action;
    if (query.targetType) filter.targetType = query.targetType;

    const sort = query.sort ?? '-createdAt';
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      AuditLog.find(filter).populate('actor', 'name email').sort(sort).skip(skip).limit(query.limit),
      AuditLog.countDocuments(filter),
    ]);

    return { items, total };
  },

  findById(id: string) {
    return AuditLog.findById(id).populate('actor', 'name email');
  },
};
