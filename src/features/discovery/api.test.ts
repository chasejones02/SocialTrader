import { beforeEach, describe, expect, it, vi } from 'vitest';
import { discoveryRow } from './fixtures';
import type { DiscoveryFilters } from './types';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ rpc }) }));

const { discoverTraders, getTrader, toDiscoverArgs, toTraderMatch } = await import('./api');

const filters: DiscoveryFilters = { radiusMiles: 10, markets: ['stocks'], experience: [], strategies: [], includeRemote: false };

beforeEach(() => rpc.mockReset());

describe('toDiscoverArgs', () => {
  it('maps filters and asks for one extra row', () => {
    expect(toDiscoverArgs(filters, 2)).toMatchObject({ p_radius_miles: 10, p_markets: ['stocks'], p_include_remote: false, p_limit: 21, p_offset: 40 });
  });
});

describe('toTraderMatch', () => {
  it('maps snake_case rows', () => {
    expect(toTraderMatch(discoveryRow)).toMatchObject({ displayName: 'Maya Chen', distanceBand: '<5 mi', matchScore: 88 });
  });
});

describe('discoverTraders', () => {
  it('returns a page and detects more results', async () => {
    rpc.mockResolvedValue({ data: Array.from({ length: 21 }, (_, i) => ({ ...discoveryRow, id: `t${i}` })), error: null });
    const result = await discoverTraders(filters, 0);
    expect(rpc).toHaveBeenCalledWith('discover_traders', toDiscoverArgs(filters, 0));
    expect(result.ok && result.data.items.length).toBe(20);
    expect(result.ok && result.data.hasMore).toBe(true);
  });

  it('handles an empty response', async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    expect(await discoverTraders(filters, 0)).toEqual({ ok: true, data: { items: [], hasMore: false } });
  });

  it('returns errors', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'complete onboarding first' } });
    expect(await discoverTraders(filters, 0)).toEqual({ ok: false, error: 'complete onboarding first' });
  });
});

describe('getTrader', () => {
  it('returns the trader', async () => {
    rpc.mockResolvedValue({ data: [discoveryRow], error: null });
    const result = await getTrader('trader-1', 25);
    expect(rpc).toHaveBeenCalledWith('discover_traders', { p_radius_miles: 25, p_trader_id: 'trader-1', p_limit: 1 });
    expect(result.ok && result.data?.id).toBe('trader-1');
  });

  it('returns null when not visible', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    expect(await getTrader('x', 25)).toEqual({ ok: true, data: null });
  });

  it('returns errors', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    expect(await getTrader('x', 25)).toEqual({ ok: false, error: 'boom' });
  });
});
