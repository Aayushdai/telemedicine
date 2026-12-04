import { z } from 'zod';

export const specializationIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const specializationListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const addSpecializationBodySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1),
});

export const updateSpecializationBodySchema = z.object({
  description: z.string().trim().min(1),
});
