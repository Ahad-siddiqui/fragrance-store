// users service — business logic for the Users module. Backs both the
// Customers screen (role=customer) and User Management screen (staff roles).
import { usersRepository } from './users.repository';
import { AppError } from '../../utils/appError';
import { sendMail } from '../../config/mailer';
import { welcomeEmailTemplate } from '../../emails/templates';
import { logAudit } from '../../utils/auditLog';
import type { ListUsersQuery, CreateUserInput, UpdateUserInput } from './users.validation';

interface SanitizableUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
}

function sanitize(user: SanitizableUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    isEmailVerified: user.isEmailVerified,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

export const usersService = {
  async list(query: ListUsersQuery) {
    const { items, total } = await usersRepository.list(query);
    return {
      items: items.map((item) => sanitize(item as unknown as SanitizableUser)),
      meta: { page: query.page, limit: query.limit, total },
    };
  },

  async getById(id: string) {
    const user = await usersRepository.findById(id);
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    return sanitize(user as unknown as SanitizableUser);
  },

  // Admin-created accounts (staff or manually-added customers) are
  // pre-verified since an administrator is vouching for the email address —
  // they skip the public signup verification flow entirely.
  async create(input: CreateUserInput) {
    const existing = await usersRepository.findByEmail(input.email);
    if (existing) throw new AppError('A user with this email already exists', 409, 'EMAIL_IN_USE');

    const user = await usersRepository.create({
      name: input.name,
      email: input.email,
      password: input.password,
      role: input.role,
      isEmailVerified: true,
      status: 'active',
    });

    await sendMail(user.email, 'Welcome to Maison', welcomeEmailTemplate(user.name));
    return sanitize(user as unknown as SanitizableUser);
  },

  async update(id: string, input: UpdateUserInput) {
    if (input.email) {
      const existing = await usersRepository.findByEmail(input.email);
      if (existing && String(existing._id) !== id) {
        throw new AppError('A user with this email already exists', 409, 'EMAIL_IN_USE');
      }
    }
    const user = await usersRepository.updateById(id, input);
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    return sanitize(user as unknown as SanitizableUser);
  },

  async updateRole(id: string, role: string, actingUserId: string) {
    if (id === actingUserId) {
      throw new AppError('You cannot change your own role', 400, 'CANNOT_MODIFY_SELF');
    }

    // Captured only for the audit trail — never allowed to affect the real
    // update below, even if this lookup fails for some reason.
    let previousRole: string | undefined;
    try {
      const existing = await usersRepository.findById(id);
      previousRole = existing?.role;
    } catch {
      previousRole = undefined;
    }

    const user = await usersRepository.updateRole(id, role, actingUserId);
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

    try {
      await logAudit({
        actor: actingUserId,
        action: 'user.role_changed',
        targetType: 'User',
        targetId: id,
        before: { role: previousRole },
        after: { role },
      });
    } catch {
      // Logging must never break the real admin action.
    }

    return sanitize(user as unknown as SanitizableUser);
  },
};
