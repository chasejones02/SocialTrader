import { z } from 'zod';
import {
  AVAILABILITY,
  EXPERIENCE_LEVELS,
  GOALS,
  LOCATION_VISIBILITY,
  MARKETS,
  STRATEGIES,
} from './constants';

export const onboardingSchema = z
  .object({
    displayName: z.string().trim().min(2, 'At least 2 characters').max(40, 'At most 40 characters'),
    bio: z.string().trim().max(280, 'At most 280 characters'),
    cityLabel: z.string().trim().min(2, 'Enter your city').max(80, 'At most 80 characters'),
    experienceLevel: z.enum(EXPERIENCE_LEVELS, 'Choose your experience level'),
    markets: z.array(z.enum(MARKETS)).min(1, 'Pick at least one market'),
    strategies: z.array(z.enum(STRATEGIES)).min(1, 'Pick at least one style'),
    goals: z.array(z.enum(GOALS)).min(1, 'Pick at least one goal'),
    availability: z.array(z.enum(AVAILABILITY)),
    openToRemote: z.boolean(),
    locationVisibility: z.enum(LOCATION_VISIBILITY),
    coordinates: z
      .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
      .nullable(),
  })
  .refine((v) => v.locationVisibility !== 'approximate' || v.coordinates !== null, {
    path: ['coordinates'],
    message: 'Share your approximate location, or choose a different visibility option',
  });

export type OnboardingInput = z.infer<typeof onboardingSchema>;
