import { describe, expect, it } from 'vitest';
import { viewer } from './fixtures';
import type { MockTrader } from './mock-data';
import { MOCK_TRADERS } from './mock-data';
import { discoverMock, getMockTrader } from './mock-source';
import type { DiscoveryFilters } from './types';

const base: DiscoveryFilters = { radiusMiles: 25, markets: [], experience: [], strategies: [], includeRemote: true };

const trader = (o: Partial<MockTrader>): MockTrader => ({
  id: 'm',
  displayName: 'T',
  bio: '',
  cityLabel: 'X',
  experienceLevel: 'intermediate',
  markets: ['stocks'],
  strategies: ['swing_trading'],
  goals: ['accountability_partner'],
  availability: ['premarket'],
  distanceMiles: 3,
  locationVisibility: 'approximate',
  openToRemote: true,
  ...o,
});

describe('discoverMock', () => {
  it('ranks nearby traders before remote ones', async () => {
    const result = await discoverMock(viewer, base, 0);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const firstRemote = result.data.items.findIndex((t) => t.isRemote);
    expect(firstRemote).toBeGreaterThan(0);
    expect(result.data.items.slice(firstRemote).every((t) => t.isRemote)).toBe(true);
  });

  it('applies market, experience and style filters', async () => {
    const result = await discoverMock(viewer, { ...base, markets: ['futures'], experience: ['professional'], strategies: ['scalping'] }, 0);
    if (!result.ok) throw new Error();
    expect(result.data.items.map((t) => t.id)).toEqual(['mock-02']);
  });

  it('excludes remote traders when includeRemote is off', async () => {
    const result = await discoverMock(viewer, { ...base, includeRemote: false }, 0);
    if (!result.ok) throw new Error();
    expect(result.data.items.every((t) => !t.isRemote)).toBe(true);
  });

  it('excludes remote traders who are not open to remote', async () => {
    const result = await discoverMock(viewer, base, 0, [trader({ id: 'far', distanceMiles: 900, openToRemote: false })]);
    if (!result.ok) throw new Error();
    expect(result.data.items).toEqual([]);
  });

  it('never shows a band for city-only or hidden traders', async () => {
    const result = await discoverMock(viewer, base, 0, [
      trader({ id: 'city', locationVisibility: 'city' }),
      trader({ id: 'hidden', locationVisibility: 'hidden', distanceMiles: null }),
    ]);
    if (!result.ok) throw new Error();
    expect(result.data.items.map((t) => t.distanceBand)).toEqual([null, null]);
  });

  it('treats everyone as remote when the viewer hides their location', async () => {
    const result = await discoverMock({ ...viewer, locationVisibility: 'hidden' }, base, 0, [trader({ id: 'a' })]);
    if (!result.ok) throw new Error();
    expect(result.data.items[0]?.isRemote).toBe(true);
  });

  it('excludes the viewer themself', async () => {
    const result = await discoverMock(viewer, base, 0, [trader({ id: viewer.id })]);
    if (!result.ok) throw new Error();
    expect(result.data.items).toEqual([]);
  });

  it('paginates', async () => {
    const many = Array.from({ length: 25 }, (_, i) => trader({ id: `t${String(i).padStart(2, '0')}` }));
    const first = await discoverMock(viewer, base, 0, many);
    const second = await discoverMock(viewer, base, 1, many);
    if (!first.ok || !second.ok) throw new Error();
    expect(first.data.items).toHaveLength(20);
    expect(first.data.hasMore).toBe(true);
    expect(second.data.items).toHaveLength(5);
    expect(second.data.hasMore).toBe(false);
  });

  it('labels every mock trader id as mock', () => {
    expect(MOCK_TRADERS.every((t) => t.id.startsWith('mock-'))).toBe(true);
  });
});

describe('getMockTrader', () => {
  it('returns a scored trader', async () => {
    const result = await getMockTrader(viewer, 'mock-01', 25);
    expect(result.ok && result.data?.displayName).toBe('Maya Chen');
  });
  it('returns null for unknown ids', async () => {
    expect(await getMockTrader(viewer, 'nope', 25)).toEqual({ ok: true, data: null });
  });
});
