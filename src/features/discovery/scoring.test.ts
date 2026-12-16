import { describe, expect, it } from 'vitest';
import {
  computeMatchScore,
  experienceFit,
  goalFit,
  goalsComplement,
  jaccard,
  proximity,
  sharedInterests,
} from './scoring';
import type { MatchProfile } from './types';

const viewer: MatchProfile = {
  experienceLevel: 'intermediate',
  markets: ['stocks', 'options'],
  strategies: ['swing_trading'],
  goals: ['accountability_partner'],
  availability: ['premarket'],
};

describe('jaccard', () => {
  it('computes overlap over union', () => {
    expect(jaccard(['a', 'b'], ['b', 'c'])).toBeCloseTo(1 / 3);
    expect(jaccard(['a'], ['a'])).toBe(1);
  });
  it('is 0 for empty or disjoint sets', () => {
    expect(jaccard([], [])).toBe(0);
    expect(jaccard(['a'], [])).toBe(0);
    expect(jaccard(['a'], ['b'])).toBe(0);
  });
});

describe('goals', () => {
  it('detects mentor ↔ learner complement in either direction', () => {
    expect(goalsComplement(['mentor_others'], ['learn_from_others'])).toBe(true);
    expect(goalsComplement(['learn_from_others'], ['mentor_others'])).toBe(true);
    expect(goalsComplement(['mentor_others'], ['mentor_others'])).toBe(false);
  });
  it('goalFit is 1 for complements, otherwise jaccard', () => {
    expect(goalFit(['mentor_others'], ['learn_from_others'])).toBe(1);
    expect(goalFit(['coworking', 'share_ideas'], ['coworking'])).toBe(0.5);
  });
});

describe('experienceFit', () => {
  it('rewards same and adjacent levels', () => {
    expect(experienceFit(viewer, { ...viewer })).toBe(1);
    expect(experienceFit(viewer, { ...viewer, experienceLevel: 'advanced' })).toBe(0.7);
    expect(experienceFit(viewer, { ...viewer, experienceLevel: 'professional' })).toBe(0.4);
    expect(experienceFit({ ...viewer, experienceLevel: 'beginner' }, { ...viewer, experienceLevel: 'professional' })).toBe(0.2);
  });
  it('treats a mentor/learner gap as a perfect fit', () => {
    const learner = { ...viewer, experienceLevel: 'beginner' as const, goals: ['learn_from_others' as const] };
    const mentor = { ...viewer, experienceLevel: 'professional' as const, goals: ['mentor_others' as const] };
    expect(experienceFit(learner, mentor)).toBe(1);
  });
});

describe('proximity', () => {
  it('decays linearly to the radius edge', () => {
    expect(proximity(0, 10)).toBe(1);
    expect(proximity(5, 10)).toBe(0.5);
    expect(proximity(15, 10)).toBe(0);
  });
  it('rejects a non-positive radius', () => {
    expect(() => proximity(1, 0)).toThrow(RangeError);
  });
});

describe('computeMatchScore', () => {
  it('scores an identical trader at distance 0 as 100', () => {
    expect(computeMatchScore(viewer, { ...viewer }, 0, 25)).toBe(100);
  });
  it('rescales remote matches to 100 without proximity', () => {
    expect(computeMatchScore(viewer, { ...viewer }, null, 25)).toBe(100);
  });
  it('scores a nearby identical trader at the radius edge as 70', () => {
    expect(computeMatchScore(viewer, { ...viewer }, 25, 25)).toBe(70);
  });
  it('scores a trader with nothing in common low', () => {
    const other: MatchProfile = {
      experienceLevel: 'professional',
      markets: ['forex'],
      strategies: ['scalping'],
      goals: ['local_meetups'],
      availability: ['weekends'],
    };
    // only experience fit (0.4 * 10) contributes
    expect(computeMatchScore(viewer, other, null, 25)).toBe(Math.round((4 * 100) / 70));
  });
});

describe('sharedInterests', () => {
  it('lists overlaps and complements', () => {
    const other: MatchProfile = { ...viewer, markets: ['options', 'crypto'], goals: ['learn_from_others'] };
    const shared = sharedInterests({ ...viewer, goals: ['mentor_others'] }, other);
    expect(shared.markets).toEqual(['options']);
    expect(shared.strategies).toEqual(['swing_trading']);
    expect(shared.complementaryGoals).toBe(true);
  });
});
