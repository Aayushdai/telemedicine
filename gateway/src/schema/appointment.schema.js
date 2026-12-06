import { z } from 'zod';

export const appointmentCreateSchema = z
  .object({
    doctor_id: z.coerce.number().int().positive(),
    appointment_time: z.string().min(1),
  })
  .passthrough();

export const appointmentListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
