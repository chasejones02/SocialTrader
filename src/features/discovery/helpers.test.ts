import { describe, expect, it } from 'vitest';
import { activeFilterCount, DEFAULT_FILTERS, toggleValue } from './filters';
import { matchReasons } from './match-reasons';
import { parseRadius } from './radius';
import { discoverySourceFor, mockDiscoverySource, supabaseDiscoverySource } from './source';

describe('filters', () => {
  it('counts refinements against a baseline', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(activeFilterCount({ ...DEFAULT_FILTERS, markets: ['stocks'], includeRemote: false })).toBe(2);
    expect(activeFilterCount({ ...DEFAULT_FILTERS, includeRemote: false }, { ...DEFAULT_FILTERS, includeRemote: false })).toBe(0);
  });
  it('toggles values', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('parseRadius', () => {
  it('accepts allowed radii', () => {
    expect(parseRadius('10')).toBe(10);
  });
  it('falls back to 25 for missing or invalid values', () => {
    expect(parseRadius(null)).toBe(25);
    expect(parseRadius('7')).toBe(25);
    expect(parseRadius('abc')).toBe(25);
  });
});

describe('matchReasons', () => {
  it('explains overlaps', () => {
    const reasons = matchReasons({ markets: ['options'], strategies: ['swing_trading'], goals: ['coworking'], availability: ['premarket'], complementaryGoals: true });
    expect(reasons).toEqual([
      'You both trade Options',
      'Same style: Swing trading',
      'One of you wants to mentor, the other wants to learn',
      'Shared goals: Co-work during sessions',
      'Both available pre-market',
    ]);
  });
  it('returns nothing when there is no overlap', () => {
    expect(matchReasons({ markets: [], strategies: [], goals: [], availability: [], complementaryGoals: false })).toEqual([]);
  });
});

describe('discoverySourceFor', () => {
  it('selects the source by kind', () => {
    expect(discoverySourceFor('mock')).toBe(mockDiscoverySource);
    expect(discoverySourceFor('supabase')).toBe(supabaseDiscoverySource);
  });
});
