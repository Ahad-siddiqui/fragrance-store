// invoices controller — parses req/res, delegates to invoices.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/appError';
import { createCrudController } from '../../utils/crud.controller';
import { invoicesService } from './invoices.service';
import { renderInvoicePdf } from './invoice-pdf';
import { Order, type IInvoice } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';

const STAFF_ROLES = new Set(['super_admin', 'admin', 'manager']);

const genericController = createCrudController<IInvoice, PaginationQuery>(invoicesService, 'Invoice');

export const listAll = genericController.list;
export const getById = genericController.getById;

export const downloadForOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');

  const { orderId } = req.params;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');

  const isStaff = STAFF_ROLES.has(req.user.role);
  const isOwner = order.user.toString() === req.user.id;
  if (!isStaff && !isOwner) {
    throw new AppError('You do not have permission to view this invoice', 403, 'FORBIDDEN');
  }

  await invoicesService.getOrCreateForOrder(orderId);
  const viewModel = await invoicesService.buildPdfViewModel(orderId);
  const doc = renderInvoicePdf(viewModel);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${viewModel.invoiceNumber}.pdf"`);

  doc.pipe(res);
  doc.end();
});

export const invoicesController = { listAll, getById, downloadForOrder };
