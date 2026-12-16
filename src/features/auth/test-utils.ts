import { vi } from 'vitest';

/** Minimal fake of the Supabase auth client used by auth tests. */
export function createAuthClientMock() {
  const unsubscribe = vi.fn();
  return {
    unsubscribe,
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn((_listener: (event: string, session: unknown) => void) => ({
        data: { subscription: { unsubscribe } },
      })),
    },
  };
}
