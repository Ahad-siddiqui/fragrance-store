// roles controller — thin wrapper over the generic CRUD controller plus a
// dedicated endpoint listing the permission catalog.
import type { Request, Response } from 'express';
import { createCrudController } from '../../utils/crud.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { rolesService } from './roles.service';
import type { IRole } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateRoleInput, UpdateRoleInput } from './roles.validation';

export const rolesController = createCrudController<IRole, PaginationQuery, CreateRoleInput, UpdateRoleInput>(
  rolesService,
  'Role',
);

export const listPermissions = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, rolesService.listPermissions(), 'Permissions retrieved.');
});
