import { z } from 'zod';

export const waitlistSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address').max(254)),
  cityLabel: z.string().trim().min(2, 'Enter your city').max(80, 'At most 80 characters'),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;
