import { z } from 'zod';

export const createBookingSchema = z.object({
  event_id: z.number().min(1, 'Event ID must be a positive number'),
  quantity: z.number().min(1, 'Quantity must be a positive number'),

  payment: z
    .object({
      method: z.string().min(1, 'Payment method is required'),
    })
    .optional(),
});
