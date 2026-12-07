import { z } from 'zod';

const userProfileFields = {
  date_of_birth: z.string().nullable().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
};

export const userProfileCreateSchema = z.object(userProfileFields);

export const userProfileUpdateSchema = z.object({
  first_name: z.string().trim().min(1).max(100).optional(),
  last_name: z.string().trim().min(1).max(100).optional(),
  phone_number: z.string().max(20).nullable().optional(),
  ...userProfileFields,
});

export const userIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const userListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const userStatusUpdateSchema = z.object({
  account_status: z.enum(['ACTIVE', 'SUSPENDED']),
});

export const accountDeletionRequestsQuerySchema = userListQuerySchema.extend({
  status: z.enum(['PENDING', 'REJECTED']).default('PENDING'),
});

export const accountDeletionRequestIdSchema = z.object({
  requestId: z.coerce.number().int().positive(),
});

export const reviewAccountDeletionSchema = z
  .object({
    decision: z.enum(['APPROVED', 'REJECTED']),
    rejection_reason: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, context) => {
    if (data.decision === 'REJECTED' && !data.rejection_reason) {
      context.addIssue({
        code: 'custom',
        path: ['rejection_reason'],
        message: 'A rejection reason is required',
      });
    }
  });
