import type { DiscoveryFilters } from './types';

export const DEFAULT_FILTERS: DiscoveryFilters = {
  radiusMiles: 25,
  markets: [],
  experience: [],
  strategies: [],
  includeRemote: true,
};

/** Number of non-default refinements, for the "Filters (n)" button. */
export function activeFilterCount(filters: DiscoveryFilters, defaults: DiscoveryFilters = DEFAULT_FILTERS): number {
  return (
    filters.markets.length +
    filters.experience.length +
    filters.strategies.length +
    (filters.includeRemote === defaults.includeRemote ? 0 : 1)
  );
}

export function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
