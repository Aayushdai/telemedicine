import { z } from 'zod';

export const chatAppointmentParamsSchema = z.object({
  appointmentId: z.coerce.number().int().positive(),
});

export const chatRoomParamsSchema = z.object({
  chatRoomId: z.coerce.number().int().positive(),
});

export const chatPaginationQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
