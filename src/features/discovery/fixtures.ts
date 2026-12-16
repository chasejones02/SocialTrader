import { toProfile } from '@/features/profile/api';
import { profileRow } from '@/features/profile/fixtures';
import type { Profile } from '@/features/profile/types';
import { ok } from '@/lib/result';
import type { DiscoverySource } from './source';
import type { DiscoveryRow, TraderMatch } from './types';

export const viewer: Profile = toProfile(profileRow);

export function makeTrader(overrides: Partial<TraderMatch> = {}): TraderMatch {
  return {
    id: 'trader-1',
    displayName: 'Maya Chen',
    bio: 'Swing trader.',
    cityLabel: 'Austin, TX',
    experienceLevel: 'intermediate',
    markets: ['stocks', 'crypto'],
    strategies: ['swing_trading'],
    goals: ['accountability_partner'],
    availability: ['premarket'],
    distanceBand: '<5 mi',
    isRemote: false,
    matchScore: 88,
    ...overrides,
  };
}

export const discoveryRow: DiscoveryRow = {
  id: 'trader-1',
  display_name: 'Maya Chen',
  bio: 'Swing trader.',
  city_label: 'Austin, TX',
  experience_level: 'intermediate',
  markets: ['stocks'],
  strategies: ['swing_trading'],
  goals: ['accountability_partner'],
  availability: ['premarket'],
  distance_band: '<5 mi',
  is_remote: false,
  match_score: 88,
};

/** In-memory DiscoverySource for component tests. */
export function fakeSource(items: TraderMatch[] = [makeTrader()], overrides: Partial<DiscoverySource> = {}): DiscoverySource {
  return {
    kind: 'supabase',
    discover: async () => ok({ items, hasMore: false }),
    getTrader: async (_viewer, id) => ok(items.find((t) => t.id === id) ?? null),
    ...overrides,
  };
}
