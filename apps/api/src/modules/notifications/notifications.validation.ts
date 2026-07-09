// notifications validation — Zod schemas for the Notifications module.
import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const sendNotificationSchema = z
  .object({
    type: z.string().trim().min(1, 'Type is required').max(50),
    message: z.string().trim().min(1, 'Message is required').max(1000),
    target: z.enum(['all', 'user']),
    userId: objectIdSchema.optional(),
    email: z.string().trim().email('Invalid email').optional(),
  })
  .refine(
    (data) => data.target !== 'user' || Boolean(data.userId) || Boolean(data.email),
    {
      message: 'userId or email is required when target is "user"',
      path: ['userId'],
    },
  );

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;

export const myNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type MyNotificationsQuery = z.infer<typeof myNotificationsQuerySchema>;
