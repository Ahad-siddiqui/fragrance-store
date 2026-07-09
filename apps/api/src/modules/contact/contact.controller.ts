// contact controller — parses req/res, delegates to contact.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { createCrudController } from '../../utils/crud.controller';
import { contactService, submitContactMessage } from './contact.service';
import type { IContactMessage } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateContactMessageInput, UpdateContactMessageStatusInput } from './contact.validation';

export const contactController = createCrudController<
  IContactMessage,
  PaginationQuery,
  CreateContactMessageInput,
  UpdateContactMessageStatusInput
>(contactService, 'Contact message');

export const submitMessage = asyncHandler(async (req: Request, res: Response) => {
  await submitContactMessage(req.body as CreateContactMessageInput);
  sendSuccess(res, null, "Thanks for reaching out — we'll get back to you shortly.", 201);
});
