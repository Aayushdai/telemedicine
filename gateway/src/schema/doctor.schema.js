import { z } from 'zod';

export const doctorRoleSchema = z.object({
  user_id: z.number().int().positive().optional(),
  specialization_id: z.number().int('Id must be integer').positive('Id must be positive'),
  license_number: z
    .string()
    .trim()
    .min(1, 'license number is required')
    .max(30, 'invalid license number'),
  qualification: z.string().trim().min(1, 'Qualification/Degree REquired'),
  experience_years: z
    .number()
    .int('Experience must be an integer')
    .min(0, 'Experience cannot be negative'),
  graduated_from: z
    .string()
    .trim()
    .min(1, 'Graduated from cannot be empty')
    .max(255, 'Graduated from cannot exceed 255 characters'),
  bio: z.string().trim().min(1, 'Bio cannot be empty').nullable().optional(),
});

export const doctorApplicationHistorySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const doctorApplicationListQuerySchema = doctorApplicationHistorySchema.extend({
  kyc_status: z.enum(['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).default('ALL'),
});

export const doctorApplicationCancelSchema = z.object({
  applicationId: z.coerce.number().int().positive(),
});

export const doctorApplicationIdSchema = z.object({
  applicationId: z.coerce.number().int().positive(),
});

export const doctorApplicationBodySchema = z.object({
  kyc_status: z.enum(['APPROVED', 'REJECTED'], {
    message: 'Action must be APPROVED or REJECTED',
  }),
  rejection_reason: z.string().default(''),
});
