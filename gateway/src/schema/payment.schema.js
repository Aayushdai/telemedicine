import { z } from 'zod';

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Date must be a valid calendar date');

export const paymentCallbackQuerySchema = z.object({
  pidx: z.string().trim().min(1),
});

export const paymentHistoryQuerySchema = z
  .object({
    status: z
      .enum([
        'ALL',
        'INITIATED',
        'PENDING',
        'COMPLETED',
        'FAILED',
        'CANCELLED',
        'EXPIRED',
        'REFUNDED',
      ])
      .optional(),
    from_date: dateOnly.optional(),
    to_date: dateOnly.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .refine((query) => !query.from_date || !query.to_date || query.from_date <= query.to_date, {
    message: 'from_date must not be after to_date',
    path: ['from_date'],
  });
