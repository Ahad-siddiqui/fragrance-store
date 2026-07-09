// roles service — CRUD for custom roles, built on the generic crud.service.ts
// factory, plus a duplicate-name guard and the canonical permission list for
// the frontend to render checkboxes against. create/update additionally
// write an audit-log entry (role changes are high-value to audit) — this is
// purely additive logging and never affects the real CRUD outcome; logging
// failures are swallowed so they can never break the admin action.
import { rolesRepository } from './roles.repository';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';
import { AVAILABLE_PERMISSIONS } from '../../config/permissions';
import { logAudit } from '../../utils/auditLog';
import type { IRole } from '../../models';

const BUILT_IN_ROLES = ['super_admin', 'admin', 'manager', 'customer'];

const baseRolesService = createCrudService<IRole>(rolesRepository, {
  resourceName: 'Role',
  beforeCreate: async (data) => {
    if (!data.name) throw new AppError('Role name is required', 422, 'VALIDATION_ERROR');
    const existing = await rolesRepository.findOne({ name: data.name });
    if (existing) throw new AppError('A role with this name already exists', 409, 'ROLE_EXISTS');
    return data;
  },
  beforeUpdate: async (id, data) => {
    const current = await rolesRepository.findById(id);
    if (current && BUILT_IN_ROLES.includes(current.name) && data.name && data.name !== current.name) {
      throw new AppError('Built-in roles cannot be renamed', 400, 'BUILT_IN_ROLE');
    }
    return data;
  },
});

export const rolesService = {
  ...baseRolesService,

  async create(data: Partial<IRole>, actorId?: string) {
    const item = await baseRolesService.create(data, actorId);
    if (actorId) {
      try {
        await logAudit({
          actor: actorId,
          action: 'role.created',
          targetType: 'Role',
          targetId: String(item._id),
          after: item,
        });
      } catch {
        // Logging must never break the real admin action.
      }
    }
    return item;
  },

  async update(id: string, data: Partial<IRole>, actorId?: string) {
    let before: IRole | null = null;
    try {
      before = await rolesRepository.findById(id);
    } catch {
      before = null;
    }
    const item = await baseRolesService.update(id, data, actorId);
    if (actorId) {
      try {
        await logAudit({
          actor: actorId,
          action: 'role.updated',
          targetType: 'Role',
          targetId: id,
          before,
          after: item,
        });
      } catch {
        // Logging must never break the real admin action.
      }
    }
    return item;
  },

  listPermissions() {
    return AVAILABLE_PERMISSIONS;
  },
};
