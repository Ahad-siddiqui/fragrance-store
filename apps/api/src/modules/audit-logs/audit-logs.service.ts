// audit-logs service — read-only: list (paginated + filterable) and getById.
import { auditLogsRepository } from './audit-logs.repository';
import { AppError } from '../../utils/appError';
import type { AuditLogQuery } from './audit-logs.validation';

export const auditLogsService = {
  async list(query: AuditLogQuery) {
    const { items, total } = await auditLogsRepository.list(query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async getById(id: string) {
    const item = await auditLogsRepository.findById(id);
    if (!item) throw new AppError('Audit log entry not found', 404, 'NOT_FOUND');
    return item;
  },
};
