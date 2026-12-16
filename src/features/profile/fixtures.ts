import type { OnboardingInput } from './schemas';
import type { ProfileRow } from './types';

export const validInput: OnboardingInput = {
  displayName: 'Sam Trader',
  bio: 'Swing trader, mostly tech.',
  cityLabel: 'Austin, TX',
  experienceLevel: 'intermediate',
  markets: ['stocks', 'options'],
  strategies: ['swing_trading'],
  goals: ['accountability_partner'],
  availability: ['premarket'],
  openToRemote: true,
  locationVisibility: 'approximate',
  coordinates: { lat: 30.2672, lng: -97.7431 },
};

export const profileRow: ProfileRow = {
  id: 'user-1',
  display_name: 'Sam Trader',
  bio: 'Swing trader, mostly tech.',
  city_label: 'Austin, TX',
  experience_level: 'intermediate',
  markets: ['stocks', 'options'],
  strategies: ['swing_trading'],
  goals: ['accountability_partner'],
  availability: ['premarket'],
  open_to_remote: true,
  location_visibility: 'approximate',
  onboarded_at: '2026-12-15T00:00:00Z',
  created_at: '2026-12-15T00:00:00Z',
  updated_at: '2026-12-15T00:00:00Z',
};
