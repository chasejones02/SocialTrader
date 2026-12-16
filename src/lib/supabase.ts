import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { parseEnv } from './env';

let client: SupabaseClient | undefined;

/**
 * Lazily creates the single shared Supabase client.
 * Only `src/features/<name>/api.ts` files may call this (enforced by ESLint).
 */
export function getSupabase(): SupabaseClient {
  if (!client) {
    const env = parseEnv(import.meta.env);
    client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY);
  }
  return client;
}

/** Test-only: drop the cached client so env changes take effect. */
export function resetSupabaseForTests(): void {
  client = undefined;
}
