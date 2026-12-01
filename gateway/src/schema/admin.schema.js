import { z } from 'zod';

export const doctorApplicationIdSchema = z.object({
  applicationId: z.coerce.number().int().positive(),
  action: z.enum(['APPROVED', 'REJECTED'], {
    message: 'Action must be APPROVED or REJECTED',
  }),
});
