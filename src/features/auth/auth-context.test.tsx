import type { Session } from '@supabase/supabase-js';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { toAuthState, useAuth } from './auth-context';

describe('toAuthState', () => {
  it('is authenticated with a session', () => {
    const session = { access_token: 't' } as Session;
    expect(toAuthState(session)).toEqual({ status: 'authenticated', session });
  });
  it('is anonymous without a session', () => {
    expect(toAuthState(null)).toEqual({ status: 'anonymous', session: null });
  });
});

describe('useAuth', () => {
  it('throws outside the provider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
  });
});
