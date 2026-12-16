import { describe, expect, it } from 'vitest';
import { AVAILABILITY, EXPERIENCE_LEVELS, GOALS, labelFor, LOCATION_VISIBILITY, MARKETS, STRATEGIES } from './constants';

describe('labelFor', () => {
  it('has a human label for every option value', () => {
    const all = [...EXPERIENCE_LEVELS, ...MARKETS, ...STRATEGIES, ...GOALS, ...AVAILABILITY, ...LOCATION_VISIBILITY];
    for (const value of all) expect(labelFor(value)).not.toBe(value);
  });

  it('falls back to the raw value when unknown', () => {
    expect(labelFor('mystery')).toBe('mystery');
  });
});
