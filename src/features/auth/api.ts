import type { Session } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase';
import { err, ok, type Result } from '@/lib/result';
import type { Credentials } from './schemas';

const FRIENDLY_ERRORS: Record<string, string> = {
  'Invalid login credentials': 'Email or password is incorrect.',
  'Email not confirmed': 'Check your inbox and confirm your email before signing in.',
  'User already registered': 'An account with this email already exists. Try signing in.',
};

/** Maps Supabase Auth messages to user-facing copy. Unknown messages pass through. */
export function toFriendlyAuthError(message: string): string {
  return FRIENDLY_ERRORS[message] ?? message;
}

/** `redirectTo` is supplied by the caller (web URL or native deep link) to keep this file platform-agnostic. */
export async function signUp(
  { email, password }: Credentials,
  redirectTo?: string,
): Promise<Result<{ needsEmailConfirmation: boolean }>> {
  const { data, error } = await getSupabase().auth.signUp({
    email,
    password,
    options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
  });
  if (error) return err(toFriendlyAuthError(error.message));
  return ok({ needsEmailConfirmation: data.session === null });
}

export async function signIn({ email, password }: Credentials): Promise<Result<Session>> {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) return err(toFriendlyAuthError(error.message));
  if (!data.session) return err('Sign in failed. Please try again.');
  return ok(data.session);
}

export async function signOut(): Promise<Result<null>> {
  const { error } = await getSupabase().auth.signOut();
  if (error) return err(error.message);
  return ok(null);
}

export async function getSession(): Promise<Result<Session | null>> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) return err(error.message);
  return ok(data.session);
}

/** Subscribes to auth changes. Returns an unsubscribe function. */
export function onAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = getSupabase().auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
