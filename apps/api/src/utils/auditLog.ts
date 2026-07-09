// Fire-and-forget audit trail writer for privileged admin actions (role
// changes, user role/status changes, etc.). Call sites must supply the real
// actor id (the authenticated admin/super_admin performing the action) —
// this utility never throws, so a logging bug can never break the admin
// action that triggered it; failures are only surfaced via logger.error.
import { AuditLog } from '../models';
import { logger } from './logger';

export interface AuditLogEntry {
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  before?: unknown;
  after?: unknown;
}

export async function logAudit(entry: AuditLogEntry): Promise<void> {
  try {
    await AuditLog.create({
      actor: entry.actor,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      before: entry.before,
      after: entry.after,
    });
  } catch (error) {
    logger.error('Failed to write audit log entry', {
      error: error instanceof Error ? error.message : error,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
    });
  }
}
