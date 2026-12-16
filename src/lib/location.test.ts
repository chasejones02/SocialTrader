import { describe, expect, it } from 'vitest';
import { fuzzCoordinates, isValidCoordinates, toDistanceBand } from './location';

describe('isValidCoordinates', () => {
  it('accepts in-range values', () => {
    expect(isValidCoordinates({ lat: 30.2672, lng: -97.7431 })).toBe(true);
  });

  it('rejects out-of-range and non-finite values', () => {
    expect(isValidCoordinates({ lat: 91, lng: 0 })).toBe(false);
    expect(isValidCoordinates({ lat: 0, lng: -181 })).toBe(false);
    expect(isValidCoordinates({ lat: Number.NaN, lng: 0 })).toBe(false);
  });
});

describe('fuzzCoordinates', () => {
  it('snaps to the 0.02 degree grid', () => {
    expect(fuzzCoordinates({ lat: 30.2672, lng: -97.7431 })).toEqual({ lat: 30.26, lng: -97.74 });
  });

  it('is idempotent', () => {
    const once = fuzzCoordinates({ lat: 40.7128, lng: -74.006 });
    expect(fuzzCoordinates(once)).toEqual(once);
  });

  it('never moves a point more than half a grid cell per axis', () => {
    const input = { lat: 51.5074, lng: -0.1278 };
    const out = fuzzCoordinates(input);
    expect(Math.abs(out.lat - input.lat)).toBeLessThanOrEqual(0.01 + 1e-9);
    expect(Math.abs(out.lng - input.lng)).toBeLessThanOrEqual(0.01 + 1e-9);
  });

  it('throws on invalid coordinates', () => {
    expect(() => fuzzCoordinates({ lat: 100, lng: 0 })).toThrow(RangeError);
  });

  it('throws on a non-positive grid', () => {
    expect(() => fuzzCoordinates({ lat: 0, lng: 0 }, 0)).toThrow(RangeError);
  });
});

describe('toDistanceBand', () => {
  it.each([
    [0, '<5 mi'],
    [7, '<10 mi'],
    [24.9, '<25 mi'],
    [49, '<50 mi'],
    [300, '50+ mi'],
  ] as const)('%s miles -> %s', (miles, band) => {
    expect(toDistanceBand(miles)).toBe(band);
  });

  it('throws on negative or non-finite distance', () => {
    expect(() => toDistanceBand(-1)).toThrow(RangeError);
    expect(() => toDistanceBand(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});
