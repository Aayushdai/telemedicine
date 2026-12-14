import { z } from 'zod';

export const doctorPackageBodySchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1),
  consultation_type: z.enum(['VIDEO', 'AUDIO', 'CHAT']),
  duration_minutes: z.number().int().positive(),
  consultation_fee: z
    .number()
    .min(500, 'Consultation fee must be at least 500')
    .max(10000.0, 'Consultation fee must not exceed 10000.00'),
});

export const doctorPackageListQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const adminDoctorPackageListQuerySchema = doctorPackageListQuerySchema.extend({
  status: z.enum(['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'INACTIVE']).default('ALL'),
});

export const doctorPackageReviewParamsSchema = z.object({
  packageId: z.coerce.number().int().positive(),
});

export const packageReviewIdParamsSchema = z.object({
  reviewId: z.coerce.number().int().positive(),
});

export const createPackageReviewBodySchema = z.object({
  appointment_id: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(1).max(5000),
});

export const updatePackageReviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(1).max(5000),
});

export const doctorPackageReviewBodySchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED']),
    rejection_reason: z.string().trim().max(5000).optional(),
  })
  .superRefine((value, context) => {
    if (value.status === 'REJECTED' && !value.rejection_reason) {
      context.addIssue({
        code: 'custom',
        path: ['rejection_reason'],
        message: 'A rejection reason is required when rejecting a package',
      });
    }
  });
