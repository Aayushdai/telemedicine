import { z } from 'zod';

const patientProfileFields = {
  date_of_birth: z.string().nullable().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
};

export const patientProfileCreateSchema = z.object({
  user_id: z.number().int().positive(),
  ...patientProfileFields,
});

export const patientProfileIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const patientProfileUpdateSchema = z.object(patientProfileFields);

export const patientProfileListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
