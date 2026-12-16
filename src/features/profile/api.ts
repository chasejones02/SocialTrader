import { fuzzCoordinates } from '@/lib/location';
import { err, ok, type Result } from '@/lib/result';
import { getSupabase } from '@/lib/supabase';
import type { OnboardingInput } from './schemas';
import type { Profile, ProfileRow } from './types';

export const PROFILE_COLUMNS =
  'id, display_name, bio, city_label, experience_level, markets, strategies, goals, availability, open_to_remote, location_visibility, onboarded_at, created_at, updated_at';

export function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    displayName: row.display_name,
    bio: row.bio,
    cityLabel: row.city_label,
    experienceLevel: row.experience_level,
    markets: row.markets,
    strategies: row.strategies,
    goals: row.goals,
    availability: row.availability,
    openToRemote: row.open_to_remote,
    locationVisibility: row.location_visibility,
    onboardedAt: row.onboarded_at,
  };
}

/**
 * Builds the RPC payload. Coordinates are fuzzed here so exact location never leaves
 * the device; Postgres snaps again as a second line of defence. Coordinates are dropped
 * entirely when visibility is 'hidden'.
 */
export function toSaveProfileArgs(input: OnboardingInput) {
  const coords =
    input.coordinates && input.locationVisibility !== 'hidden' ? fuzzCoordinates(input.coordinates) : null;
  return {
    p_display_name: input.displayName,
    p_bio: input.bio,
    p_city_label: input.cityLabel,
    p_experience_level: input.experienceLevel,
    p_markets: input.markets,
    p_strategies: input.strategies,
    p_goals: input.goals,
    p_availability: input.availability,
    p_open_to_remote: input.openToRemote,
    p_location_visibility: input.locationVisibility,
    p_lat: coords?.lat ?? null,
    p_lng: coords?.lng ?? null,
  };
}

export async function getMyProfile(userId: string): Promise<Result<Profile | null>> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle<ProfileRow>();
  if (error) return err(error.message);
  return ok(data ? toProfile(data) : null);
}

/** Creates or updates the caller's profile and (fuzzed) location atomically. */
export async function saveOnboardingProfile(input: OnboardingInput): Promise<Result<Profile>> {
  const { data, error } = await getSupabase()
    .rpc('save_onboarding_profile', toSaveProfileArgs(input))
    .single<ProfileRow>();
  if (error) return err(error.message);
  if (!data) return err('Profile could not be saved. Please try again.');
  return ok(toProfile(data));
}
