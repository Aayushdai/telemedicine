import { z } from 'zod';

export const appointmentCreateSchema = z
  .object({
    doctor_id: z.coerce.number().int().positive(),
    appointment_time: z.string().min(1),
  })
  .passthrough();
