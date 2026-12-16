import { err, ok, type Result } from '@/lib/result';
import { getSupabase } from '@/lib/supabase';
import { PAGE_SIZE } from './constants';
import type { DiscoveryFilters, DiscoveryPage, DiscoveryRow, TraderMatch } from './types';

export function toTraderMatch(row: DiscoveryRow): TraderMatch {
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
    distanceBand: row.distance_band,
    isRemote: row.is_remote,
    matchScore: row.match_score,
  };
}

export function toDiscoverArgs(filters: DiscoveryFilters, page: number) {
  return {
    p_radius_miles: filters.radiusMiles,
    p_markets: filters.markets,
    p_experience: filters.experience,
    p_strategies: filters.strategies,
    p_include_remote: filters.includeRemote,
    p_trader_id: null,
    // Ask for one extra row to learn whether another page exists.
    p_limit: PAGE_SIZE + 1,
    p_offset: page * PAGE_SIZE,
  };
}

/** Ranked, filtered traders for the signed-in user (server computes distance + score). */
export async function discoverTraders(filters: DiscoveryFilters, page: number): Promise<Result<DiscoveryPage>> {
  const { data, error } = await getSupabase().rpc('discover_traders', toDiscoverArgs(filters, page));
  if (error) return err(error.message);
  const rows = (data ?? []) as DiscoveryRow[];
  return ok({ items: rows.slice(0, PAGE_SIZE).map(toTraderMatch), hasMore: rows.length > PAGE_SIZE });
}

/** One trader as seen by the signed-in user, or null if not visible. */
export async function getTrader(id: string, radiusMiles: number): Promise<Result<TraderMatch | null>> {
  const { data, error } = await getSupabase().rpc('discover_traders', {
    p_radius_miles: radiusMiles,
    p_trader_id: id,
    p_limit: 1,
  });
  if (error) return err(error.message);
  const row = ((data ?? []) as DiscoveryRow[])[0];
  return ok(row ? toTraderMatch(row) : null);
}
