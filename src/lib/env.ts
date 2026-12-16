import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type AppEnv = z.infer<typeof envSchema>;

/** Validates the client environment. Throws a readable error naming the missing keys. */
export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const keys = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))];
    throw new Error(
      `Invalid environment: ${keys.join(', ')}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return result.data;
}

export const DATA_SOURCES = ['mock', 'supabase'] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

/**
 * Which backend feeds not-yet-populated features (currently discovery).
 * Optional VITE_DATA_SOURCE wins; otherwise dev builds use labelled mock data and
 * production builds always use Supabase.
 */
export function resolveDataSource(raw: Record<string, unknown>, isDev: boolean): DataSource {
  const value = raw.VITE_DATA_SOURCE;
  if (value === undefined || value === '') return isDev ? 'mock' : 'supabase';
  if (value === 'mock' || value === 'supabase') return value;
  throw new Error(`Invalid VITE_DATA_SOURCE "${String(value)}". Use "mock" or "supabase".`);
}
