// returns service — item-level return-request workflow for the Returns module.
import { returnsRepository } from './returns.repository';
import { refundsService } from '../refunds/refunds.service';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';
import { logger } from '../../utils/logger';
import { Order, type IReturn } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateReturnInput } from './returns.validation';

const baseService = createCrudService<IReturn>(returnsRepository, {
  resourceName: 'Return request',
});

export const returnsService = {
  // Customer-initiated: request a return on one of their own delivered orders.
  async request(userId: string, input: CreateReturnInput): Promise<IReturn> {
    const order = await Order.findById(input.orderId);
    if (!order) {
      throw new AppError('Order not found', 404, 'NOT_FOUND');
    }
    if (String(order.user) !== userId) {
      throw new AppError('You do not have permission to return this order', 403, 'FORBIDDEN');
    }
    if (order.status !== 'delivered') {
      throw new AppError('Only delivered orders are eligible for a return', 400, 'ORDER_NOT_ELIGIBLE');
    }

    const existing = await returnsRepository.findMineByOrder(userId, input.orderId);
    if (existing) {
      throw new AppError('A return request already exists for this order', 409, 'RETURN_ALREADY_EXISTS');
    }

    return returnsRepository.create({
      order: input.orderId as never,
      user: userId as never,
      reason: input.reason,
      status: 'requested',
    });
  },

  async myReturns(userId: string, query: PaginationQuery) {
    const { items, total } = await returnsRepository.listForUser(userId, {
      page: query.page,
      limit: query.limit,
    });
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  adminList: baseService.list,

  // Uses the populated lookup (order/customer resolved) since this is a
  // read-only admin view — never mutated/re-saved, unlike decide()'s doc.
  async getById(id: string): Promise<IReturn> {
    const item = await returnsRepository.findByIdDetailed(id);
    if (!item) throw new AppError('Return request not found', 404, 'NOT_FOUND');
    return item;
  },

  // Admin decision on a pending return request. Rejecting is a plain status
  // flip; approving additionally triggers the refund flow. A refund/provider
  // failure is logged and reflected on the Refund record itself (see
  // refunds.service.ts) rather than being allowed to fail this request —
  // the Return simply stays 'approved' (not 'completed') until resolved.
  async decide(id: string, decision: 'approved' | 'rejected', actorId?: string): Promise<IReturn> {
    const returnDoc = await returnsRepository.findById(id);
    if (!returnDoc) {
      throw new AppError('Return request not found', 404, 'NOT_FOUND');
    }
    if (returnDoc.status !== 'requested') {
      throw new AppError('This return request has already been decided', 400, 'ALREADY_DECIDED');
    }

    if (decision === 'rejected') {
      returnDoc.status = 'rejected';
      await returnDoc.save();
      logger.info(`Return ${id} rejected by ${actorId ?? 'unknown actor'}`);
      return returnDoc;
    }

    returnDoc.status = 'approved';
    await returnDoc.save();
    logger.info(`Return ${id} approved by ${actorId ?? 'unknown actor'}`);

    try {
      const refund = await refundsService.processForReturn(returnDoc);
      if (refund.status === 'processed') {
        returnDoc.status = 'completed';
        await returnDoc.save();
      }
    } catch (error) {
      // A hard failure here (e.g. no payment record exists at all for the
      // order) must never crash the approval request — the return stays
      // 'approved' so an admin can see it needs manual refund follow-up.
      logger.error(`Refund processing threw for return ${id}: ${(error as Error).message}`);
    }

    return returnDoc;
  },
};
