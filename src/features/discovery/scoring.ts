import { EXPERIENCE_LEVELS, type Goal } from '@/features/profile/constants';
import { MATCH_WEIGHTS } from './constants';
import type { MatchProfile } from './types';

/**
 * TypeScript mirror of the SQL scoring in public.discover_traders.
 * Used by the mock data source and to explain matches in the UI.
 * If you change one, change the other and the tests.
 */

export function jaccard(a: readonly string[], b: readonly string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  const union = new Set([...setA, ...setB]);
  if (union.size === 0) return 0;
  let shared = 0;
  for (const v of setA) if (setB.has(v)) shared += 1;
  return shared / union.size;
}

export function goalsComplement(a: readonly Goal[], b: readonly Goal[]): boolean {
  return (
    (a.includes('mentor_others') && b.includes('learn_from_others')) ||
    (a.includes('learn_from_others') && b.includes('mentor_others'))
  );
}

export function goalFit(a: readonly Goal[], b: readonly Goal[]): number {
  return Math.max(jaccard(a, b), goalsComplement(a, b) ? 1 : 0);
}

export function experienceFit(viewer: MatchProfile, other: MatchProfile): number {
  const diff = Math.abs(
    EXPERIENCE_LEVELS.indexOf(viewer.experienceLevel) - EXPERIENCE_LEVELS.indexOf(other.experienceLevel),
  );
  if (diff >= 1 && goalsComplement(viewer.goals, other.goals)) return 1;
  if (diff === 0) return 1;
  if (diff === 1) return 0.7;
  if (diff === 2) return 0.4;
  return 0.2;
}

/** 1 at distance 0, falling linearly to 0 at the radius edge. */
export function proximity(distanceMiles: number, radiusMiles: number): number {
  if (radiusMiles <= 0) throw new RangeError('Radius must be positive');
  return Math.max(0, 1 - distanceMiles / radiusMiles);
}

/**
 * 0–100 compatibility score. `distanceMiles` is null for remote matches,
 * in which case proximity is dropped and the rest is rescaled to 100.
 */
export function computeMatchScore(
  viewer: MatchProfile,
  other: MatchProfile,
  distanceMiles: number | null,
  radiusMiles: number,
): number {
  const w = MATCH_WEIGHTS;
  const rest =
    w.markets * jaccard(viewer.markets, other.markets) +
    w.strategies * jaccard(viewer.strategies, other.strategies) +
    w.goals * goalFit(viewer.goals, other.goals) +
    w.experience * experienceFit(viewer, other) +
    w.availability * jaccard(viewer.availability, other.availability);

  if (distanceMiles === null) {
    return Math.round((rest * 100) / (100 - w.proximity));
  }
  return Math.round(w.proximity * proximity(distanceMiles, radiusMiles) + rest);
}

export type SharedInterests = {
  markets: MatchProfile['markets'];
  strategies: MatchProfile['strategies'];
  goals: MatchProfile['goals'];
  availability: MatchProfile['availability'];
  complementaryGoals: boolean;
};

/** What two traders have in common: drives the "Why you match" UI. */
export function sharedInterests(viewer: MatchProfile, other: MatchProfile): SharedInterests {
  return {
    markets: other.markets.filter((m) => viewer.markets.includes(m)),
    strategies: other.strategies.filter((s) => viewer.strategies.includes(s)),
    goals: other.goals.filter((g) => viewer.goals.includes(g)),
    availability: other.availability.filter((a) => viewer.availability.includes(a)),
    complementaryGoals: goalsComplement(viewer.goals, other.goals),
  };
}
