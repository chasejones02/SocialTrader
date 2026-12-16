/**
 * Location privacy. Exact coordinates must never leave the device or be stored.
 * We snap to a fixed grid (~2.2 km of latitude) on the client AND again in Postgres
 * (see supabase/migrations). Keep FUZZ_GRID_DEGREES in sync with the SQL constant.
 */
export const FUZZ_GRID_DEGREES = 0.02;

export type Coordinates = { lat: number; lng: number };

function snap(value: number, grid: number): number {
  // Round to grid, then trim float noise (e.g. 30.280000000000001 -> 30.28).
  return Number((Math.round(value / grid) * grid).toFixed(6));
}

export function isValidCoordinates({ lat, lng }: Coordinates): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
  );
}

/** Snaps coordinates to the privacy grid. Throws on out-of-range input. */
export function fuzzCoordinates(coords: Coordinates, grid = FUZZ_GRID_DEGREES): Coordinates {
  if (!isValidCoordinates(coords)) {
    throw new RangeError('Coordinates out of range');
  }
  if (!(grid > 0)) {
    throw new RangeError('Grid size must be positive');
  }
  return { lat: snap(coords.lat, grid), lng: snap(coords.lng, grid) };
}

export type DistanceBand = '<5 mi' | '<10 mi' | '<25 mi' | '<50 mi' | '50+ mi';

/** Distances are only ever shown as coarse bands, never exact numbers. */
export function toDistanceBand(miles: number): DistanceBand {
  if (!Number.isFinite(miles) || miles < 0) {
    throw new RangeError('Distance must be a non-negative number');
  }
  if (miles < 5) return '<5 mi';
  if (miles < 10) return '<10 mi';
  if (miles < 25) return '<25 mi';
  if (miles < 50) return '<50 mi';
  return '50+ mi';
}
