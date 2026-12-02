import { z } from 'zod';

export const doctorApplicationIdSchema = z.object({
  applicationId: z.coerce.number().int().positive(),
});

export const doctorApplicationBodySchema = z.object({
  kyc_status: z.enum(['APPROVED', 'REJECTED'], {
    message: 'Action must be APPROVED or REJECTED',
  }),
  rejection_reason: z.string().default(''),
});
