import type {
  Availability,
  ExperienceLevel,
  Goal,
  LocationVisibility,
  Market,
  Strategy,
} from './constants';

/** Row shape of public.profiles (snake_case, as returned by PostgREST). */
export type ProfileRow = {
  id: string;
  display_name: string;
  bio: string;
  city_label: string;
  experience_level: ExperienceLevel;
  markets: Market[];
  strategies: Strategy[];
  goals: Goal[];
  availability: Availability[];
  open_to_remote: boolean;
  location_visibility: LocationVisibility;
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  displayName: string;
  bio: string;
  cityLabel: string;
  experienceLevel: ExperienceLevel;
  markets: Market[];
  strategies: Strategy[];
  goals: Goal[];
  availability: Availability[];
  openToRemote: boolean;
  locationVisibility: LocationVisibility;
  onboardedAt: string | null;
};
