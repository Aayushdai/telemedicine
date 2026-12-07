import { z } from 'zod';

export const userIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const adminUsersListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const updateUserBodySchema = z.object({
  first_name: z.string().trim().min(1).max(100).optional(),
  last_name: z.string().trim().min(1).max(100).optional(),
  phone_number: z.string().max(20).optional(),
});

export const updateUserStatusBodySchema = z.object({
  account_status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']),
});
