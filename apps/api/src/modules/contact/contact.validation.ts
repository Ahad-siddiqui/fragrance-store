// contact validation — Zod schemas for the Contact module.
import { z } from 'zod';

export const createContactMessageSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  email: z.string().trim().toLowerCase().email('A valid email is required'),
  subject: z.string().trim().min(1, 'Subject is required').max(200),
  message: z.string().trim().min(1, 'Message is required').max(5000),
});

export const updateContactMessageStatusSchema = z.object({
  status: z.enum(['new', 'read', 'responded']),
});

export type CreateContactMessageInput = z.infer<typeof createContactMessageSchema>;
export type UpdateContactMessageStatusInput = z.infer<typeof updateContactMessageStatusSchema>;
