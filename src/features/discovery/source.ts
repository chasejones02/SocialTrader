import type { Profile } from '@/features/profile/types';
import type { DataSource } from '@/lib/env';
import type { Result } from '@/lib/result';
import { discoverTraders, getTrader } from './api';
import { discoverMock, getMockTrader } from './mock-source';
import type { DiscoveryFilters, DiscoveryPage, TraderMatch } from './types';

/**
 * Discovery data boundary. Components depend on this interface only, so the mock
 * source can be swapped for Supabase (or a fake in tests) without UI changes.
 */
export type DiscoverySource = {
  kind: DataSource;
  discover(viewer: Profile, filters: DiscoveryFilters, page: number): Promise<Result<DiscoveryPage>>;
  getTrader(viewer: Profile, id: string, radiusMiles: number): Promise<Result<TraderMatch | null>>;
};

export const supabaseDiscoverySource: DiscoverySource = {
  kind: 'supabase',
  discover: (_viewer, filters, page) => discoverTraders(filters, page),
  getTrader: (_viewer, id, radius) => getTrader(id, radius),
};

export const mockDiscoverySource: DiscoverySource = {
  kind: 'mock',
  discover: (viewer, filters, page) => discoverMock(viewer, filters, page),
  getTrader: (viewer, id, radius) => getMockTrader(viewer, id, radius),
};

export function discoverySourceFor(kind: DataSource): DiscoverySource {
  return kind === 'mock' ? mockDiscoverySource : supabaseDiscoverySource;
}
