import { describe, expect, it } from 'vitest';
import { validInput } from './fixtures';
import { onboardingSchema } from './schemas';

describe('onboardingSchema', () => {
  it('accepts a complete profile', () => {
    expect(onboardingSchema.safeParse(validInput).success).toBe(true);
  });

  it('accepts hidden visibility without coordinates', () => {
    const result = onboardingSchema.safeParse({ ...validInput, locationVisibility: 'hidden', coordinates: null });
    expect(result.success).toBe(true);
  });

  it('requires coordinates for approximate visibility', () => {
    const result = onboardingSchema.safeParse({ ...validInput, coordinates: null });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(['coordinates']);
  });

  it('requires at least one market, style and goal', () => {
    const result = onboardingSchema.safeParse({ ...validInput, markets: [], strategies: [], goals: [] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((i) => i.path[0])).toEqual(['markets', 'strategies', 'goals']);
    }
  });

  it('rejects unknown option values', () => {
    expect(onboardingSchema.safeParse({ ...validInput, markets: ['beanie_babies'] }).success).toBe(false);
  });

  it('rejects a missing experience level', () => {
    expect(onboardingSchema.safeParse({ ...validInput, experienceLevel: '' }).success).toBe(false);
  });
});
