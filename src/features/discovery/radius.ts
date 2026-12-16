import { RADIUS_OPTIONS, type RadiusMiles } from './constants';

/** Reads a radius from a URL param, falling back to 25 mi for anything unexpected. */
export function parseRadius(value: string | null): RadiusMiles {
  const n = Number(value);
  return (RADIUS_OPTIONS as readonly number[]).includes(n) ? (n as RadiusMiles) : 25;
}
