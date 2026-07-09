// audit-logs controller — parses req/res, delegates to audit-logs.service.ts (admin viewer only).
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { auditLogsService } from './audit-logs.service';
import type { AuditLogQuery } from './audit-logs.validation';

export const auditLogsController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await auditLogsService.list(req.query as unknown as AuditLogQuery);
    sendSuccess(res, items, 'Audit logs retrieved.', 200, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const item = await auditLogsService.getById(req.params.id);
    sendSuccess(res, item, 'Audit log entry retrieved.');
  }),
};
