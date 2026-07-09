// newsletter validation — Zod schemas for the Newsletter module.
import { z } from 'zod';

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('A valid email is required'),
});

export type SubscribeInput = z.infer<typeof subscribeSchema>;
