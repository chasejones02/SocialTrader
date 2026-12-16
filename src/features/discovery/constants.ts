/** Radius options in miles. MUST match the check in discover_traders (supabase/migrations). */
export const RADIUS_OPTIONS = [5, 10, 25, 50] as const;
export type RadiusMiles = (typeof RADIUS_OPTIONS)[number];

export const PAGE_SIZE = 20;

/**
 * Compatibility weights (hypothesis, see PROJECT.md §10 / Q-005).
 * MUST match public.discover_traders. Remote matches drop proximity and rescale to 100.
 */
export const MATCH_WEIGHTS = {
  proximity: 30,
  markets: 20,
  strategies: 15,
  goals: 15,
  experience: 10,
  availability: 10,
} as const;
