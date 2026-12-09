import { z } from 'zod';

const getNepalToday = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

export const createAvailabilitySchema = z
  .object({
    doctor_package_id: z.coerce.number().int().positive(),

    available_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
      .refine((date) => {
        const parsedDate = new Date(`${date}T00:00:00.000Z`);

        return (
          !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date
        );
      }, 'Invalid calendar date')
      .refine(
        (date) => date > getNepalToday(),
        'Availability date must be tomorrow or a future date',
      ),

    start_time: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/,
        'Start time must be in HH:mm or HH:mm:ss format',
      ),

    end_time: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/,
        'End time must be in HH:mm or HH:mm:ss format',
      ),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'End time must be later than start time',
    path: ['end_time'],
  });

export const availabilityIdSchema = z.object({
  availabilityId: z.coerce.number().int().positive(),
});

export const getAvailabilityQuerySchema = z.object({
  doctor_package_id: z.coerce.number().int().positive(),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(31).default(1),
});
