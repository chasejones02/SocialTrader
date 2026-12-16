import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSupabase, resetSupabaseForTests } from './supabase';

afterEach(() => {
  vi.unstubAllEnvs();
  resetSupabaseForTests();
});

describe('getSupabase', () => {
  it('creates a single cached client when env is valid', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:54321');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-key');
    const first = getSupabase();
    expect(first.auth).toBeDefined();
    expect(getSupabase()).toBe(first);
  });

  it('throws when env is missing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    expect(() => getSupabase()).toThrow(/Invalid environment/);
  });
});
