/**
 * ⚠️ MOCK discovery source: filters and scores MOCK_TRADERS in the browser using the
 * same rules as public.discover_traders, so the UI behaves like production.
 */
import type { Profile } from '@/features/profile/types';
import { toDistanceBand } from '@/lib/location';
import { ok, type Result } from '@/lib/result';
import { PAGE_SIZE } from './constants';
import { MOCK_TRADERS, type MockTrader } from './mock-data';
import { computeMatchScore } from './scoring';
import type { DiscoveryFilters, DiscoveryPage, TraderMatch } from './types';

function distanceFor(viewer: Profile, trader: MockTrader): number | null {
  if (viewer.locationVisibility === 'hidden' || trader.locationVisibility === 'hidden') return null;
  return trader.distanceMiles;
}

function toMatch(viewer: Profile, trader: MockTrader, radius: number): TraderMatch & { nearby: boolean } {
  const miles = distanceFor(viewer, trader);
  const nearby = miles !== null && miles <= radius;
  return {
    id: trader.id,
    displayName: trader.displayName,
    bio: trader.bio,
    cityLabel: trader.cityLabel,
    experienceLevel: trader.experienceLevel,
    markets: trader.markets,
    strategies: trader.strategies,
    goals: trader.goals,
    availability: trader.availability,
    distanceBand: miles === null || trader.locationVisibility === 'city' ? null : toDistanceBand(miles),
    isRemote: !nearby,
    matchScore: computeMatchScore(viewer, trader, nearby ? miles : null, radius),
    nearby,
  };
}

function matchesFilters(trader: MockTrader, filters: DiscoveryFilters): boolean {
  if (filters.markets.length > 0 && !trader.markets.some((m) => filters.markets.includes(m))) return false;
  if (filters.experience.length > 0 && !filters.experience.includes(trader.experienceLevel)) return false;
  if (filters.strategies.length > 0 && !trader.strategies.some((s) => filters.strategies.includes(s))) return false;
  return true;
}

function strip({ nearby: _nearby, ...match }: TraderMatch & { nearby: boolean }): TraderMatch {
  return match;
}

export async function discoverMock(
  viewer: Profile,
  filters: DiscoveryFilters,
  page: number,
  traders: readonly MockTrader[] = MOCK_TRADERS,
): Promise<Result<DiscoveryPage>> {
  const ranked = traders
    .filter((t) => t.id !== viewer.id && matchesFilters(t, filters))
    .map((t) => toMatch(viewer, t, filters.radiusMiles))
    .filter((m) => m.nearby || (filters.includeRemote && viewer.openToRemote && traders.find((t) => t.id === m.id)?.openToRemote))
    .sort((a, b) => Number(b.nearby) - Number(a.nearby) || b.matchScore - a.matchScore || a.id.localeCompare(b.id));

  const start = page * PAGE_SIZE;
  const slice = ranked.slice(start, start + PAGE_SIZE);
  return ok({ items: slice.map(strip), hasMore: ranked.length > start + PAGE_SIZE });
}

export async function getMockTrader(
  viewer: Profile,
  id: string,
  radiusMiles: number,
  traders: readonly MockTrader[] = MOCK_TRADERS,
): Promise<Result<TraderMatch | null>> {
  const trader = traders.find((t) => t.id === id && t.id !== viewer.id);
  return ok(trader ? strip(toMatch(viewer, trader, radiusMiles)) : null);
}
