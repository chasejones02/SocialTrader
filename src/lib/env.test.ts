import { describe, expect, it } from 'vitest';
import { parseEnv, resolveDataSource } from './env';

describe('parseEnv', () => {
  it('returns typed env when valid', () => {
    const env = parseEnv({
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'key',
    });
    expect(env.VITE_SUPABASE_URL).toBe('http://127.0.0.1:54321');
  });

  it('throws naming every missing or invalid key', () => {
    expect(() => parseEnv({ VITE_SUPABASE_URL: 'not-a-url' })).toThrow(
      /VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY/,
    );
  });
});

describe('resolveDataSource', () => {
  it('defaults to mock in dev and supabase in production', () => {
    expect(resolveDataSource({}, true)).toBe('mock');
    expect(resolveDataSource({ VITE_DATA_SOURCE: '' }, false)).toBe('supabase');
  });

  it('honours an explicit value', () => {
    expect(resolveDataSource({ VITE_DATA_SOURCE: 'supabase' }, true)).toBe('supabase');
    expect(resolveDataSource({ VITE_DATA_SOURCE: 'mock' }, false)).toBe('mock');
  });

  it('throws on an unknown value', () => {
    expect(() => resolveDataSource({ VITE_DATA_SOURCE: 'firebase' }, true)).toThrow(/VITE_DATA_SOURCE/);
  });
});
