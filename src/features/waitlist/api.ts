import { err, ok, type Result } from '@/lib/result';
import { getSupabase } from '@/lib/supabase';
import type { WaitlistInput } from './schemas';

/**
 * Adds an email to the city waitlist. Idempotent: re-joining with the same email
 * succeeds silently, so the response never reveals whether an email is already listed.
 */
export async function joinWaitlist({ email, cityLabel }: WaitlistInput): Promise<Result<null>> {
  const { error } = await getSupabase().rpc('join_waitlist', { p_email: email, p_city_label: cityLabel });
  if (error) return err('Could not join the waitlist right now. Please try again.');
  return ok(null);
}
