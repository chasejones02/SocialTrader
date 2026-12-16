import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAuthClientMock } from './test-utils';

const mock = createAuthClientMock();
vi.mock('@/lib/supabase', () => ({ getSupabase: () => mock }));

const { getSession, onAuthChange, signIn, signOut, signUp, toFriendlyAuthError } = await import('./api');

const creds = { email: 'a@b.co', password: 'password123' };
const session = { access_token: 't', user: { id: 'u1' } };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('toFriendlyAuthError', () => {
  it('maps known messages', () => {
    expect(toFriendlyAuthError('Invalid login credentials')).toBe('Email or password is incorrect.');
  });
  it('passes unknown messages through', () => {
    expect(toFriendlyAuthError('Something odd')).toBe('Something odd');
  });
});

describe('signUp', () => {
  it('reports that email confirmation is needed when no session is returned', async () => {
    mock.auth.signUp.mockResolvedValue({ data: { session: null, user: { id: 'u1' } }, error: null });
    const result = await signUp(creds, 'http://localhost/onboarding');
    expect(result).toEqual({ ok: true, data: { needsEmailConfirmation: true } });
    expect(mock.auth.signUp).toHaveBeenCalledWith({
      ...creds,
      options: { emailRedirectTo: 'http://localhost/onboarding' },
    });
  });

  it('reports no confirmation needed when a session is returned', async () => {
    mock.auth.signUp.mockResolvedValue({ data: { session, user: { id: 'u1' } }, error: null });
    expect(await signUp(creds)).toEqual({ ok: true, data: { needsEmailConfirmation: false } });
    // No redirect supplied: no browser URL is assumed (platform-agnostic).
    expect(mock.auth.signUp).toHaveBeenCalledWith({ ...creds, options: undefined });
  });

  it('returns a friendly error on failure', async () => {
    mock.auth.signUp.mockResolvedValue({ data: {}, error: { message: 'User already registered' } });
    const result = await signUp(creds);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/already exists/);
  });
});

describe('signIn', () => {
  it('returns the session on success', async () => {
    mock.auth.signInWithPassword.mockResolvedValue({ data: { session }, error: null });
    expect(await signIn(creds)).toEqual({ ok: true, data: session });
  });

  it('returns a friendly error on bad credentials', async () => {
    mock.auth.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { message: 'Invalid login credentials' },
    });
    expect(await signIn(creds)).toEqual({ ok: false, error: 'Email or password is incorrect.' });
  });

  it('errors when no session comes back', async () => {
    mock.auth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: null });
    expect((await signIn(creds)).ok).toBe(false);
  });
});

describe('signOut', () => {
  it('succeeds', async () => {
    mock.auth.signOut.mockResolvedValue({ error: null });
    expect(await signOut()).toEqual({ ok: true, data: null });
  });
  it('returns the error', async () => {
    mock.auth.signOut.mockResolvedValue({ error: { message: 'network' } });
    expect(await signOut()).toEqual({ ok: false, error: 'network' });
  });
});

describe('getSession', () => {
  it('returns the current session', async () => {
    mock.auth.getSession.mockResolvedValue({ data: { session }, error: null });
    expect(await getSession()).toEqual({ ok: true, data: session });
  });
  it('returns the error', async () => {
    mock.auth.getSession.mockResolvedValue({ data: { session: null }, error: { message: 'bad' } });
    expect(await getSession()).toEqual({ ok: false, error: 'bad' });
  });
});

describe('onAuthChange', () => {
  it('forwards sessions and unsubscribes', () => {
    const cb = vi.fn();
    const unsubscribe = onAuthChange(cb);
    const listener = mock.auth.onAuthStateChange.mock.calls[0]?.[0] as unknown as (
      e: string,
      s: unknown,
    ) => void;
    listener('SIGNED_IN', session);
    expect(cb).toHaveBeenCalledWith(session);
    unsubscribe();
    expect(mock.unsubscribe).toHaveBeenCalled();
  });
});
