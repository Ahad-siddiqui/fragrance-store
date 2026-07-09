// orders service — read/list orders and enforce valid status transitions.
// Status can only move forward (or to cancelled from an early state) —
// this is the state machine the admin "update status" action must respect.
import { ordersRepository } from './orders.repository';
import { AppError } from '../../utils/appError';
import { earnForOrder } from '../loyalty/loyalty.service';
import { logger } from '../../utils/logger';
import type { OrdersListQuery } from './orders.validation';

const VALID_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const ordersService = {
  async list(query: OrdersListQuery) {
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    const { items, total } = await ordersRepository.list(
      { page: query.page, limit: query.limit, search: query.search, sort: query.sort },
      filter,
    );
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async getById(id: string) {
    const order = await ordersRepository.findByIdPopulated(id);
    if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');
    return order;
  },

  async listMine(userId: string, query: { page: number; limit: number }) {
    const { items, total } = await ordersRepository.listByUser(userId, query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async getMineById(id: string, userId: string) {
    const order = await ordersRepository.findByIdForUser(id, userId);
    if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');
    return order;
  },

  async updateStatus(id: string, status: string) {
    const current = await ordersRepository.findByIdPopulated(id);
    if (!current) throw new AppError('Order not found', 404, 'NOT_FOUND');

    if (current.status !== status) {
      const allowed = VALID_TRANSITIONS[current.status] ?? [];
      if (!allowed.includes(status)) {
        throw new AppError(
          `Cannot move an order from "${current.status}" to "${status}"`,
          400,
          'INVALID_TRANSITION',
        );
      }
    }

    const updated = await ordersRepository.updateStatus(id, status);

    // Award loyalty points the moment an order reaches 'delivered'.
    // earnForOrder() is idempotent (checks for an existing 'earned'
    // transaction first), so this is safe even if status is ever re-synced.
    // Never let a loyalty-accrual failure block the actual status update.
    if (status === 'delivered' && updated) {
      earnForOrder({ _id: updated._id, user: updated.user, total: updated.total }).catch((error) =>
        logger.error(`Failed to award loyalty points for order ${id}: ${(error as Error).message}`),
      );
    }

    return updated;
  },

  countByStatus() {
    return ordersRepository.countByStatus();
  },
};
