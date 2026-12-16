import { z } from 'zod';

export const credentialsSchema = z.object({
  // Trim/lowercase first, then validate, so pasted " Me@X.com " is accepted.
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
});

export type Credentials = z.infer<typeof credentialsSchema>;
