import type { DistanceBand } from '@/lib/location';
import type {
  Availability,
  ExperienceLevel,
  Goal,
  Market,
  Strategy,
} from '@/features/profile/constants';
import type { RadiusMiles } from './constants';

export type DiscoveryFilters = {
  radiusMiles: RadiusMiles;
  markets: Market[];
  experience: ExperienceLevel[];
  strategies: Strategy[];
  includeRemote: boolean;
};

/** The fields matching needs from either side of a pair. */
export type MatchProfile = {
  experienceLevel: ExperienceLevel;
  markets: Market[];
  strategies: Strategy[];
  goals: Goal[];
  availability: Availability[];
};

/** A trader as shown in discovery. Never carries coordinates. */
export type TraderMatch = MatchProfile & {
  id: string;
  displayName: string;
  bio: string;
  cityLabel: string;
  /** null when the trader shows city only, hides location, or is remote without a distance. */
  distanceBand: DistanceBand | null;
  isRemote: boolean;
  matchScore: number;
};

export type DiscoveryPage = { items: TraderMatch[]; hasMore: boolean };

/** Row returned by public.discover_traders. */
export type DiscoveryRow = {
  id: string;
  display_name: string;
  bio: string;
  city_label: string;
  experience_level: ExperienceLevel;
  markets: Market[];
  strategies: Strategy[];
  goals: Goal[];
  availability: Availability[];
  distance_band: DistanceBand | null;
  is_remote: boolean;
  match_score: number;
};
